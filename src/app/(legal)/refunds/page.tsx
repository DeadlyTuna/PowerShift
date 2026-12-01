import type { Metadata } from "next";

import { LegalSection, LegalTitle } from "@/components/shared/Legal";
import { business } from "@/lib/legal";

export const metadata: Metadata = { title: "Refunds · The Power Shift" };

export default function RefundsPage() {
  return (
    <>
      <LegalTitle eyebrow="Refunds" title="Refund and cancellation policy" />
      <LegalSection title="Free masterclass">
        <p>The live masterclass is free, so there is nothing to refund. You can cancel your seat by writing to {business.email}.</p>
      </LegalSection>
    </>
  );
}
