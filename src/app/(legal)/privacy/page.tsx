import type { Metadata } from "next";

import { LegalSection, LegalTitle } from "@/components/shared/Legal";
import { business } from "@/lib/legal";

export const metadata: Metadata = { title: "Privacy · The Power Shift" };

export default function PrivacyPage() {
  return (
    <>
      <LegalTitle eyebrow="Privacy" title="How we use your details" />
      <LegalSection title="Masterclass sign-up">
        <p>
          The Reserve buttons take you to a Google Form, and Google handles what you enter under its own privacy policy. We use it to
          run the masterclass and send you joining instructions. We don&apos;t sell your details.
        </p>
      </LegalSection>
      <LegalSection title="Advertising measurement">
        <p>
          Our home page uses the Meta Pixel, which sets cookies and tells Meta that you visited and whether you clicked to reserve a
          seat, so we can measure our ads. We don&apos;t send Meta your name or email through it. You can block it with your
          browser&apos;s tracking protection and still register.
        </p>
      </LegalSection>
      <LegalSection title="Who else is involved">
        <p>The site is hosted on Vercel. Videos play from YouTube or Vimeo.</p>
      </LegalSection>
      <LegalSection title="Your choices">
        <p>To get a copy of your data or have it deleted, write to {business.email} and we&apos;ll reply within 30 days.</p>
      </LegalSection>
    </>
  );
}
