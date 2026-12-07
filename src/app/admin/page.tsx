import { ExternalLink, LogOut } from "lucide-react";
import { cookies } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { ADMIN_COOKIE, sessionValid } from "@/lib/admin-auth";
import { analyticsSummary, supabaseConfig, type Summary, type SummaryResult } from "@/lib/supabase-rest";
import { logout } from "./actions";
import { Dashboard } from "./Dashboard";

const PERIODS = [7, 30, 90] as const;
type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

const MESSAGES = {
  unreachable:
    "Supabase can't be reached at the address in SUPABASE_URL. Check that the project exists and isn't paused, and that SUPABASE_URL is its Project URL.",
  "not-set-up": "Supabase is connected, but the analytics table isn't set up yet. Run supabase/analytics.sql in Supabase's SQL Editor, then refresh.",
  rejected: "Supabase refused the request. Check that SUPABASE_SECRET_KEY is the project's secret key (it starts with sb_secret_).",
} as const;

/** Made-up numbers that show what the dashboard looks like. Only shown with ?sample=1, under a clear label. */
const SAMPLE: Summary = {
  visits: 1240,
  reserveClicks: 186,
  avgSeconds: 142,
  medianSeconds: 74,
  avgScroll: 58,
  bounces: 310,
  live: 4,
  daily: Array.from({ length: 14 }, (_, index) => {
    const day = new Date(Date.UTC(2026, 10, 24 + index));
    const visits = 50 + Math.round(40 * Math.sin(index / 2) + index * 4);
    return { day: day.toISOString().slice(0, 10), visits, clicks: Math.round(visits * 0.15) };
  }),
  hourly: [9, 10, 11, 12, 13, 14, 18, 19, 20, 21, 22, 23].map((hour, index) => ({ hour, visits: 20 + ((index * 37) % 90) })),
  scroll: [
    { depth: 25, visits: 930 },
    { depth: 50, visits: 640 },
    { depth: 75, visits: 380 },
    { depth: 100, visits: 210 },
  ],
  timeBuckets: [
    { position: 1, label: "0–10s", visits: 280 },
    { position: 2, label: "10–30s", visits: 240 },
    { position: 3, label: "30s–1m", visits: 210 },
    { position: 4, label: "1–3m", visits: 290 },
    { position: 5, label: "3–10m", visits: 170 },
    { position: 6, label: "10m+", visits: 50 },
  ],
  sections: [
    { section: "hero", visits: 1240, avg_seconds: 14, total_seconds: 17360 },
    { section: "recognition", visits: 940, avg_seconds: 22, total_seconds: 20680 },
    { section: "cost", visits: 820, avg_seconds: 16, total_seconds: 13120 },
    { section: "possibility", visits: 730, avg_seconds: 12, total_seconds: 8760 },
    { section: "pillars", visits: 660, avg_seconds: 41, total_seconds: 27060 },
    { section: "outcomes", visits: 540, avg_seconds: 18, total_seconds: 9720 },
    { section: "about", visits: 470, avg_seconds: 33, total_seconds: 15510 },
    { section: "testimonials", visits: 410, avg_seconds: 29, total_seconds: 11890 },
    { section: "fit", visits: 330, avg_seconds: 15, total_seconds: 4950 },
    { section: "masterclass", visits: 290, avg_seconds: 19, total_seconds: 5510 },
    { section: "faq", visits: 240, avg_seconds: 26, total_seconds: 6240 },
    { section: "final", visits: 210, avg_seconds: 9, total_seconds: 1890 },
  ],
  exits: [
    { section: "hero", visits: 300 },
    { section: "pillars", visits: 190 },
    { section: "recognition", visits: 160 },
    { section: "testimonials", visits: 120 },
    { section: "faq", visits: 90 },
  ],
  clickSections: [
    { section: "hero", clicks: 74 },
    { section: "pillars", clicks: 41 },
    { section: "masterclass", clicks: 33 },
    { section: "final", clicks: 25 },
    { section: "other", clicks: 13 },
  ],
  sources: [
    { source: "facebook", visits: 610, clicks: 98 },
    { source: "instagram", visits: 380, clicks: 61 },
    { source: "direct", visits: 170, clicks: 18 },
    { source: "whatsapp", visits: 80, clicks: 9 },
  ],
  devices: [
    { device: "phone", visits: 980, clicks: 151 },
    { device: "desktop", visits: 220, clicks: 31 },
    { device: "tablet", visits: 40, clicks: 4 },
  ],
};

