/**
 * The facts the privacy, terms and refund pages need from the business.
 * Fill in all three to publish the pages. While any is empty the pages don't
 * exist and nothing links to them.
 */

/** Exactly as on the LLC's registration papers, e.g. "Example LLC". */
export const COMPANY_LEGAL_NAME: string = "";
/** The state the LLC is registered in, e.g. "Georgia". */
export const COMPANY_STATE: string = "";
/** The day the pages go live, e.g. "January 6, 2027". */
export const POLICIES_UPDATED: string = "";

export const POLICIES_READY = Boolean(COMPANY_LEGAL_NAME && COMPANY_STATE && POLICIES_UPDATED);

export const CONTACT_EMAIL = "hello.preppedai@gmail.com";

export const POLICY_LINKS = [
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/refunds", label: "Refunds" },
];
