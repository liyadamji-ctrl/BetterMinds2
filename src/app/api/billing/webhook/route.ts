import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { logger } from "@/lib/logger";
import { getStripe, syncCustomer } from "@/features/billing/lib/stripe";

/**
 * Stripe calls this whenever a subscription starts, renews, fails or ends.
 * The signature check is what stops anyone else from pretending to be Stripe.
 * An error status makes Stripe try again later.
 */
export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = request.headers.get("stripe-signature");
  if (!secret) {
    logger.error("billing", "STRIPE_WEBHOOK_SECRET is not set");
    return NextResponse.json({ error: "Not configured" }, { status: 500 });
  }
  if (!signature) return NextResponse.json({ error: "Missing signature" }, { status: 400 });

  const stripe = getStripe();
  let event: Stripe.Event;
  try {
    event = await stripe.webhooks.constructEventAsync(await request.text(), signature, secret);
  } catch {
    return NextResponse.json({ error: "Bad signature" }, { status: 400 });
  }

  if (event.type.startsWith("customer.subscription.")) {
    const { customer } = event.data.object as Stripe.Subscription;
    const customerId = typeof customer === "string" ? customer : customer.id;
    try {
      const known = await syncCustomer(stripe, customerId);
      logger.info("billing", known ? "Membership synced" : "Unknown customer", { customerId, type: event.type });
    } catch (error) {
      logger.error("billing", "Membership sync failed", { customerId, error: String(error) });
      return NextResponse.json({ error: "Sync failed" }, { status: 500 });
    }
  }
  return NextResponse.json({ received: true });
}
