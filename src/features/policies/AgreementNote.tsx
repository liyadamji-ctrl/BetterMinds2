import Link from "next/link";
import { POLICIES_READY } from "./details";

const link = "font-semibold text-brand hover:underline";

/** Shown wherever an account can be created. */
export function AgreementNote() {
  if (!POLICIES_READY) return null;
  return (
    <p className="text-xs leading-[18px] text-ink-muted">
      By creating an account, you confirm that you&rsquo;re 13 or older and agree to our{" "}
      <Link href="/terms" className={link}>
        Terms
      </Link>{" "}
      and{" "}
      <Link href="/privacy" className={link}>
        Privacy Policy
      </Link>
      .
    </p>
  );
}
