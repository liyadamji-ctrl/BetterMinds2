import Link from "next/link";
import { notFound } from "next/navigation";
import { MeadowScope } from "@/components/meadow/MeadowScope";
import { MwLink, PageTitle, Wordmark } from "@/components/meadow/ui";
import { PlanCards } from "@/features/billing/components/PlanCards";
import { RefundNote } from "@/features/billing/components/RefundNote";
import { billingEnabled } from "@/features/billing/lib/config";

export const metadata = { title: "Pricing | Prepped" };

export default function PricingPage() {
  if (!billingEnabled()) notFound();
  return (
    <MeadowScope>
      <header className="border-b border-line">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4 sm:px-6">
          <Wordmark />
          <MwLink href="/login" variant="ghost" size="sm">
            Log In
          </MwLink>
        </div>
      </header>
      <main className="mx-auto flex max-w-4xl flex-col gap-8 px-4 py-12 sm:px-6">
        <PageTitle title="Pricing" description="Start free. Upgrade when you want more practice." />
        <PlanCards
          freeAction={
            <MwLink href="/signup" variant="secondary">
              Create a free account
            </MwLink>
          }
          proAction={
            <MwLink href="/plan" variant="primary">
              Get Prepped Pro
            </MwLink>
          }
        />
        <RefundNote />
        <p className="text-sm text-ink-muted">
          Hiring? Posting a job on Prepped is free right now.{" "}
          <Link href="/signup" className="font-semibold text-brand hover:underline">
            Create an employer account
          </Link>
          .
        </p>
      </main>
    </MeadowScope>
  );
}
