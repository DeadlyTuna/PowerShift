"use client";

import { m, useReducedMotion } from "motion/react";
import { testimonials } from "@/lib/content";

type Quote = { name: string; text: string };

/** The first sentences of each note, cut at a word, so the cards stay a similar size. */
function excerpt(paragraph: string, limit = 170) {
  if (paragraph.length <= limit) return paragraph;
  return `${paragraph.slice(0, paragraph.lastIndexOf(" ", limit))}…`;
}

const QUOTES: Quote[] = testimonials.notes.map((note) => ({
  name: note.name,
  text: excerpt(note.paragraphs[0]),
}));

// Three rows, each starting at a different note and moving at its own pace.
const ROWS = [
  { offset: 0, duration: 70, reverse: false },
  { offset: 3, duration: 85, reverse: true },
  { offset: 6, duration: 78, reverse: false },
];

function rotate(list: Quote[], by: number) {
  return [...list.slice(by), ...list.slice(0, by)];
}

function Card({ quote }: { quote: Quote }) {
  return (
    <figure className="w-[300px] shrink-0 rounded-[14px] border border-[rgb(21_21_26/.08)] bg-white/70 p-5 shadow-[0_10px_30px_rgb(14_15_18/.06)] sm:w-[360px]">
      <span aria-hidden="true" className="block h-[0.45em] font-display text-[2.75rem] leading-none text-gold-shape">
        “
      </span>
      <blockquote className="mt-3 font-text text-[16px] leading-[1.5] text-t-ink/80">{quote.text}</blockquote>
      <figcaption className="mt-3 font-ui text-[13px] font-semibold text-t-soft">{quote.name}</figcaption>
    </figure>
  );
}

/** Rows of testimonial cards drifting behind the registration form. Decorative, so hidden from screen readers. */
export function TestimonialDrift() {
  const reduced = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 flex flex-col justify-center gap-5 overflow-hidden opacity-60 [mask-image:radial-gradient(ellipse_at_center,transparent_18%,black_70%)] max-lg:opacity-40"
    >
      {ROWS.map((row) => {
        const quotes = rotate(QUOTES, row.offset);
        return (
          <m.div
            key={row.offset}
            className="flex w-max gap-5"
            initial={{ x: row.reverse ? "-50%" : "0%" }}
            animate={reduced ? undefined : { x: row.reverse ? "0%" : "-50%" }}
            transition={{ duration: row.duration, ease: "linear", repeat: Infinity }}
          >
            {/* Two copies, so the loop joins without a gap. */}
            {[...quotes, ...quotes].map((quote, index) => (
              <Card key={`${quote.name}-${index}`} quote={quote} />
            ))}
          </m.div>
        );
      })}
    </div>
  );
}
