import "server-only";
import { db } from "@/lib/db";
import { FREE_LIMITS, billingEnabled, type FreeLimit, type LimitedFeature } from "./config";
import { isPaidStatus, stripeIsLive } from "./stripe";

/**
 * Uses are counted from the usage log rather than from saved reviews, so
 * deleting an old review doesn't hand back a free one.
 */
const COUNTED: Record<LimitedFeature, { feature: string; action: string; noun: [string, string] }> = {
  resumeReviews: { feature: "resume-analyzer", action: "analysis_created", noun: ["resume review", "resume reviews"] },
  interviews: { feature: "interview-simulator", action: "session_started", noun: ["practice interview", "practice interviews"] },
  coverLetters: { feature: "cover-letters", action: "cover_letter_created", noun: ["cover letter", "cover letters"] },
};

export type Plan = {
  isPro: boolean;
  /** "paid" through Stripe, "gift" for free Pro time. */
  source: "paid" | "gift" | null;
  renewsAt: Date | null;
  endsAt: Date | null;
  paymentFailed: boolean;
  hasStripeCustomer: boolean;
};

/** The one place that decides whether someone has Pro. */
export async function getPlan(userId: string): Promise<Plan> {
  const m = await db.membership.findUnique({ where: { userId } });
  const sameMode = m?.livemode === stripeIsLive();
  const paid = Boolean(m && sameMode && isPaidStatus(m.subscriptionStatus));
  const gift = Boolean(m?.freeProUntil && m.freeProUntil > new Date());

  return {
    isPro: paid || gift,
    source: paid ? "paid" : gift ? "gift" : null,
    renewsAt: paid && !m?.cancelsAt ? (m?.currentPeriodEnd ?? null) : null,
    endsAt: paid ? (m?.cancelsAt ?? null) : gift ? (m?.freeProUntil ?? null) : null,
    paymentFailed: paid && m?.subscriptionStatus === "past_due",
    hasStripeCustomer: Boolean(m?.stripeCustomerId && sameMode),
  };
}

export function startOfMonth(now = new Date()): Date {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
}

export async function countUses(userId: string, key: LimitedFeature, limit: NonNullable<FreeLimit>): Promise<number> {
  const { feature, action } = COUNTED[key];
  return db.featureEvent.count({
    where: {
      userId,
      feature,
      action,
      ...(limit.per === "month" ? { createdAt: { gte: startOfMonth() } } : {}),
    },
  });
}

/** Null when the person may go ahead; otherwise the message to show them. */
export async function limitReached(userId: string, key: LimitedFeature): Promise<string | null> {
  if (!billingEnabled()) return null;
  const limit = FREE_LIMITS[key];
  if (!limit) return null;
  if ((await getPlan(userId)).isPro) return null;

  const [one, many] = COUNTED[key].noun;
  if (limit.count === 0) return `Upgrade to Prepped Pro to use ${many}.`;
  if ((await countUses(userId, key, limit)) < limit.count) return null;

  const used = `You've used your ${limit.count} free ${limit.count === 1 ? one : many}`;
  return limit.per === "month"
    ? `${used} for this month. You get more on the 1st, or upgrade to Prepped Pro for unlimited ${many}.`
    : `${used}. Upgrade to Prepped Pro for unlimited ${many}.`;
}
