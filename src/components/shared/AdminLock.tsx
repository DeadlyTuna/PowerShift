"use client";

import { ArrowRight, Lock, X } from "lucide-react";
import { AnimatePresence, m } from "motion/react";
import { useActionState, useEffect, useRef, useState } from "react";
import { login, type LoginState } from "@/app/admin/actions";
import { EASE_SETTLE } from "./easing";

const field =
  "block h-12 w-full rounded-[12px] border border-[rgb(21_21_26/.15)] bg-white px-4 font-ui text-[16px] outline-none focus-visible:border-t-ink";

/**
 * A lock button for the footer. It opens a small sign-in box on the page; a correct username and
 * password go straight to the analytics dashboard at /admin.
 */
export function AdminLock() {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  const dialog = useRef<HTMLDialogElement>(null);
  const username = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) {
      element.showModal();
      username.current?.focus();
    } else if (!open && element.open) {
      element.close();
    }
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[rgb(21_21_26/.2)] px-4 font-ui text-[14px] font-semibold transition-colors hover:border-t-ink hover:bg-white/60"
      >
        <Lock aria-hidden="true" className="size-4" />
        Admin
      </button>

      <dialog
        ref={dialog}
        aria-labelledby="admin-lock-title"
        onClose={() => setOpen(false)}
        onClick={(event) => {
          // A click on the dimmed area around the box closes it.
          if (event.target === event.currentTarget) setOpen(false);
        }}
        className="m-auto w-[min(380px,calc(100vw-24px))] rounded-[18px] bg-paper p-0 text-t-ink shadow-[0_30px_80px_rgb(14_15_18/.35)] backdrop:bg-[rgb(14_15_18/.55)] backdrop:backdrop-blur-[2px]"
      >
        <AnimatePresence>
          {open ? (
            <m.form
              action={action}
              className="relative px-6 pt-7 pb-6"
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={state.error ? { opacity: 1, y: 0, scale: 1, x: [0, -8, 8, -5, 5, 0] } : { opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.45, ease: EASE_SETTLE }}
            >
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close"
                className="absolute top-3 right-3 flex size-10 items-center justify-center rounded-full hover:bg-[rgb(21_21_26/.06)]"
              >
                <X aria-hidden="true" className="size-5" />
              </button>

              <span className="flex size-12 items-center justify-center rounded-full bg-t-ink text-white">
                <Lock aria-hidden="true" className="size-5" />
              </span>
              <h2 id="admin-lock-title" className="mt-4 font-display text-[28px] leading-tight">
                Admin sign-in
              </h2>
              <p className="t-note mt-1 text-fg-soft">For the site analytics.</p>

              <label className="sr-only" htmlFor="admin-lock-username">Username</label>
              <input ref={username} id="admin-lock-username" name="username" autoComplete="username" placeholder="Username" required className={`${field} mt-5`} />
              <label className="sr-only" htmlFor="admin-lock-password">Password</label>
              <input
                id="admin-lock-password"
                name="password"
                type="password"
                autoComplete="current-password"
                placeholder="Password"
                required
                className={`${field} mt-3`}
              />

              <p role="alert" className="mt-3 min-h-5 font-ui text-[14px] text-red">
                {state.error ?? ""}
              </p>

              <button
                type="submit"
                disabled={pending}
                className="mt-2 inline-flex h-12 w-full items-center justify-between rounded-[12px] bg-t-ink px-5 font-ui text-[16px] font-semibold text-white transition-opacity disabled:opacity-60"
              >
                {pending ? "Checking…" : "Unlock"}
                <ArrowRight aria-hidden="true" className="size-5" />
              </button>
            </m.form>
          ) : null}
        </AnimatePresence>
      </dialog>
    </>
  );
}
