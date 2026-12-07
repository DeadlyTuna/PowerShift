"use client";

import { animate, m, useInView, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import { EASE_SETTLE } from "@/components/shared/easing";
import { SECTIONS, isSection } from "@/lib/analytics";
import type { Summary } from "@/lib/supabase-rest";

const count = new Intl.NumberFormat("en-IN");
const pct = (part: number, whole: number) => (whole ? Math.round((part / whole) * 100) : 0);

function duration(seconds: number) {
  if (!seconds) return "0s";
  const minutes = Math.floor(seconds / 60);
  const rest = Math.round(seconds % 60);
  return minutes ? `${minutes}m ${rest}s` : `${rest}s`;
}

const SOURCE_NAMES: Record<string, string> = {
  direct: "Direct or unknown",
  facebook: "Facebook",
  instagram: "Instagram",
  google: "Google",
  whatsapp: "WhatsApp",
  linkedin: "LinkedIn",
  youtube: "YouTube",
};
const DEVICE_NAMES: Record<string, string> = { phone: "Phone", tablet: "Tablet", desktop: "Computer" };
const DEVICE_COLOURS: Record<string, string> = { phone: "#294894", tablet: "#c9a23f", desktop: "#a8281f" };
const sectionName = (key: string) => (isSection(key) ? SECTIONS[key] : key === "other" ? "Elsewhere" : key);

/** Counts up from 0 to `value` when it scrolls into view. */
function CountUp({ value, format = (n: number) => count.format(Math.round(n)) }: { value: number; format?: (n: number) => string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduced = useReducedMotion();
  const motion = useMotionValue(0);
  const text = useTransform(motion, (latest) => format(latest));

  useEffect(() => {
    if (!inView) return;
    if (reduced) {
      motion.set(value);
      return;
    }
    const controls = animate(motion, value, { duration: 1.4, ease: EASE_SETTLE });
    return () => controls.stop();
  }, [inView, reduced, value, motion]);

  return <m.span ref={ref}>{text}</m.span>;
}

/** A card that rises into place, one after another. */
function Card({ title, hint, children, className = "", index = 0 }: { title: string; hint?: string; children: ReactNode; className?: string; index?: number }) {
  return (
    <m.section
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.7, delay: (index % 4) * 0.08, ease: EASE_SETTLE }}
      whileHover={{ y: -3 }}
      className={`rounded-[20px] border border-rule bg-white/85 p-5 shadow-[0_12px_36px_rgb(14_15_18/.06)] backdrop-blur sm:p-6 ${className}`}
    >
      <h2 className="font-ui text-[17px] font-semibold">{title}</h2>
      {hint ? <p className="t-note mt-1 text-fg-soft">{hint}</p> : null}
      <div className="mt-5">{children}</div>
    </m.section>
  );
}

/** A labelled bar that grows to its width when it comes into view. `share` is 0 to 100. */
function Bar({ label, share, value, colour = "#294894", delay = 0 }: { label: string; share: number; value: string; colour?: string; delay?: number }) {
  return (
    <div className="font-ui text-[14px]">
      <div className="flex items-baseline justify-between gap-3">
        <span className="min-w-0 truncate">{label}</span>
        <span className="shrink-0 tabular-nums text-fg-soft">{value}</span>
      </div>
      <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-[rgb(21_21_26/.07)]">
        <m.div
          className="h-full rounded-full"
          style={{ background: `linear-gradient(90deg, ${colour}, ${colour}cc)` }}
          initial={{ width: 0 }}
          whileInView={{ width: `${Math.max(share, share > 0 ? 2 : 0)}%` }}
          viewport={{ once: true }}
          transition={{ duration: 1.1, delay: 0.15 + delay, ease: EASE_SETTLE }}
        />
      </div>
    </div>
  );
}

function Stat({ label, value, format, note, index }: { label: string; value: number; format?: (n: number) => string; note?: string; index: number }) {
  return (
    <m.div
      initial={{ opacity: 0, y: 24, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.7, delay: 0.1 + index * 0.08, ease: EASE_SETTLE }}
      whileHover={{ y: -4 }}
      className="rounded-[20px] border border-rule bg-white/85 p-5 shadow-[0_12px_36px_rgb(14_15_18/.06)]"
    >
      <p className="font-ui text-[14px] text-fg-soft">{label}</p>
      <p className="mt-2 font-display text-[clamp(2rem,1.6rem+1.4vw,2.75rem)] leading-none tabular-nums">
        <CountUp value={value} format={format} />
      </p>
      {note ? <p className="t-note mt-2 text-fg-soft">{note}</p> : null}
    </m.div>
  );
}

