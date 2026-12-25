import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { logger } from "@/lib/logger";
import { requireCustomer } from "@/features/auth/lib/guard";
import { MwCard, PageTitle } from "@/components/meadow/ui";
import { BillingButton } from "@/features/billing/components/BillingButton";
import { PlanCards } from "@/features/billing/components/PlanCards";
import { RefundNote } from "@/features/billing/components/RefundNote";
import { FREE_LIMITS, PRO_PRICE_LABEL, billingEnabled } from "@/features/billing/lib/config";
import { countUses, getPlan, type Plan } from "@/features/billing/lib/plan";
import { getStripe, syncCustomer } from "@/features/billing/lib/stripe";

const day = (date: Date) => date.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

function statusLine(plan: Plan): string | null {
  if (plan.paymentFailed) return "Your last payment didn't go through. Update your card to keep Pro.";
  if (plan.source === "gift" && plan.endsAt) return `You have Pro for free until ${day(plan.endsAt)}. No card needed.`;
  if (plan.endsAt) return `Your plan is canceled. You keep Pro until ${day(plan.endsAt)}.`;
  if (plan.renewsAt) return `Your plan renews on ${day(plan.renewsAt)} for ${PRO_PRICE_LABEL}.`;
  return null;
}

export default async function PlanPage({ searchParams }: { searchParams: Promise<{ session_id?: string }> }) {
  if (!billingEnabled()) notFound();
  const session = await requireCustomer();
  const justPaid = Boolean((await searchParams).session_id);

  // Coming back from checkout can beat Stripe's own message to us, so check
  // right away. Only ever looks at the signed-in person's own customer.
  if (justPaid) {
    const membership = await db.membership.findUnique({ where: { userId: session.userId } });
    if (membership?.stripeCustomerId) {
      try {
        await syncCustomer(getStripe(), membership.stripeCustomerId);
      } catch (error) {
        logger.error("billing", "Sync after checkout failed", { userId: session.userId, error: String(error) });
      }
    }
  }

  const plan = await getPlan(session.userId);
  const reviews = FREE_LIMITS.resumeReviews;
  const reviewsUsed = !plan.isPro && reviews ? await countUses(session.userId, "resumeReviews", reviews) : null;
  const status = statusLine(plan);

  return (
    <div className="flex flex-col gap-8">
      <PageTitle title="My plan" description={status ?? undefined} />

      {justPaid && (
        <MwCard>
          <p role="status" className="text-[15px] text-ink">
            {plan.source === "paid"
              ? "You're on Prepped Pro. Good luck with your applications!"
              : "Your payment is still going through. Refresh this page in a minute."}
          </p>
        </MwCard>
      )}

      {reviewsUsed !== null && reviews && (
        <p className="text-[15px] text-ink-muted">
          You&rsquo;ve used {Math.min(reviewsUsed, reviews.count)} of {reviews.count} free resume reviews
          {reviews.per === "month" ? " this month" : ""}.
        </p>
      )}

      <PlanCards
        current={plan.isPro ? "pro" : "free"}
        proAction={
          plan.source === "paid" ? (
            <BillingButton action="portal">Manage or cancel</BillingButton>
          ) : (
            !plan.isPro && <BillingButton action="checkout">Upgrade to Pro</BillingButton>
          )
        }
      />

      <RefundNote />

      {plan.source !== "paid" && plan.hasStripeCustomer && (
        <BillingButton action="portal">See past receipts</BillingButton>
      )}
    </div>
  );
}
