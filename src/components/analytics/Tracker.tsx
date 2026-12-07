"use client";

import { useEffect } from "react";
import { isSection, type SectionKey, type TrackedPath } from "@/lib/analytics";
import { deviceBucket, flush, sourceBucket, track } from "@/lib/track";

const SCROLL_MARKS = [25, 50, 75, 100];
const MAX_SECONDS = 1800;

/**
 * Records, anonymously: the visit, how far the page was scrolled, which sections came into view and
 * for how long, which section was on screen when the visitor left, and clicks on Reserve buttons.
 * Sections are the elements marked with data-section.
 */
export function Tracker({ path }: { path: TrackedPath }) {
  useEffect(() => {
    const started = performance.now();
    track("page_view", path, { source: sourceBucket(), device: deviceBucket() });

    // How far down the page the visitor got.
    const reached = new Set<number>();
    const onScroll = () => {
      const room = document.documentElement.scrollHeight - window.innerHeight;
      const percent = room <= 0 ? 100 : Math.round((window.scrollY / room) * 100);
      for (const mark of SCROLL_MARKS) {
        if (percent >= mark && !reached.has(mark)) {
          reached.add(mark);
          track("scroll", path, { value: mark });
        }
      }
    };

    // Which sections cross the middle of the screen, and for how long.
    const seen = new Set<SectionKey>();
    const since = new Map<SectionKey, number>();
    const totals = new Map<SectionKey, number>();
    let current: SectionKey | undefined;

    const stop = (key: SectionKey, now: number) => {
      const start = since.get(key);
      if (start === undefined) return;
      totals.set(key, (totals.get(key) ?? 0) + (now - start));
      since.delete(key);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const now = performance.now();
        for (const entry of entries) {
          const key = (entry.target as HTMLElement).dataset.section;
          if (!isSection(key)) continue;
          if (entry.isIntersecting) {
            if (!seen.has(key)) {
              seen.add(key);
              track("section_view", path, { section: key });
            }
            if (!document.hidden) since.set(key, now);
            current = key;
          } else {
            stop(key, now);
          }
        }
      },
      // A section counts as "looked at" while it covers the middle band of the screen.
      { rootMargin: "-40% 0px -40% 0px" },
    );
    document.querySelectorAll<HTMLElement>("[data-section]").forEach((element) => observer.observe(element));

    // Reserve clicks, with the section the button sat in. Sent at once, as the page is about to change.
    const onClick = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest("a[data-reserve]") : null;
      if (!link) return;
      const section = (link.closest("[data-section]") as HTMLElement | null)?.dataset.section;
      track("reserve_click", path, isSection(section) ? { section } : {});
      flush();
    };

    // Leaving: send the time spent on each section, the section on screen, and the time on the page.
    let left = false;
    const leave = () => {
      if (left) return;
      left = true;
      const now = performance.now();
      for (const key of [...since.keys()]) stop(key, now);
      for (const [key, ms] of totals) {
        const seconds = Math.min(MAX_SECONDS, Math.round(ms / 1000));
        if (seconds >= 1) track("section_time", path, { section: key, value: seconds });
      }
      track("exit", path, {
        ...(current ? { section: current } : {}),
        value: Math.min(MAX_SECONDS * 4, Math.round((now - started) / 1000)),
      });
      flush();
    };

    const onVisibility = () => {
      const now = performance.now();
      if (document.hidden) {
        // Phones rarely fire pagehide, so a hidden tab is treated as the visitor leaving.
        for (const key of [...since.keys()]) stop(key, now);
        leave();
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("click", onClick);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", leave);
    onScroll();

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("click", onClick);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", leave);
      flush();
    };
  }, [path]);

  return null;
}
