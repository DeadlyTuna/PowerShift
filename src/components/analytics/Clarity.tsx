"use client";

import { useEffect } from "react";

const PROJECT_ID = process.env.NEXT_PUBLIC_CLARITY_ID?.trim();

/**
 * Microsoft Clarity: scroll and click heatmaps, session replays and where visitors leave.
 * Its dashboard is at clarity.microsoft.com. Does nothing until NEXT_PUBLIC_CLARITY_ID is set.
 * Clarity masks what visitors type into form fields by default.
 */
export function Clarity() {
  useEffect(() => {
    if (!PROJECT_ID || !/^[a-z0-9]+$/i.test(PROJECT_ID)) return;
    const w = window as unknown as { clarity?: ((...args: unknown[]) => void) & { q?: unknown[] } };
    if (w.clarity) return;
    const queue: unknown[] = [];
    const clarity = ((...args: unknown[]) => {
      queue.push(args);
    }) as ((...args: unknown[]) => void) & { q?: unknown[] };
    clarity.q = queue;
    w.clarity = clarity;

    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.clarity.ms/tag/${PROJECT_ID}`;
    document.head.appendChild(script);
  }, []);

  return null;
}
