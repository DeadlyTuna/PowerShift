"use client";

import { m } from "motion/react";
import type { ReactNode } from "react";
import { EASE_SETTLE } from "@/components/shared/easing";

/** The registration card rises in, and its parts follow one after another. */
export function RegisterCard({ children }: { children: ReactNode }) {
  return (
    <m.div
      initial={{ opacity: 0, y: 40, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.9, ease: EASE_SETTLE }}
      className="relative z-10 mx-auto w-full max-w-[640px] rounded-[20px] border border-[rgb(21_21_26/.08)] bg-paper/95 px-6 py-8 shadow-[0_40px_120px_rgb(14_15_18/.18)] backdrop-blur-md sm:px-10 sm:py-11"
    >
      {children}
    </m.div>
  );
}

export function Step({ index, children, className }: { index: number; children: ReactNode; className?: string }) {
  return (
    <m.div
      className={className}
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.25 + index * 0.1, ease: EASE_SETTLE }}
    >
      {children}
    </m.div>
  );
}