/** Visits per day as a line that draws itself, with Reserve clicks as a second, gold line. */
function TrendChart({ daily }: { daily: Summary["daily"] }) {
  if (!daily.length) return <p className="t-note text-fg-soft">No visits yet.</p>;
  const width = 640;
  const height = 200;
  const pad = 24;
  const peak = Math.max(1, ...daily.map((day) => day.visits));
  const x = (index: number) => (daily.length === 1 ? width / 2 : pad + (index / (daily.length - 1)) * (width - pad * 2));
  const y = (value: number) => height - pad - (value / peak) * (height - pad * 2);
  const line = (pick: (day: Summary["daily"][number]) => number) => daily.map((day, index) => `${index ? "L" : "M"}${x(index)},${y(pick(day))}`).join(" ");
  const area = `${line((day) => day.visits)} L${x(daily.length - 1)},${height - pad} L${x(0)},${height - pad} Z`;
  const label = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short" });
  const step = Math.max(1, Math.ceil(daily.length / 7));

  return (
    <svg viewBox={`0 0 ${width} ${height + 18}`} className="h-auto w-full" role="img" aria-label="Visits and Reserve clicks per day">
      <defs>
        <linearGradient id="trend-fill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#294894" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#294894" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0.25, 0.5, 0.75, 1].map((f) => (
        <line key={f} x1={pad} x2={width - pad} y1={y(peak * f)} y2={y(peak * f)} stroke="rgb(21 21 26 / 0.07)" />
      ))}
      <m.path d={area} fill="url(#trend-fill)" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: 1, delay: 0.6 }} />
      <m.path
        d={line((day) => day.visits)}
        fill="none"
        stroke="#294894"
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.6, ease: EASE_SETTLE }}
      />
      <m.path
        d={line((day) => day.clicks)}
        fill="none"
        stroke="#c9a23f"
        strokeWidth={3}
        strokeDasharray="1 0"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.6, delay: 0.3, ease: EASE_SETTLE }}
      />
      {daily.map((day, index) => (
        <g key={day.day}>
          <m.circle
            cx={x(index)}
            cy={y(day.visits)}
            r={4}
            fill="#294894"
            initial={{ scale: 0 }}
            whileInView={{ scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4 + index * 0.04, type: "spring", stiffness: 300 }}
          >
            <title>{`${day.day}: ${day.visits} visits, ${day.clicks} Reserve clicks`}</title>
          </m.circle>
          {index % step === 0 ? (
            <text x={x(index)} y={height + 12} textAnchor="middle" className="fill-[#6b675d] font-ui text-[11px]">
              {label.format(new Date(`${day.day}T00:00:00+05:30`))}
            </text>
          ) : null}
        </g>
      ))}
    </svg>
  );
}

/** 24 cells, one per hour of the day in India time, darker for more visits. */
function HourStrip({ hourly }: { hourly: Summary["hourly"] }) {
  const byHour = new Map(hourly.map((row) => [row.hour, row.visits]));
  const peak = Math.max(1, ...hourly.map((row) => row.visits));
  const best = hourly.reduce((top, row) => (row.visits > top.visits ? row : top), { hour: -1, visits: 0 });
  const hourLabel = (hour: number) => `${hour % 12 || 12}${hour < 12 ? "am" : "pm"}`;
  return (
    <>
      <div className="grid grid-cols-12 gap-1.5 sm:grid-cols-24">
        {Array.from({ length: 24 }, (_, hour) => {
          const visits = byHour.get(hour) ?? 0;
          return (
            <m.div
              key={hour}
              title={`${hourLabel(hour)}: ${visits} visits`}
              className="aspect-square rounded-[6px]"
              style={{ background: visits ? `rgb(41 72 148 / ${0.15 + (visits / peak) * 0.85})` : "rgb(21 21 26 / 0.05)" }}
              initial={{ opacity: 0, scale: 0.6 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: hour * 0.025, duration: 0.4 }}
            />
          );
        })}
      </div>
      <div className="t-note mt-2 flex justify-between text-fg-soft">
        <span>12am</span>
        <span>12pm</span>
        <span>11pm</span>
      </div>
      {best.hour >= 0 ? <p className="t-note mt-3">Busiest hour: <strong>{hourLabel(best.hour)}</strong> IST</p> : null}
    </>
  );
}

