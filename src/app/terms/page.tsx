import Link from "next/link";
import { Bullets, Email, PolicyPage, Section } from "@/features/policies/PolicyPage";
import { COMPANY_LEGAL_NAME, COMPANY_STATE } from "@/features/policies/details";
import { PRO_PRICE_LABEL } from "@/features/billing/lib/config";

export const metadata = { title: "Terms | Prepped" };

export default function TermsPage() {
  return (
    <PolicyPage title="Terms">
      <Section>
        <p>
          These terms are an agreement between you and {COMPANY_LEGAL_NAME}, which runs Prepped. By using Prepped, you
          agree to them.
        </p>
      </Section>
      <Section title="Your account">
        <p>
          You must be at least 13. Give us accurate information, keep your password to yourself, and don&rsquo;t use
          someone else&rsquo;s account.
        </p>
      </Section>
      <Section title="What you make is yours">
        <p>
          Your resumes, cover letters and answers belong to you. You let us store and process them so Prepped can work,
          including sending them to the AI service described on the{" "}
          <Link href="/privacy" className="font-semibold text-brand hover:underline">
            privacy page
          </Link>
          .
        </p>
      </Section>
      <Section title="AI feedback">
        <p>
          Scores, suggestions and drafts come from AI and can be wrong. Check everything before you send it, and make
          sure your resume is true. Prepped doesn&rsquo;t promise you an interview or a job.
        </p>
      </Section>
      <Section title="Jobs and employers">
        <p>
          Employers write their own posts and make their own hiring decisions. We don&rsquo;t check every post, so look
          into a company before you share sensitive details. Employers must post real openings, follow hiring laws, and
          use applicants&rsquo; information only for hiring.
        </p>
      </Section>
      <Section title="Please don't">
        <Bullets
          items={[
            "Break the law, or pretend to be someone else",
            "Upload other people's information without permission",
            "Try to break into, copy or overload Prepped",
            "Get around the free plan's limits, for example by making several accounts",
          ]}
        />
        <p>We can suspend or close accounts that do these things.</p>
      </Section>
      <Section title="Prepped Pro">
        <p>
          Pro costs {PRO_PRICE_LABEL} USD a month and renews every month until you cancel. We&rsquo;ll email you before
          changing the price of a plan you already have. The{" "}
          <Link href="/refunds" className="font-semibold text-brand hover:underline">
            refund page
          </Link>{" "}
          explains canceling and refunds.
        </p>
      </Section>
      <Section title="If something goes wrong">
        <p>
          We provide Prepped as it is and can&rsquo;t promise it will always work or be free of mistakes. As far as the
          law allows, we aren&rsquo;t responsible for indirect losses such as a missed job, and the most we would owe
          you is what you paid us in the last 12 months.
        </p>
      </Section>
      <Section title="Changes and law">
        <p>
          We may update these terms and will tell you about big changes before they start. The laws of {COMPANY_STATE}{" "}
          apply.
        </p>
        <p>
          Questions? Email <Email />.
        </p>
      </Section>
    </PolicyPage>
  );
}
