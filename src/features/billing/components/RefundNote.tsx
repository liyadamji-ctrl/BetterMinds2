import { BILLING_EMAIL, REFUND_LINE } from "../lib/config";

export function RefundNote() {
  return (
    <p className="max-w-[62ch] text-sm leading-[20px] text-ink-muted">
      {REFUND_LINE} For billing help or a refund, email{" "}
      <a href={`mailto:${BILLING_EMAIL}`} className="font-semibold text-brand hover:underline">
        {BILLING_EMAIL}
      </a>
      .
    </p>
  );
}
