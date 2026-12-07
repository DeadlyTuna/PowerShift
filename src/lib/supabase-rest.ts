// Server only. Talks to Supabase's REST API with the secret key, which never reaches the browser.

type Config = { url: string; key: string };

export function supabaseConfig(): Config | null {
  const url = (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "").trim().replace(/\/+$/, "");
  const key = (process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
  return url && key ? { url, key } : null;
}

function headers(key: string): Record<string, string> {
  const result: Record<string, string> = { apikey: key, "Content-Type": "application/json" };
  // Older service_role keys are JWTs and also go in Authorization. New sb_secret_ keys go in apikey only.
  if (key.startsWith("eyJ")) result.Authorization = `Bearer ${key}`;
  return result;
}

export type EventRow = {
  visit_id: string;
  type: string;
  path: string;
  section: string | null;
  value: number | null;
  source: string | null;
  device: string | null;
};

export async function insertEvents(rows: EventRow[]) {
  const config = supabaseConfig();
  if (!config || !rows.length) return;
  const response = await fetch(`${config.url}/rest/v1/analytics_events`, {
    method: "POST",
    headers: { ...headers(config.key), Prefer: "return=minimal" },
    body: JSON.stringify(rows),
    // A free Supabase project can take several seconds to answer its first request after a quiet spell.
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`Supabase insert failed: ${response.status} ${(await response.text()).slice(0, 200)}`);
}

export type Summary = {
  visits: number;
  reserveClicks: number;
  avgSeconds: number;
  medianSeconds: number;
  avgScroll: number;
  bounces: number;
  live: number;
  daily: { day: string; visits: number; clicks: number }[];
  hourly: { hour: number; visits: number }[];
  scroll: { depth: number; visits: number }[];
  timeBuckets: { position: number; label: string; visits: number }[];
  sections: { section: string; visits: number; avg_seconds: number; total_seconds: number }[];
  exits: { section: string; visits: number }[];
  clickSections: { section: string; clicks: number }[];
  sources: { source: string; visits: number; clicks: number }[];
  devices: { device: string; visits: number; clicks: number }[];
};

export type SummaryResult =
  | { ok: true; data: Summary }
  | { ok: false; reason: "unreachable" | "not-set-up" | "rejected"; detail: string };

/** Never throws: a failure comes back as a reason the dashboard can explain. */
export async function analyticsSummary(days: number): Promise<SummaryResult> {
  const config = supabaseConfig();
  if (!config) return { ok: false, reason: "unreachable", detail: "Supabase isn't configured." };
  let response: Response;
  try {
    response = await fetch(`${config.url}/rest/v1/rpc/analytics_summary`, {
      method: "POST",
      headers: headers(config.key),
      body: JSON.stringify({ p_days: days }),
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });
  } catch {
    return { ok: false, reason: "unreachable", detail: `Couldn't reach ${new URL(config.url).hostname}.` };
  }
  if (response.ok) return { ok: true, data: (await response.json()) as Summary };
  const detail = `${response.status} ${(await response.text()).slice(0, 200)}`;
  // PostgREST answers 404 (PGRST202) when the function doesn't exist yet.
  return { ok: false, reason: response.status === 404 ? "not-set-up" : "rejected", detail };
}

/** True or false from supabase/admin.sql's admin_login, or null when Supabase can't answer. */
export async function checkAdminLogin(username: string, password: string): Promise<boolean | null> {
  const config = supabaseConfig();
  if (!config) return null;
  try {
    const response = await fetch(`${config.url}/rest/v1/rpc/admin_login`, {
      method: "POST",
      headers: headers(config.key),
      body: JSON.stringify({ p_username: username, p_password: password }),
      signal: AbortSignal.timeout(10_000),
      cache: "no-store",
    });
    if (!response.ok) {
      console.warn("[admin] Sign-in check failed:", response.status, (await response.text()).slice(0, 200));
      return null;
    }
    return (await response.json()) === true;
  } catch (error) {
    console.warn("[admin] Sign-in check failed:", error instanceof Error ? error.message : error);
    return null;
  }
}
