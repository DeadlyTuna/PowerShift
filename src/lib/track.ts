// Browser side of our own analytics: anonymous events, batched and sent to /api/track.
// No cookies and no personal details: just a random ID for one visit, kept for the browser tab.

import type { Device, EventType, SectionKey, TrackedPath, TrackEvent } from "./analytics";

const ENDPOINT = "/api/track";
const VISIT_KEY = "ps_visit";

let queue: TrackEvent[] = [];
let memoryVisit: string | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;

function randomId() {
  return window.crypto?.randomUUID?.() ?? "00000000-0000-4000-8000-000000000000".replace(/0/g, () => Math.floor(Math.random() * 16).toString(16));
}

/** One ID per visit in this tab, so a reload in the same tab counts as the same visit. */
export function visitId() {
  try {
    const saved = window.sessionStorage.getItem(VISIT_KEY);
    if (saved) return saved;
    const created = randomId();
    window.sessionStorage.setItem(VISIT_KEY, created);
    return created;
  } catch {
    memoryVisit ??= randomId();
    return memoryVisit;
  }
}

/** Sends everything queued. sendBeacon still delivers while the page is closing or navigating away. */
export function flush() {
  clearTimeout(timer);
  timer = undefined;
  if (!queue.length) return;
  const payload = JSON.stringify({ visit: visitId(), events: queue });
  queue = [];
  try {
    const sent = navigator.sendBeacon?.(ENDPOINT, new Blob([payload], { type: "application/json" }));
    if (sent) return;
  } catch {
    // Fall through to fetch.
  }
  void fetch(ENDPOINT, { method: "POST", body: payload, keepalive: true, headers: { "Content-Type": "application/json" } }).catch(
    () => {},
  );
}

export function track(
  type: EventType,
  path: TrackedPath,
  extra: { section?: SectionKey; value?: number; source?: string; device?: Device } = {},
) {
  queue.push({ type, path, ...extra });
  if (queue.length >= 40) flush();
  else timer ??= setTimeout(flush, 4000);
}

/** Where the visit came from, as one short word: from ?utm_source, the Facebook click ID, or the referring site. */
export function sourceBucket() {
  const params = new URLSearchParams(window.location.search);
  const utm = params.get("utm_source")?.toLowerCase().replace(/[^a-z0-9._-]/g, "").slice(0, 40);
  if (utm) return utm;
  if (params.has("fbclid")) return "facebook";
  let host = "";
  try {
    host = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, "") : "";
  } catch {
    host = "";
  }
  if (!host || host === window.location.hostname) return "direct";
  if (/instagram/.test(host)) return "instagram";
  if (/facebook|fb\.com|fb\.me/.test(host)) return "facebook";
  if (/google\./.test(host)) return "google";
  if (/whatsapp|wa\.me/.test(host)) return "whatsapp";
  if (/linkedin|lnkd/.test(host)) return "linkedin";
  if (/youtube|youtu\.be/.test(host)) return "youtube";
  return host.replace(/[^a-z0-9._-]/g, "").slice(0, 40) || "other";
}

export function deviceBucket(): Device {
  const width = window.innerWidth;
  if (width < 768) return "phone";
  if (width < 1024) return "tablet";
  return "desktop";
}