/** A ring split by device, drawn round as it comes into view. */
function DeviceRing({ devices, visits }: { devices: Summary["devices"]; visits: number }) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  // Where each device's arc starts: the total length of the arcs before it.
  const lengths = devices.map((row) => (visits ? row.visits / visits : 0) * circumference);
  const starts = lengths.map((_, index) => lengths.slice(0, index).reduce((sum, length) => sum + length, 0));
  return (
    <div className="flex flex-wrap items-center gap-6">
      <svg viewBox="0 0 140 140" className="size-36 -rotate-90" role="img" aria-label="Visits by device">
        <circle cx="70" cy="70" r={radius} fill="none" stroke="rgb(21 21 26 / 0.07)" strokeWidth="16" />
        {devices.map((row, index) => {
          const length = lengths[index];
          const start = starts[index];
          return (
            <m.circle
              key={row.device}
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              stroke={DEVICE_COLOURS[row.device] ?? "#6b675d"}
              strokeWidth="16"
              strokeDashoffset={-start}
              initial={{ strokeDasharray: `0 ${circumference}` }}
              whileInView={{ strokeDasharray: `${length} ${circumference}` }}
              viewport={{ once: true }}
              transition={{ duration: 1.1, delay: 0.2 + index * 0.25, ease: EASE_SETTLE }}
            />
          );
        })}
      </svg>
      <ul className="flex flex-col gap-2 font-ui text-[14px]">
        {devices.map((row) => (
          <li key={row.device} className="flex items-center gap-2">
            <span className="size-3 rounded-full" style={{ background: DEVICE_COLOURS[row.device] ?? "#6b675d" }} />
            {DEVICE_NAMES[row.device] ?? row.device}: <strong>{pct(row.visits, visits)}%</strong>
            <span className="text-fg-soft">· {pct(row.clicks, row.visits)}% clicked Reserve</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Refreshes the numbers every minute, without reloading the page. */
function AutoRefresh() {
  const router = useRouter();
  useEffect(() => {
    const timer = setInterval(() => {
      if (!document.hidden) router.refresh();
    }, 60_000);
    return () => clearInterval(timer);
  }, [router]);
  return null;
}

export function Dashboard({ data, days, sample = false }: { data: Summary; days: number; sample?: boolean }) {
  const visits = data.visits;
  const sectionByKey = new Map(data.sections.map((row) => [row.section, row]));
  const exitTotal = data.exits.reduce((sum, row) => sum + row.visits, 0);
  const clickTotal = data.clickSections.reduce((sum, row) => sum + row.clicks, 0);
  const timeTotal = data.timeBuckets.reduce((sum, row) => sum + row.visits, 0);
  const mostRead = [...data.sections].sort((a, b) => b.total_seconds - a.total_seconds)[0];
  const topExit = data.exits[0];

  return (
    <>
      {sample ? null : <AutoRefresh />}

      <m.div
        className="mt-6 inline-flex items-center gap-2 rounded-full border border-rule bg-white/80 px-4 py-2 font-ui text-[14px]"
        initial={{ opacity: 0, x: -12 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
      >
        <span className="relative flex size-2.5">
          <m.span
            className="absolute inline-flex size-full rounded-full bg-[#1f9d55]"
            animate={{ scale: [1, 2.4], opacity: [0.6, 0] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
          />
          <span className="relative inline-flex size-2.5 rounded-full bg-[#1f9d55]" />
        </span>
        <strong className="tabular-nums">{count.format(data.live)}</strong> on the site right now
        <span className="text-fg-soft">· updates every minute</span>
      </m.div>

      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat index={0} label="Visits" value={visits} note={`Last ${days} days`} />
        <Stat index={1} label="Clicked Reserve" value={data.reserveClicks} note={`${pct(data.reserveClicks, visits)}% of visits went to the form`} />
        <Stat index={2} label="Typical time on page" value={data.medianSeconds} format={(n) => duration(Math.round(n))} note={`Average ${duration(data.avgSeconds)}`} />
        <Stat index={3} label="Left without scrolling" value={pct(data.bounces, visits)} format={(n) => `${Math.round(n)}%`} note="Bounce rate" />
      </div>

      {visits ? (
        <m.div
          className="mt-4 grid gap-3 rounded-[20px] bg-t-ink p-5 font-ui text-[15px] text-white sm:grid-cols-3 sm:p-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.45 }}
        >
          <p>
            <span className="text-white/60">Most read: </span>
            {mostRead ? `${sectionName(mostRead.section)} (${duration(mostRead.avg_seconds)} on average)` : "–"}
          </p>
          <p>
            <span className="text-white/60">Most people leave at: </span>
            {topExit ? `${sectionName(topExit.section)} (${pct(topExit.visits, exitTotal)}%)` : "–"}
          </p>
          <p>
            <span className="text-white/60">Scroll depth: </span>
            people get {data.avgScroll}% down the page on average
          </p>
        </m.div>
      ) : null}

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card index={0} title="Visits and Reserve clicks per day" hint="Blue is visits. Gold is visitors who clicked a Reserve button." className="lg:col-span-2">
          <TrendChart daily={data.daily} />
        </Card>

        <Card index={1} title="From visit to the form" hint="Each step as a share of everyone who visited.">
          <div className="flex flex-col gap-4">
            {[
              { label: "Visited the page", value: visits },
              { label: "Scrolled past the first screen", value: data.scroll.find((row) => row.depth === 25)?.visits ?? 0 },
              { label: "Reached halfway", value: data.scroll.find((row) => row.depth === 50)?.visits ?? 0 },
              { label: "Clicked a Reserve button", value: data.reserveClicks },
            ].map((step, index) => (
              <Bar key={step.label} label={step.label} share={pct(step.value, visits)} value={`${count.format(step.value)} · ${pct(step.value, visits)}%`} delay={index * 0.12} />
            ))}
          </div>
        </Card>

        <Card index={2} title="How far people scroll" hint="The share of visitors who got at least this far down the page.">
          <div className="flex flex-col gap-4">
            {[25, 50, 75, 100].map((depth, index) => {
              const reached = data.scroll.find((row) => row.depth === depth)?.visits ?? 0;
              return <Bar key={depth} label={`${depth}% of the page`} share={pct(reached, visits)} value={`${pct(reached, visits)}%`} colour="#c9a23f" delay={index * 0.12} />;
            })}
          </div>
        </Card>

        <Card
          index={3}
          title="What people look at most"
          hint="Each section, in page order: the share of visitors who saw it, and the average time they spent on it."
          className="lg:col-span-2"
        >
          <div className="grid gap-x-10 gap-y-4 md:grid-cols-2">
            {(Object.keys(SECTIONS) as (keyof typeof SECTIONS)[]).map((key, index) => {
              const row = sectionByKey.get(key);
              const seen = row?.visits ?? 0;
              return <Bar key={key} label={SECTIONS[key]} share={pct(seen, visits)} value={`${pct(seen, visits)}% · ${duration(row?.avg_seconds ?? 0)}`} delay={index * 0.05} />;
            })}
          </div>
        </Card>

        <Card index={4} title="Where people leave" hint="The section on screen when visitors closed the page or switched away.">
          {data.exits.length ? (
            <div className="flex flex-col gap-4">
              {data.exits.slice(0, 8).map((row, index) => (
                <Bar key={row.section} label={sectionName(row.section)} share={pct(row.visits, exitTotal)} value={`${pct(row.visits, exitTotal)}%`} colour="#a8281f" delay={index * 0.08} />
              ))}
            </div>
          ) : (
            <p className="t-note text-fg-soft">No exits recorded yet.</p>
          )}
        </Card>

        <Card index={5} title="Which Reserve button gets clicked" hint="The section each Reserve click came from.">
          {data.clickSections.length ? (
            <div className="flex flex-col gap-4">
              {data.clickSections.slice(0, 8).map((row, index) => (
                <Bar key={row.section} label={sectionName(row.section)} share={pct(row.clicks, clickTotal)} value={`${count.format(row.clicks)} · ${pct(row.clicks, clickTotal)}%`} colour="#1f9d55" delay={index * 0.08} />
              ))}
            </div>
          ) : (
            <p className="t-note text-fg-soft">No Reserve clicks yet.</p>
          )}
        </Card>

        <Card index={6} title="How long visits last" hint="Time on the page, from opening it to leaving.">
          <div className="flex h-44 items-end gap-2">
            {data.timeBuckets.map((row, index) => (
              <div key={row.label} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
                <span className="font-ui text-[12px] tabular-nums text-fg-soft">{pct(row.visits, timeTotal)}%</span>
                <m.div
                  className="w-full rounded-t-[8px] bg-[linear-gradient(180deg,#294894,#13214d)]"
                  initial={{ height: 0 }}
                  whileInView={{ height: `${Math.max(3, pct(row.visits, Math.max(1, ...data.timeBuckets.map((b) => b.visits))))}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 1, delay: 0.2 + index * 0.08, ease: EASE_SETTLE }}
                />
                <span className="font-ui text-[11px] whitespace-nowrap text-fg-soft">{row.label}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card index={7} title="When people visit" hint="Visits by hour of the day, in India time.">
          <HourStrip hourly={data.hourly} />
        </Card>

        <Card index={8} title="Where visitors come from" hint="Visits from each source, and how many of them clicked Reserve.">
          <div className="flex flex-col gap-4">
            {data.sources.length ? (
              data.sources.slice(0, 8).map((row, index) => (
                <Bar
                  key={row.source}
                  label={SOURCE_NAMES[row.source] ?? row.source}
                  share={pct(row.visits, visits)}
                  value={`${count.format(row.visits)} · ${pct(row.clicks, row.visits)}% clicked`}
                  delay={index * 0.08}
                />
              ))
            ) : (
              <p className="t-note text-fg-soft">No visits yet.</p>
            )}
          </div>
        </Card>

        <Card index={9} title="Devices" hint="Phone, tablet or computer, and how often each clicked Reserve.">
          {data.devices.length ? <DeviceRing devices={data.devices} visits={visits} /> : <p className="t-note text-fg-soft">No visits yet.</p>}
        </Card>
      </div>
    </>
  );
}
