"use client";

import { useEffect } from "react";

const PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim();
const FORM_DELAY_MS = 100;

type Fbq = {
  (...args: unknown[]): void;
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[][];
  loaded: boolean;
  version: string;
  push: Fbq;
  disablePushState?: boolean;
};

declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
  }
}

/** Meta's base snippet: queue calls until fbevents.js arrives. */
function loadPixel(id: string) {
  if (window.fbq) return;
  const fbq = function (...args: unknown[]) {
    if (fbq.callMethod) fbq.callMethod(...args);
    else fbq.queue.push(args);
  } as Fbq;
  fbq.queue = [];
  fbq.loaded = true;
  fbq.version = "2.0";
  fbq.push = fbq;
  // Otherwise the pixel would also report member pages reached by in-app navigation.
  fbq.disablePushState = true;
  window.fbq = window._fbq = fbq;

  const script = document.createElement("script");
  script.async = true;
  script.src = "https://connect.facebook.net/en_US/fbevents.js";
  document.head.appendChild(script);

  // No automatic scraping of button clicks or page data: only the events we send.
  fbq("set", "autoConfig", false, id);
  fbq("init", id);
}

/** Reports a landing page view. Does nothing until NEXT_PUBLIC_META_PIXEL_ID is set. */
export function MetaPixel() {
  useEffect(() => {
    if (!PIXEL_ID) return;
    loadPixel(PIXEL_ID);
    window.fbq?.("track", "PageView");

    // Sign-up happens on Google Forms, so the click through is what we can report. The form opens
    // in the same tab, but 100 ms late: leaving at once would cancel the event before it is sent.
    const onClick = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[data-reserve]") : null;
      if (!link) return;
      window.fbq?.("track", "InitiateCheckout");
      // Ctrl, Cmd, Shift or middle clicks keep their usual new-tab or new-window behaviour.
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      window.setTimeout(() => window.location.assign(link.href), FORM_DELAY_MS);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}
