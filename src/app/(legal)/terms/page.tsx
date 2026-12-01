import type { Metadata } from "next";

import { LegalSection, LegalTitle } from "@/components/shared/Legal";
import { business } from "@/lib/legal";

export const metadata: Metadata = { title: "Terms · The Power Shift" };

export default function TermsPage() {
  return (
    <>
      <LegalTitle eyebrow="Terms" title="Terms of use" />
      <p className="t-body text-fg-soft">
        These terms cover this website and the masterclass offered by {business.legalName}. By using the site or reserving a seat, you
        agree to them.
      </p>
      <LegalSection title="The masterclass">
        <p>Seats are reserved through a Google Form, where Google&apos;s own terms also apply.</p>
        <p>Coaching content is educational. It is not medical, psychological, legal or financial advice.</p>
      </LegalSection>
      <LegalSection title="Changes and contact">
        <p>
          We may update these terms, and the date at the foot of the page shows the latest version. Questions: {business.email}.
        </p>
      </LegalSection>
    </>
  );
}
