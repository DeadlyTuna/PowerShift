import { BarChart3, ExternalLink, LogOut } from "lucide-react";
import { cacheLife } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { ADMIN_COOKIE, sessionValid } from "@/lib/admin-auth";
import { logout } from "./actions";

type Metric = { metricName: string; information: Record<string, unknown>[] };
type Insights =
  | { status: "missing" }
  | { status: "error"; message: string }
  | { status: "ok"; metrics: Metric[]; fetchedAt: string };

// Clarity's Data Export API allows only 10 requests a day, so the answer is kept for 3 hours.
async function loadInsights(): Promise<Insights> {
  "use cache";
  cacheLife({ stale: 10800, revalidate: 10800, expire: 86400 });

  const token = process.env.CLARITY_API_TOKEN?.trim();
  if (!token) return { status: "missing" };
  try {
    const response = await fetch("https://www.clarity.ms/export-data/api/v1/project-live-insights?numOfDays=3", {
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    });
    if (!response.ok) return { status: "error", message: `Clarity answered ${response.status}.` };
    const metrics = (await response.json()) as Metric[];
    return { status: "ok", metrics: Array.isArray(metrics) ? metrics : [], fetchedAt: new Date().toISOString() };
  } catch {
    return { status: "error", message: "Clarity couldn't be reached." };
  }
}

const TITLES: Record<string, { title: string; hint: string }> = {
  Traffic: { title: "Visits", hint: "Sessions, unique visitors and pages per session." },
  ScrollDepth: { title: "How far people scroll", hint: "The average share of the page visitors reach before leaving." },
  EngagementTime: { title: "Time spent", hint: "Total and active time on the page, in seconds." },
  PopularPages: { title: "Most visited pages", hint: "Which pages get the most visits." },
  ReferrerUrl: { title: "Where visitors come from", hint: "The site or app visitors arrived from." },
  DeadClickCount: { title: "Clicks on things that do nothing", hint: "People expected something to be clickable." },
  RageClickCount: { title: "Frustrated repeated clicks", hint: "Rapid clicks in one spot, usually a sign of confusion." },
  QuickbackClick: { title: "Quick backs", hint: "People who clicked away and came straight back." },
  ExcessiveScroll: { title: "Excessive scrolling", hint: "Scrolling up and down a lot, as if searching for something." },
  ScriptErrorCount: { title: "Page errors", hint: "JavaScript errors visitors ran into." },
  ErrorClickCount: { title: "Clicks that caused errors", hint: "Clicks followed by a page error." },
  Device: { title: "Devices", hint: "Phone, tablet or computer." },
  Browser: { title: "Browsers", hint: "" },
  OS: { title: "Operating systems", hint: "" },
  Country: { title: "Countries", hint: "" },
};

function label(key: string) {
  return key.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/^./, (c) => c.toUpperCase());
}

function value(cell: unknown) {
  if (typeof cell === "number") return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }).format(cell);
  if (cell === null || cell === undefined || cell === "") return "–";
  const text = String(cell);
  return /^\d+(\.\d+)?$/.test(text) ? new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }).format(Number(text)) : text;
}

