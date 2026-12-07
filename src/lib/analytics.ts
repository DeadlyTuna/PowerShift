// Shared by the browser tracker, the /api/track endpoint and the /admin dashboard.

/** The home page's sections, top to bottom. The keys are stored with each event. */
export const SECTIONS = {
  hero: "Top of the page",
  recognition: "Does this feel familiar?",
  cost: "The hidden cost",
  possibility: "What becomes possible",
  pillars: "The 3 pillars",
  outcomes: "What you can take away",
  about: "Meet Manisha",
  testimonials: "Testimonials",
  fit: "Is this for you?",
  masterclass: "Masterclass details",
  faq: "FAQ",
  final: "Final call to action",
} as const;

export type SectionKey = keyof typeof SECTIONS;

export const EVENT_TYPES = [
  "page_view",
  "scroll",
  "section_view",
  "section_time",
  "exit",
  "reserve_click",
] as const;

export type EventType = (typeof EVENT_TYPES)[number];

export const TRACKED_PATHS = ["/"] as const;
export type TrackedPath = (typeof TRACKED_PATHS)[number];

export const DEVICES = ["phone", "tablet", "desktop"] as const;
export type Device = (typeof DEVICES)[number];

export type TrackEvent = {
  type: EventType;
  path: TrackedPath;
  section?: SectionKey;
  value?: number;
  source?: string;
  device?: Device;
};

export function isSection(value: unknown): value is SectionKey {
  return typeof value === "string" && Object.hasOwn(SECTIONS, value);
}
