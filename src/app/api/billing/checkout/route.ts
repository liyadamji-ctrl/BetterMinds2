import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/lib/db";
import { logger } from "@/lib/logger";
import { getSession } from "@/features/auth/lib/guard";
import { billingEnabled } from "@/features/billing/lib/config";
import { getPlan } from "@/features/billing/lib/plan";
import { getOrCreateCustomer, getProPriceId, getStripe, syncCustomer } from "@/features/billing/lib/stripe";

/** Starts a Stripe Checkout for Prepped Pro and returns its address. */
export async function POST(request: NextRequest) {
  if (!billingEnabled()) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  if (session.role !== "CUSTOMER") {
    return NextResponse.json({ error: "Prepped Pro is for student accounts" }, { status: 403 });
  }

  try {
    const stripe = getStripe();
    const membership = await db.membership.findUnique({ where: { userId: session.userId } });
    const customer = await getOrCreateCustomer(stripe, session, membership);

    // Ask Stripe, not just our database, so nobody ends up paying twice.
    await syncCustomer(stripe, customer);
    if ((await getPlan(session.userId)).source === "paid") {
      return NextResponse.json({ error: "You already have Prepped Pro" }, { status: 409 });
    }

    const origin = request.nextUrl.origin;
    const checkout = await stripe.checkout.sessions.create({
      mode: "subscription",
      customer,
      line_items: [{ price: await getProPriceId(stripe), quantity: 1 }],
      success_url: `${origin}/plan?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/plan`,
    });
    return NextResponse.json({ url: checkout.url });
  } catch (error) {
    logger.error("billing", "Checkout failed to start", { userId: session.userId, error: String(error) });
    return NextResponse.json({ error: "Couldn't open checkout. You haven't been charged." }, { status: 500 });
  }
}
