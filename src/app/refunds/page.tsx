import { Email, PolicyPage, Section } from "@/features/policies/PolicyPage";

export const metadata = { title: "Refunds and canceling | Prepped" };

export default function RefundsPage() {
  return (
    <PolicyPage title="Refunds and canceling">
      <Section title="Canceling">
        <p>
          Cancel anytime under <strong>My plan &gt; Manage or cancel</strong>. You keep Pro until the month you paid for
          ends, and you won&rsquo;t be charged again.
        </p>
      </Section>
      <Section title="Refunds">
        <p>
          Email <Email /> within 7 days of your first payment and we&rsquo;ll refund it in full. After that, we
          don&rsquo;t refund months that have already started, unless the law requires it or we charged you by mistake.
        </p>
        <p>
          If you&rsquo;re a parent and your child under 18 bought Pro without your okay, email us and we&rsquo;ll refund
          it.
        </p>
        <p>Refunds go back to the card you paid with.</p>
      </Section>
    </PolicyPage>
  );
}
