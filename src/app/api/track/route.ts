import { DEVICES, EVENT_TYPES, isSection, TRACKED_PATHS } from "@/lib/analytics";
import { insertEvents, supabaseConfig, type EventRow } from "@/lib/supabase-rest";

const MAX_BYTES = 16_000;
const MAX_EVENTS = 60;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SOURCE = /^[a-z0-9._-]{1,40}$/;
const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit/i;

function done() {
  return new Response(null, { status: 204 });
}

/**
 * Receives the anonymous page events the browser tracker sends, checks every field against a fixed
 * list, and saves them to Supabase. It always answers 204, so a visitor's page never waits or breaks.
 */
export async function POST(request: Request) {
  if (!supabaseConfig() || BOT.test(request.headers.get("user-agent") ?? "")) return done();

  const text = await request.text();
  if (text.length > MAX_BYTES) return done();

  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return done();
  }
  if (!body || typeof body !== "object") return done();
  const { visit, events } = body as { visit?: unknown; events?: unknown };
  if (typeof visit !== "string" || !UUID.test(visit) || !Array.isArray(events)) return done();

  const rows: EventRow[] = [];
  for (const item of events.slice(0, MAX_EVENTS)) {
    if (!item || typeof item !== "object") continue;
    const event = item as Record<string, unknown>;
    if (!EVENT_TYPES.includes(event.type as never) || !TRACKED_PATHS.includes(event.path as never)) continue;
    const value = typeof event.value === "number" && Number.isFinite(event.value) ? Math.round(event.value) : null;
    rows.push({
      visit_id: visit,
      type: event.type as string,
      path: event.path as string,
      section: isSection(event.section) ? event.section : null,
      value: value !== null && value >= 0 && value <= 86_400 ? value : null,
      source: typeof event.source === "string" && SOURCE.test(event.source) ? event.source : null,
      device: DEVICES.includes(event.device as never) ? (event.device as string) : null,
    });
  }

  try {
    await insertEvents(rows);
  } catch (error) {
    console.warn("[track] Not saved:", error instanceof Error ? error.message : error);
  }
  return done();
}
