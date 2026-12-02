"use client";

import { m, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef, type ReactNode } from "react";
import { EASE_SETTLE } from "@/components/shared/easing";

/** One step of the hero's entrance. `step` sets its place in the sequence. */
export function HeroItem({ step, className, children }: { step: number; className?: string; children: ReactNode }) {
  return (
    <m.div
      data-hero-motion=""
      className={className}
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 0.1 + step * 0.12, ease: EASE_SETTLE }}
    >
      {children}
    </m.div>
  );
}

/** The photo settles out of a slight zoom on load, then drifts slower than the page as it scrolls. */
export function HeroPhoto({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "12%"]);

  return (
    <div ref={ref} className="absolute inset-0 overflow-hidden">
      <m.div className="absolute inset-0" style={reduced ? undefined : { y }}>
        <m.div
          className="absolute inset-0"
          initial={{ scale: 1.14 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.6, ease: EASE_SETTLE }}
        >
          {children}
        </m.div>
      </m.div>
    </div>
  );
}

/** The quote card slides in over the photo, then floats gently. */
export function HeroQuote({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <m.div
      data-hero-motion=""
      className={className}
      initial={{ opacity: 0, x: -48 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.9, delay: 0.9, ease: EASE_SETTLE }}
    >
      <m.div
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1.8 }}
      >
        {children}
      </m.div>
    </m.div>
  );
}