function MetricCard({ metric }: { metric: Metric }) {
  const meta = TITLES[metric.metricName] ?? { title: label(metric.metricName), hint: "" };
  const rows = metric.information.slice(0, 12);
  const columns = [...new Set(rows.flatMap((row) => Object.keys(row)))];
  return (
    <section className="rounded-[16px] border border-rule bg-white/80 p-5 shadow-[0_10px_30px_rgb(14_15_18/.05)]">
      <h2 className="font-ui text-[17px] font-semibold">{meta.title}</h2>
      {meta.hint ? <p className="t-note mt-1 text-fg-soft">{meta.hint}</p> : null}
      {rows.length ? (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full font-ui text-[14px]">
            <thead>
              <tr className="text-left text-fg-soft">
                {columns.map((column) => (
                  <th key={column} className="pr-4 pb-2 font-medium whitespace-nowrap">
                    {label(column)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={index} className="border-t border-rule">
                  {columns.map((column) => (
                    <td key={column} className="max-w-[340px] truncate py-2 pr-4 tabular-nums">
                      {value(row[column])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="t-note mt-4 text-fg-soft">No data yet.</p>
      )}
    </section>
  );
}

const projectId = process.env.NEXT_PUBLIC_CLARITY_ID?.trim();
const LINKS = [
  {
    title: "Scroll and click heatmaps",
    text: "See exactly where people stop scrolling, and what they click most.",
    href: projectId ? `https://clarity.microsoft.com/projects/view/${projectId}/heatmaps` : "https://clarity.microsoft.com/",
  },
  {
    title: "Visitor recordings",
    text: "Watch anonymised replays of real visits, including where people leave.",
    href: projectId ? `https://clarity.microsoft.com/projects/view/${projectId}/impressions` : "https://clarity.microsoft.com/",
  },
  { title: "Registrations", text: "Everyone who registered, with their answers, in Kit.", href: "https://app.kit.com/subscribers" },
  { title: "Ads and pixel events", text: "Page views, registration opens and sign-ups from your ads.", href: "https://business.facebook.com/events_manager2" },
];

async function Dashboard() {
  // The sign-in check compares against the current time, so this part renders per request.
  await connection();
  const store = await cookies();
  if (!sessionValid(store.get(ADMIN_COOKIE)?.value)) redirect("/admin/login");
  const insights = await loadInsights();

  return (
    <>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {LINKS.map((link) => (
          <a
            key={link.title}
            href={link.href}
            target="_blank"
            rel="noreferrer"
            className="group rounded-[16px] border border-rule bg-white/80 p-5 transition-all hover:-translate-y-0.5 hover:shadow-[0_14px_36px_rgb(14_15_18/.08)]"
          >
            <span className="flex items-center justify-between font-ui text-[16px] font-semibold">
              {link.title}
              <ExternalLink aria-hidden="true" className="size-4 text-fg-soft transition-transform group-hover:translate-x-0.5" />
            </span>
            <span className="t-note mt-2 block text-fg-soft">{link.text}</span>
          </a>
        ))}
      </div>

      <h2 className="mt-12 flex items-center gap-2 font-display text-[28px] leading-tight">
        <BarChart3 aria-hidden="true" className="size-6" /> Last 3 days on the site
      </h2>
      {insights.status === "missing" ? (
        <p className="t-body mt-3 text-fg-soft">
          Connect Microsoft Clarity to see visits, scroll depth and problem clicks here: create a Data Export API token in Clarity
          (Settings → Data Export) and add it in Vercel as CLARITY_API_TOKEN.
        </p>
      ) : insights.status === "error" ? (
        <p className="t-body mt-3 text-fg-soft">{insights.message} The numbers will show again later.</p>
      ) : (
        <>
          <p className="t-note mt-2 text-fg-soft">
            Updated {new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }).format(new Date(insights.fetchedAt))} IST · refreshes every 3 hours
          </p>
          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            {insights.metrics.map((metric) => (
              <MetricCard key={metric.metricName} metric={metric} />
            ))}
          </div>
        </>
      )}
    </>
  );
}

export default function AdminPage() {
  return (
    <div data-stock="paper" className="min-h-svh bg-[linear-gradient(180deg,#fbf8f1,#efe9db)]">
      <main id="top" className="frame py-10 lg:py-14">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="t-eyebrow">Admin</p>
            <h1 className="t-h2 mt-2 text-[length:clamp(2.25rem,1.6rem+2.4vw,3.5rem)]">Site analytics</h1>
          </div>
          <form action={logout}>
            <button type="submit" className="masthead-link gap-2 rounded-full border border-rule px-4">
              <LogOut aria-hidden="true" className="size-4" /> Lock
            </button>
          </form>
        </div>
        <Suspense fallback={<p className="t-body mt-8 text-fg-soft">Loading…</p>}>
          <Dashboard />
        </Suspense>
      </main>
    </div>
  );
}
