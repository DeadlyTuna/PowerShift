"use client";

import { useEffect, useState } from "react";
import { EventStatus } from "@/components/countdown/EventStatus";

/**
 * Desktop only, since phones have the dock. It steps aside at the sign-up card it links to, and at
 * the footer, so it never covers the footer's links or the Admin button.
 */
export function FloatingCountdown() {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    // "footer.footer" is the page footer; a section uses <footer> for a caption too.
    const targets = [document.getElementById("reserve"), document.querySelector("footer.footer")].filter(
      (element): element is HTMLElement => element !== null,
    );
    if (!targets.length) return;
    const visible = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      setHidden(visible.size > 0);
    });
    targets.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  return (
    <div data-shown={!hidden} inert={hidden} className="event-pill-wrap">
      <EventStatus variant="pill" />
    </div>
  );
}
