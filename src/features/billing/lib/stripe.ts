import "server-only";
import Stripe from "stripe";
import type { Membership } from "@prisma/client";
import { db } from "@/lib/db";
import { PRO_NAME, PRO_PRICE_CENTS } from "./config";

/** Lets us find our own price in Stripe without copying an ID around. */
const PRICE_LOOKUP_KEY = "prepped_pro_monthly";

export function stripeIsLive(): boolean {
  return /^(sk|rk)_live_/.test(process.env.STRIPE_SECRET_KEY ?? "");
}

export function getStripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("STRIPE_SECRET_KEY is not set. See src/features/billing/README.md.");
  return new Stripe(key);
}

/** Finds the Pro price, creating it (or replacing it after a price change). */
export async function getProPriceId(stripe: Stripe): Promise<string> {
  const { data } = await stripe.prices.list({ lookup_keys: [PRICE_LOOKUP_KEY], active: true, limit: 1 });
  const current = data[0];
  if (current?.unit_amount === PRO_PRICE_CENTS) return current.id;

  const product = current
    ? { product: typeof current.product === "string" ? current.product : current.product.id }
    : { product_data: { name: PRO_NAME } };
  const created = await stripe.prices.create({
    ...product,
    currency: "usd",
    unit_amount: PRO_PRICE_CENTS,
    recurring: { interval: "month" },
    lookup_key: PRICE_LOOKUP_KEY,
    // People already subscribed keep the price they signed up at.
    transfer_lookup_key: true,
  });
  return created.id;
}

/** The Stripe page where people cancel, change card and see receipts. */
export async function getPortalConfigurationId(stripe: Stripe): Promise<string> {
  const { data } = await stripe.billingPortal.configurations.list({ active: true, limit: 100 });
  const ours = data.find((c) => c.metadata?.app === "prepped");
  if (ours) return ours.id;

  const created = await stripe.billingPortal.configurations.create({
    metadata: { app: "prepped" },
    features: {
      invoice_history: { enabled: true },
      payment_method_update: { enabled: true },
      // Canceling stops the next payment; the month already paid for is kept.
      subscription_cancel: { enabled: true, mode: "at_period_end" },
    },
  });
  return created.id;
}

/** The person's Stripe customer, created the first time they check out. */
export async function getOrCreateCustomer(
  stripe: Stripe,
  user: { userId: string; email: string },
  membership: Membership | null
): Promise<string> {
  const livemode = stripeIsLive();
  // A customer made with test keys doesn't exist for live keys, and vice versa.
  if (membership?.stripeCustomerId && membership.livemode === livemode) return membership.stripeCustomerId;

  const customer = await stripe.customers.create(
    { email: user.email, metadata: { userId: user.userId } },
    // Two quick clicks give the same customer instead of two.
    { idempotencyKey: `customer-${user.userId}` }
  );
  const fresh = {
    stripeCustomerId: customer.id,
    livemode,
    stripeSubscriptionId: null,
    subscriptionStatus: null,
    currentPeriodEnd: null,
    cancelsAt: null,
  };
  await db.membership.upsert({
    where: { userId: user.userId },
    create: { userId: user.userId, ...fresh },
    update: fresh,
  });
  return customer.id;
}

/**
 * Removes someone's Stripe customer, which ends any subscription right away.
 * Stripe keeps its own record of past payments. Does nothing for people who
 * never started a checkout, or when Stripe isn't set up.
 */
export async function deleteCustomer(userId: string): Promise<void> {
  if (!process.env.STRIPE_SECRET_KEY) return;
  const membership = await db.membership.findUnique({ where: { userId } });
  // A customer made with test keys doesn't exist for live keys, and vice versa.
  if (!membership?.stripeCustomerId || membership.livemode !== stripeIsLive()) return;
  try {
    await getStripe().customers.del(membership.stripeCustomerId);
  } catch (error) {
    if (!(error instanceof Stripe.errors.StripeError && error.code === "resource_missing")) throw error;
  }
}

const toDate = (seconds: number | null | undefined) => (seconds ? new Date(seconds * 1000) : null);

/**
 * Copies a customer's subscription from Stripe into our database. Always asks
 * Stripe for the current state instead of trusting an event's contents, so
 * late, repeated or out-of-order events can't leave us with the wrong plan.
 * Returns false when the customer isn't one of ours.
 */
export async function syncCustomer(stripe: Stripe, customerId: string): Promise<boolean> {
  const membership = await db.membership.findUnique({ where: { stripeCustomerId: customerId } });
  if (!membership) return false;

  const { data } = await stripe.subscriptions.list({ customer: customerId, status: "all", limit: 100 });
  // Prefer one that gives access; otherwise the newest (Stripe lists newest first).
  const sub = data.find((s) => isPaidStatus(s.status)) ?? data[0];
  const periodEnd = sub ? Math.max(0, ...sub.items.data.map((i) => i.current_period_end)) : 0;

  await db.membership.update({
    where: { userId: membership.userId },
    data: {
      stripeSubscriptionId: sub?.id ?? null,
      subscriptionStatus: sub?.status ?? null,
      currentPeriodEnd: toDate(periodEnd),
      cancelsAt: toDate(sub?.cancel_at ?? (sub?.cancel_at_period_end ? periodEnd : null)),
    },
  });
  return true;
}

/** past_due keeps Pro while Stripe retries a failed card. */
export function isPaidStatus(status: string | null): boolean {
  return status === "active" || status === "trialing" || status === "past_due";
}