async function Content({ searchParams }: Props) {
  // The sign-in check compares against the current time, so this part renders per request.
  await connection();
  const store = await cookies();
  if (!sessionValid(store.get(ADMIN_COOKIE)?.value)) redirect("/admin/login");

  const params = await searchParams;
  const days = PERIODS.find((period) => String(period) === params.days) ?? 30;
  const sample = params.sample === "1";

  const result: SummaryResult | null = sample || !supabaseConfig() ? null : await analyticsSummary(days);
  if (result && !result.ok) console.warn("[admin]", result.reason, result.detail);

  let body;
  if (sample) {
    body = (
      <>
        <p className="mt-6 rounded-[14px] border-2 border-dashed border-red bg-white/80 px-4 py-3 font-ui text-[15px] font-semibold text-red">
          Example data only. These numbers are made up to show the layout. <Link href="/admin" className="underline">See the real numbers</Link>
        </p>
        <Dashboard data={SAMPLE} days={14} sample />
      </>
    );
  } else if (result?.ok) {
    body = <Dashboard data={result.data} days={days} />;
  } else {
    body = (
      <div className="mt-8 max-w-[62ch]">
        <p className="t-body text-fg-soft">
          {result
            ? MESSAGES[result.reason]
            : "Connect Supabase to start counting visits: run supabase/analytics.sql in Supabase's SQL Editor, then add SUPABASE_URL and SUPABASE_SECRET_KEY in Vercel and redeploy."}
        </p>
        <Link href="/admin?sample=1" className="masthead-link mt-4 gap-2 rounded-full border border-rule px-4">
          Preview the dashboard with example data
        </Link>
      </div>
    );
  }

  return (
    <>
      {sample ? null : (
        <nav aria-label="Period" className="mt-6 flex flex-wrap gap-2">
          {PERIODS.map((period) => (
            <Link
              key={period}
              href={`/admin?days=${period}`}
              aria-current={period === days ? "page" : undefined}
              className="rounded-full border border-rule px-4 py-2 font-ui text-[14px] font-medium transition-colors hover:border-t-ink aria-[current=page]:border-t-ink aria-[current=page]:bg-t-ink aria-[current=page]:text-white"
            >
              Last {period} days
            </Link>
          ))}
        </nav>
      )}
      {body}
      <div className="mt-10 flex flex-wrap gap-3">
        <a href="https://business.facebook.com/events_manager2" target="_blank" rel="noreferrer" className="masthead-link gap-2 rounded-full border border-rule px-4">
          Meta ad events <ExternalLink aria-hidden="true" className="size-4" />
        </a>
      </div>
    </>
  );
}

export default function AdminPage({ searchParams }: Props) {
  return (
    <div data-stock="paper" className="min-h-svh bg-[radial-gradient(ellipse_at_top_left,#efe3c4_0%,#fbf8f1_45%,#efe9db_100%)]">
      <main id="top" className="frame py-10 lg:py-14">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="t-eyebrow">Admin</p>
            <h1 className="t-h2 mt-2 text-[length:clamp(2.25rem,1.6rem+2.4vw,3.5rem)]">Site analytics</h1>
            <p className="t-body mt-3 text-fg-soft">Anonymous visits to the home page: how far people scroll, what they read, and where they leave.</p>
          </div>
          <form action={logout}>
            <button type="submit" className="masthead-link gap-2 rounded-full border border-rule px-4">
              <LogOut aria-hidden="true" className="size-4" /> Lock
            </button>
          </form>
        </div>
        <Suspense fallback={<p className="t-body mt-8 text-fg-soft">Loading…</p>}>
          <Content searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}
