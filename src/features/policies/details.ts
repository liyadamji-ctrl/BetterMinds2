/**
 * The facts the privacy, terms and refund pages need from the business.
 * Fill in all three to publish the pages. While any is empty the pages don't
 * exist and nothing links to them.
 */

/**
 * Whoever really runs Prepped on the day the pages go live: a person's full
 * legal name, or an LLC exactly as on its registration papers. Update it (and
 * the date below) if Prepped moves from a person to a company.
 */
export const OPERATOR_NAME: string = "";
/** The state that person lives in, or the LLC is registered in, e.g. "Georgia". */
export const OPERATOR_STATE: string = "";
/** The day the pages go live, e.g. "January 6, 2027". */
export const POLICIES_UPDATED: string = "";

export const POLICIES_READY = Boolean(OPERATOR_NAME && OPERATOR_STATE && POLICIES_UPDATED);

export const CONTACT_EMAIL = "hello.preppedai@gmail.com";

export const POLICY_LINKS = [
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/refunds", label: "Refunds" },
];
