import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/lib/db";
import { logger } from "@/lib/logger";
import { getSession } from "@/features/auth/lib/guard";
import { billingEnabled } from "@/features/billing/lib/config";
import { getPortalConfigurationId, getStripe, stripeIsLive } from "@/features/billing/lib/stripe";

/** Opens Stripe's page for canceling, changing card and receipts. */
export async function POST(request: NextRequest) {
  if (!billingEnabled()) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  try {
    const membership = await db.membership.findUnique({ where: { userId: session.userId } });
    if (!membership?.stripeCustomerId || membership.livemode !== stripeIsLive()) {
      return NextResponse.json({ error: "There's no payment to manage yet" }, { status: 400 });
    }
    const stripe = getStripe();
    const portal = await stripe.billingPortal.sessions.create({
      customer: membership.stripeCustomerId,
      configuration: await getPortalConfigurationId(stripe),
      return_url: `${request.nextUrl.origin}/plan`,
    });
    return NextResponse.json({ url: portal.url });
  } catch (error) {
    logger.error("billing", "Portal failed to open", { userId: session.userId, error: String(error) });
    return NextResponse.json({ error: "Couldn't open that right now. Please try again." }, { status: 500 });
  }
}
