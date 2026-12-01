import { MASTERCLASS_STARTS_AT } from "@/lib/content";

const formatter = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
  timeZone: "Asia/Kolkata",
});

export function getEventStart(): Date | null {
  if (!MASTERCLASS_STARTS_AT) return null;
  const start = new Date(MASTERCLASS_STARTS_AT);
  return Number.isNaN(start.getTime()) ? null : start;
}

/** The value for a time element's dateTime attribute. */
export function eventDateTime(): string | null {
  return getEventStart()?.toISOString() ?? null;
}

/** For example "5 December 2026, 7:00 pm". Built from parts because ICU versions differ on the joiner. */
export function formatEventDate(): string | null {
  const start = getEventStart();
  if (!start) return null;
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    formatter.formatToParts(start).find((p) => p.type === type)?.value ?? "";
  return `${part("day")} ${part("month")} ${part("year")}, ${part("hour")}:${part("minute")} ${part("dayPeriod").toLowerCase()}`;
}

export function remainingParts(
  now: Date,
): { days: number; hours: number; minutes: number } | null {
  const start = getEventStart();
  if (!start || start.getTime() <= now.getTime()) return null;
  const totalMinutes = Math.floor((start.getTime() - now.getTime()) / 60000);
  return {
    days: Math.floor(totalMinutes / 1440),
    hours: Math.floor((totalMinutes % 1440) / 60),
    minutes: totalMinutes % 60,
  };
}

export const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
// A Sunday at 10:30 am India time (05:00 UTC). India has no daylight saving.
const FIRST_SUNDAY = Date.UTC(1970, 0, 4, 5, 0);

/** The next Sunday 10:30 am IST after `now`, in milliseconds since 1970. */
export function nextSunday(now: number): number {
  return now + WEEK_MS - ((now - FIRST_SUNDAY) % WEEK_MS);
}

/** For example "Sunday, 6 December 2026, 10:30 am IST". */
export function formatSunday(time: number): string {
  const parts = formatter.formatToParts(new Date(time));
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value ?? "";
  return `Sunday, ${part("day")} ${part("month")} ${part("year")}, ${part("hour")}:${part("minute")} ${part("dayPeriod").toLowerCase()} IST`;
}
