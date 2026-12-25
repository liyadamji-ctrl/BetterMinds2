import type { Metadata } from "next";
import { AuthFrame } from "@/components/meadow/AuthFrame";
import { MwLink } from "@/components/meadow/ui";
import { DeleteAccountForm } from "@/features/account/DeleteAccountForm";
import { getSession } from "@/features/auth/lib/guard";
import { BILLING_EMAIL } from "@/features/billing/lib/config";

export const metadata: Metadata = { title: "Delete your Prepped account" };

/** Google Play requires a public page where people can delete their account without the app. */
export default async function DeleteAccountPage() {
  const session = await getSession();
  return (
    <AuthFrame>
      <div className="flex flex-col gap-6 text-sm text-ink-muted">
        <div>
          <h1 className="font-serif-mw text-[32px] font-medium leading-[38px] tracking-[-0.01em] text-ocean">
            Delete Your Prepped Account
          </h1>
          <p className="mt-2 text-[15px]">This works for the website and the app, and can&rsquo;t be undone.</p>
        </div>

        {session ? (
          <DeleteAccountForm email={session.email} />
        ) : (
          <div className="flex flex-col gap-3">
            <p>Log in first, so nobody else can delete your account. You&rsquo;ll come back here.</p>
            <MwLink href="/login?next=/delete-account" variant="primary">
              Log in to delete my account
            </MwLink>
            <p>If you log in with Google, open this page again afterwards.</p>
          </div>
        )}

        <div className="flex flex-col gap-2 border-t border-line pt-6">
          <h2 className="text-base font-semibold text-ink">What gets deleted</h2>
          <p>
            Your login, profile, resumes, analyses, cover letters, interviews, applications, saved searches and any
            recordings of your visits. For employers, your job postings and every application to them.
          </p>
          <p>If you pay for Prepped Pro, it ends right away. You don&rsquo;t need to cancel it first.</p>
          <h2 className="mt-2 text-base font-semibold text-ink">What we keep</h2>
          <p>
            Counts of which features were used, no longer linked to you. If you paid for Pro, our payment provider,
            Stripe, keeps its record of past payments.
          </p>
        </div>

        <p>
          Can&rsquo;t log in? Email{" "}
          <a href={`mailto:${BILLING_EMAIL}`} className="font-semibold text-brand hover:underline">
            {BILLING_EMAIL}
          </a>{" "}
          from the address on your account and ask us to delete it.
        </p>
      </div>
    </AuthFrame>
  );
}
