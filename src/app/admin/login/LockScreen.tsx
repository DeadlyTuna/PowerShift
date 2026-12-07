"use client";

import { ArrowRight, Lock } from "lucide-react";
import { m } from "motion/react";
import Link from "next/link";
import { useActionState, useSyncExternalStore } from "react";
import { login, type LoginState } from "../actions";
import { EASE_SETTLE } from "@/components/shared/easing";

const timeFormat = new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata" });
const dateFormat = new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long", timeZone: "Asia/Kolkata" });

function subscribe(onChange: () => void) {
  const timer = setInterval(onChange, 15_000);
  return () => clearInterval(timer);
}
const currentMinute = () => Math.floor(Date.now() / 60_000);

function Clock() {
  // Null on the server and while hydrating, so the time only renders in the browser.
  const minute = useSyncExternalStore(subscribe, currentMinute, () => null);
  const now = minute === null ? null : new Date(minute * 60_000);
  return (
    <div className="text-center text-white" aria-hidden="true">
      <p className="font-display text-[length:clamp(4rem,3rem+6vw,7rem)] leading-none font-light tracking-[-0.02em]">
        {now ? timeFormat.format(now) : " "}
      </p>
      <p className="mt-3 font-ui text-[16px] text-white/70">{now ? dateFormat.format(now) : " "}</p>
    </div>
  );
}

const field =
  "block h-12 w-full rounded-[12px] border border-white/15 bg-white/10 px-4 font-ui text-[16px] text-white placeholder:text-white/45 outline-none backdrop-blur focus-visible:border-white/60";

/** A phone-style lock screen: the time, then the admin username and password. */
export function LockScreen() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});

  return (
    <div className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_top,#294894_0%,#13214d_45%,#0e0f12_100%)] px-4 py-16">
      <m.div
        aria-hidden="true"
        className="absolute size-[640px] rounded-full bg-[radial-gradient(circle,rgb(226_194_114/.22),transparent_65%)]"
        animate={{ x: ["-20%", "15%", "-20%"], y: ["-10%", "12%", "-10%"] }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
      />

      <m.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: EASE_SETTLE }}>
        <Clock />
      </m.div>

      <m.form
        action={action}
        className="relative mt-12 w-full max-w-[360px]"
        initial={{ opacity: 0, y: 30 }}
        animate={state.error ? { opacity: 1, y: 0, x: [0, -10, 10, -6, 6, 0] } : { opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: EASE_SETTLE }}
      >
        <div className="mb-6 flex flex-col items-center text-white">
          <m.span
            className="flex size-14 items-center justify-center rounded-full bg-white/10 backdrop-blur"
            animate={{ scale: [1, 1.06, 1] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
          >
            <Lock aria-hidden="true" className="size-6" />
          </m.span>
          <h1 className="mt-3 font-ui text-[18px] font-semibold">Admin</h1>
        </div>

        <label className="sr-only" htmlFor="admin-username">Username</label>
        <input id="admin-username" name="username" autoComplete="username" placeholder="Username" required className={field} />
        <label className="sr-only" htmlFor="admin-password">Password</label>
        <div className="relative mt-3">
          <input
            id="admin-password"
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="Password"
            required
            className={`${field} pr-14`}
          />
          <button
            type="submit"
            aria-label="Sign in"
            disabled={pending}
            className="absolute top-1.5 right-1.5 flex size-9 items-center justify-center rounded-[9px] bg-white text-t-ink transition-transform hover:scale-105 disabled:opacity-60"
          >
            <ArrowRight aria-hidden="true" className="size-5" />
          </button>
        </div>

        <p role="alert" className="mt-4 min-h-6 text-center font-ui text-[14px] text-[#ffb4ae]">
          {state.error ?? ""}
        </p>

        <p className="mt-6 text-center">
          <Link href="/" className="font-ui text-[14px] text-white/60 underline-offset-4 hover:text-white hover:underline">
            Back to the site
          </Link>
        </p>
      </m.form>
    </div>
  );
}
