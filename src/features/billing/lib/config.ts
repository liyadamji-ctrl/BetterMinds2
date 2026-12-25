/**
 * Everything about Prepped Pro that is a business choice lives in this file:
 * the price, and what the free plan includes.
 */

/** Payments, limits and the pricing page are all off unless this is "true". */
export function billingEnabled(): boolean {
  return process.env.PAYMENTS_ENABLED === "true";
}

export const PRO_NAME = "Prepped Pro";
export const PRO_PRICE_CENTS = 599;
export const PRO_PRICE_LABEL = "$5.99";

export type LimitedFeature = "resumeReviews" | "interviews" | "coverLetters";

/**
 * How many times a free account can use each feature.
 * "month" starts over on the 1st (UTC); "ever" never does.
 * null means no limit.
 */
export type FreeLimit = { count: number; per: "month" | "ever" } | null;

export const FREE_LIMITS: Record<LimitedFeature, FreeLimit> = {
  resumeReviews: { count: 3, per: "month" },
  // To give everyone one free practice interview, change count to 1.
  interviews: { count: 0, per: "ever" },
  // Not limited until that's decided. To limit: { count: 3, per: "month" }.
  coverLetters: null,
};
