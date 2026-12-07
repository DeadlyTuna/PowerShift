"use client";

import { CircleAlert } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { Arrow } from "@/components/shared/Arrow";
import { Button } from "@/components/ui/button";
import { KIT_FIELDS, KIT_FORM_ID, registerForm } from "@/lib/content";

// Kit's address for a plain HTML form. Everything sent here is added to the form's subscribers.
const ENDPOINT = `https://app.kit.com/forms/${KIT_FORM_ID}/subscriptions`;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const OTHER = "__other";

type Status = "idle" | "sending" | "done" | "error";
type Problems = Partial<Record<"name" | "email" | "phone" | "role" | "goals" | "challenges" | "readiness", string>>;

const SCALE = Array.from({ length: 10 }, (_, index) => String(index + 1));

const textareaClass =
  "mt-2 block min-h-28 w-full resize-y rounded-[10px] border-[1.5px] border-t-soft/40 bg-white/60 px-4 py-3 font-ui text-[16px] leading-[1.5] outline-none transition-colors focus-visible:border-t-ink aria-invalid:border-red";

const inputClass =
  "mt-1 block h-12 w-full border-0 border-b-[1.5px] border-b-t-soft bg-transparent px-0 font-ui text-[17px] font-medium outline-none focus-visible:border-b-[2.5px] focus-visible:border-b-t-ink aria-invalid:border-b-[2.5px] aria-invalid:border-b-red";

const labelClass = "block font-ui text-[15px] leading-[1.4] font-medium";

function Problem({ id, text }: { id: string; text?: string }) {
  if (!text) return null;
  return (
    <p id={id} className="t-note mt-2 flex gap-2 text-fg">
      <CircleAlert aria-hidden="true" className="mt-px size-4 shrink-0" />
      <span>{text}</span>
    </p>
  );
}

