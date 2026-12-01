/**
 * Business details for the legal pages.
 * A phone or address left as null is left off the Contact page.
 */
export const business: {
  legalName: string;
  email: string;
  phone: string | null;
  address: string | null;
  updated: string;
} = {
  legalName: "The Power Shift (Manisha Agrawal)",
  email: "powershift988@gmail.com",
  phone: null,
  address: null,
  updated: "1 December 2026",
};

export const legalLinks = [
  { href: "/terms", label: "Terms" },
  { href: "/privacy", label: "Privacy" },
  { href: "/refunds", label: "Refunds" },
  { href: "/contact", label: "Contact" },
] as const;
