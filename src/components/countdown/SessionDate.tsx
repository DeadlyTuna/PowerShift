"use client";

import { useSyncExternalStore } from "react";
import { countdown, hero } from "@/lib/content";
import { eventDateTime, formatEventDate, formatSunday, nextSunday } from "@/lib/event";

function subscribe(onChange: () => void) {
  const timer = setInterval(onChange, 1000);
  return () => clearInterval(timer);
}

/** The same value all week, so this only re-renders when a session passes. */
function snapshot() {
  return nextSunday(Date.now());
}

/**
 * When the next session is: the date set in MASTERCLASS_STARTS_AT, or else the coming Sunday.
 * The page is built ahead of time, so the server shows "Every Sunday" and the browser fills in the date.
 */
export function SessionDate({ withPrice = false }: { withPrice?: boolean }) {
  const sunday = useSyncExternalStore(subscribe, snapshot, () => null);
  const fixed = formatEventDate();
  const [, price] = hero.formatDetail.split(" · ");

  const dateTime = fixed ? eventDateTime() : sunday === null ? null : new Date(sunday).toISOString();
  const text = fixed ? `${fixed} IST` : sunday === null ? countdown.dateUnset : formatSunday(sunday);

  return (
    <>
      {dateTime ? <time dateTime={dateTime}>{text}</time> : text}
      {withPrice ? ` · ${price}` : null}
    </>
  );
}