/** The masterclass registration. Answers go to the Kit form, and a sign-up is reported to the Meta Pixel as a Lead. */
export function RegisterForm() {
  const id = useId();
  const [status, setStatus] = useState<Status>("idle");
  const [problems, setProblems] = useState<Problems>({});
  const [role, setRole] = useState("");
  const [readiness, setReadiness] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    const form = event.currentTarget;
    const data = new FormData(form);

    // Only bots fill this in.
    if (String(data.get("ps_extra") ?? "") !== "") return setStatus("done");

    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const phone = String(data.get("phone") ?? "").trim();
    const chosen = String(data.get("role") ?? "");
    const other = String(data.get("role_other") ?? "").trim();
    const designation = chosen === OTHER ? other : chosen;
    const goals = String(data.get("goals") ?? "").trim();
    const challenges = String(data.get("challenges") ?? "").trim();
    const scale = String(data.get("readiness") ?? "");

    const found: Problems = {};
    if (!name) found.name = registerForm.errors.name;
    if (!EMAIL.test(email)) found.email = registerForm.errors.email;
    if (phone.replace(/\D/g, "").length < 10) found.phone = registerForm.errors.phone;
    if (!designation) found.role = registerForm.errors.role;
    if (!goals) found.goals = registerForm.errors.goals;
    if (!challenges) found.challenges = registerForm.errors.challenges;
    if (!SCALE.includes(scale)) found.readiness = registerForm.errors.readiness;
    setProblems(found);
    if (Object.keys(found).length) {
      form.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
      return;
    }

    const body = new FormData();
    body.set("email_address", email);
    body.set("fields[first_name]", name);
    body.set(`fields[${KIT_FIELDS.phone}]`, phone);
    body.set(`fields[${KIT_FIELDS.designation}]`, designation);
    body.set(`fields[${KIT_FIELDS.goals}]`, goals);
    body.set(`fields[${KIT_FIELDS.challenges}]`, challenges);
    body.set(`fields[${KIT_FIELDS.readiness}]`, scale);

    setStatus("sending");
    try {
      // Kit sends no CORS headers, so its reply can't be read. Getting any reply means the details were sent.
      await fetch(ENDPOINT, { method: "POST", body, mode: "no-cors" });
      setStatus("done");
      window.fbq?.("track", "Lead");
    } catch {
      setStatus("error");
    }
  }

  if (status === "done") {
    return (
      <div role="status" className="mt-2">
        <p className="font-display text-[length:clamp(1.75rem,1.3rem+1.4vw,2.25rem)] leading-[1.15]">{registerForm.successTitle}</p>
        <p className="t-body mt-4 text-fg-soft">{registerForm.successCopy}</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="relative">
      <div className="flex flex-col gap-5">
        <label className={labelClass}>
          {registerForm.fields.name} <span aria-hidden="true">*</span>
          <input
            name="name"
            autoComplete="name"
            required
            aria-invalid={problems.name ? true : undefined}
            aria-describedby={problems.name ? `${id}-name` : undefined}
            className={inputClass}
          />
          <Problem id={`${id}-name`} text={problems.name} />
        </label>

        <label className={labelClass}>
          {registerForm.fields.email} <span aria-hidden="true">*</span>
          <input
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            required
            aria-invalid={problems.email ? true : undefined}
            aria-describedby={problems.email ? `${id}-email` : undefined}
            className={inputClass}
          />
          <Problem id={`${id}-email`} text={problems.email} />
        </label>

        <label className={labelClass}>
          {registerForm.fields.phone} <span aria-hidden="true">*</span>
          <input
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            required
            aria-invalid={problems.phone ? true : undefined}
            aria-describedby={problems.phone ? `${id}-phone` : undefined}
            className={inputClass}
          />
          <Problem id={`${id}-phone`} text={problems.phone} />
        </label>

        <fieldset aria-describedby={problems.role ? `${id}-role` : undefined}>
          <legend className={labelClass}>
            {registerForm.fields.role} <span aria-hidden="true">*</span>
          </legend>
          <div className="mt-2 flex flex-col">
            {registerForm.roles.map((option, index) => (
              <label key={option} className="flex min-h-11 cursor-pointer items-center gap-3 font-ui text-[16px]">
                <input
                  type="radio"
                  name="role"
                  value={option}
                  checked={role === option}
                  onChange={() => setRole(option)}
                  aria-invalid={index === 0 && problems.role ? true : undefined}
                  className="size-[18px] accent-[var(--red)]"
                />
                {option}
              </label>
            ))}
            <label className="flex min-h-11 cursor-pointer items-center gap-3 font-ui text-[16px]">
              <input
                type="radio"
                name="role"
                value={OTHER}
                checked={role === OTHER}
                onChange={() => setRole(OTHER)}
                className="size-[18px] accent-[var(--red)]"
              />
              {registerForm.otherLabel}
            </label>
            {role === OTHER ? (
              <input
                name="role_other"
                aria-label={registerForm.otherLabel}
                autoFocus
                className={`${inputClass} ml-[30px] w-[calc(100%-30px)]`}
              />
            ) : null}
          </div>
          <Problem id={`${id}-role`} text={problems.role} />
        </fieldset>

        <label className={labelClass}>
          {registerForm.fields.goals} <span aria-hidden="true">*</span>
          <textarea
            name="goals"
            rows={3}
            maxLength={2000}
            required
            aria-invalid={problems.goals ? true : undefined}
            aria-describedby={problems.goals ? `${id}-goals` : undefined}
            className={textareaClass}
          />
          <Problem id={`${id}-goals`} text={problems.goals} />
        </label>

        <label className={labelClass}>
          {registerForm.fields.challenges} <span aria-hidden="true">*</span>
          <textarea
            name="challenges"
            rows={3}
            maxLength={2000}
            required
            aria-invalid={problems.challenges ? true : undefined}
            aria-describedby={problems.challenges ? `${id}-challenges` : undefined}
            className={textareaClass}
          />
          <Problem id={`${id}-challenges`} text={problems.challenges} />
        </label>

        <fieldset aria-describedby={problems.readiness ? `${id}-readiness` : undefined}>
          <legend className={labelClass}>
            {registerForm.fields.readiness} <span aria-hidden="true">*</span>
          </legend>
          <div className="mt-3 grid grid-cols-5 gap-2 sm:grid-cols-10">
            {SCALE.map((value, index) => (
              <label key={value} className="relative cursor-pointer">
                <input
                  type="radio"
                  name="readiness"
                  value={value}
                  checked={readiness === value}
                  onChange={() => setReadiness(value)}
                  aria-invalid={index === 0 && problems.readiness ? true : undefined}
                  className="peer sr-only"
                />
                <span className="flex h-11 items-center justify-center rounded-[10px] border-[1.5px] border-t-soft/40 font-ui text-[16px] font-semibold transition-all duration-200 peer-checked:scale-105 peer-checked:border-red peer-checked:bg-red peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-t-ink hover:border-t-ink">
                  {value}
                </span>
              </label>
            ))}
          </div>
          <div className="t-note mt-2 flex justify-between text-fg-soft">
            <span>1 · {registerForm.readinessLow}</span>
            <span>10 · {registerForm.readinessHigh}</span>
          </div>
          <Problem id={`${id}-readiness`} text={problems.readiness} />
        </fieldset>
      </div>

      <div aria-hidden="true" className="absolute -left-[9999px] size-px overflow-hidden">
        <input type="text" name="ps_extra" tabIndex={-1} autoComplete="off" />
      </div>

      {status === "error" ? (
        <div role="alert" className="t-note mt-5 flex gap-2 text-fg">
          <CircleAlert aria-hidden="true" className="mt-px size-4 shrink-0" />
          <p>{registerForm.errors.unavailable}</p>
        </div>
      ) : null}

      <Button
        type="submit"
        variant="reserve"
        size="lg"
        aria-busy={status === "sending" || undefined}
        className="mt-7 w-full justify-between text-left whitespace-normal"
      >
        <span>{status === "sending" ? registerForm.pending : registerForm.submit}</span>
        <Arrow />
      </Button>
    </form>
  );
}
