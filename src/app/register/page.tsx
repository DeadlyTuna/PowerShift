import { ArrowLeft, Lock } from "lucide-react";
import type { Metadata } from "next";
import { Caveat } from "next/font/google";
import Link from "next/link";
import { Clarity } from "@/components/analytics/Clarity";
import { MetaPixel } from "@/components/analytics/MetaPixel";
import { CursorGlow } from "@/components/registration/CursorGlow";
import { RegisterForm } from "@/components/registration/RegisterForm";
import { RegisterCard, Step } from "@/components/registration/RegisterIntro";
import { TestimonialDrift } from "@/components/registration/TestimonialDrift";
import { Logo } from "@/components/shared/Brand";
import { brand, registerForm } from "@/lib/content";

// A handwritten Google font for Manisha's sign-off; the rest uses the site's own Google fonts.
const script = Caveat({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-script", display: "swap" });

export const metadata: Metadata = {
  title: `Register · ${brand.name}`,
  description: registerForm.intro,
};

export default function RegisterPage() {
  return (
    <div data-stock="paper" className={`${script.variable} relative min-h-svh overflow-hidden bg-[linear-gradient(160deg,#fbf8f1_0%,#efe3c4_55%,#f6efe0_100%)]`}>
      <TestimonialDrift />
      <CursorGlow />

      <header className="relative z-20 flex items-center justify-between px-4 py-4 sm:px-8">
        <Link href="/" className="brand group">
          <Logo size={36} eager />
          <span className="brand-name hidden text-[19px] sm:block">{brand.name}</span>
          <span className="t-note ml-2 inline-flex items-center gap-1 text-fg-soft transition-transform group-hover:-translate-x-0.5 sm:hidden">
            <ArrowLeft aria-hidden="true" className="size-4" />
          </span>
        </Link>
        <Link
          href="/admin"
          aria-label="Admin sign-in"
          title="Admin"
          className="flex size-11 items-center justify-center rounded-full border border-[rgb(21_21_26/.12)] bg-white/70 backdrop-blur transition-all hover:scale-105 hover:bg-white"
        >
          <Lock aria-hidden="true" className="size-[18px]" />
        </Link>
      </header>

      <main id="top" className="relative z-10 px-3 pt-4 pb-16 sm:px-6 sm:pt-8">
        <RegisterCard>
          <Step index={0}>
            <p className="t-eyebrow">{registerForm.kicker}</p>
            <h1 className="mt-2 font-display text-[length:clamp(2.25rem,1.6rem+2.4vw,3.5rem)] leading-[1.05] tracking-[-0.01em]">
              {registerForm.title}
            </h1>
          </Step>
          <Step index={1} className="t-body mt-5 text-fg-soft">
            <p>{registerForm.greeting}</p>
            <p className="mt-2">{registerForm.intro}</p>
            <p className="mt-4 font-[family-name:var(--font-script)] text-[26px] leading-[1.15] font-semibold text-t-ink">
              {registerForm.signoff[0]} {registerForm.signoff[1]}
            </p>
            <p className="t-note">
              {registerForm.signoff[2]} · {registerForm.signoff[3]}
            </p>
          </Step>
          <Step index={2} className="mt-8">
            <RegisterForm />
          </Step>
          <Step index={3} className="mt-6 text-center">
            <Link href="/" className="t-note inline-flex items-center gap-1.5 text-fg-soft underline-offset-4 hover:underline">
              <ArrowLeft aria-hidden="true" className="size-4" />
              {registerForm.back}
            </Link>
          </Step>
        </RegisterCard>
      </main>

      <MetaPixel checkout />
      <Clarity />
    </div>
  );
}
