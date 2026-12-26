import Link from "next/link";
import { POLICIES_READY, POLICY_LINKS } from "@/features/policies/details";
import { BILLING_EMAIL, REFUND_LINE } from "../lib/config";

export function RefundNote() {
  return (
    <p className="max-w-[62ch] text-sm leading-[20px] text-ink-muted">
      {REFUND_LINE} For billing help or a refund, email{" "}
      <a href={`mailto:${BILLING_EMAIL}`} className="font-semibold text-brand hover:underline">
        {BILLING_EMAIL}
      </a>
      .
      {POLICIES_READY && (
        <>
          {" "}
          Read our{" "}
          {POLICY_LINKS.map(({ href, label }, i) => (
            <span key={href}>
              {i > 0 && (i === POLICY_LINKS.length - 1 ? " and " : ", ")}
              <Link href={href} className="font-semibold text-brand hover:underline">
                {label}
              </Link>
            </span>
          ))}{" "}
          pages.
        </>
      )}
    </p>
  );
}
