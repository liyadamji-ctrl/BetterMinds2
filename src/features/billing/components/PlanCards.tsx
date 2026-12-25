import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { MwBadge, MwCard } from "@/components/meadow/ui";
import { FREE_LIMITS, PRO_NAME, PRO_PRICE_LABEL, type FreeLimit } from "../lib/config";

function limitLine(limit: FreeLimit, one: string, many: string): string | null {
  if (!limit) return `Unlimited ${many}`;
  if (limit.count === 0) return null;
  const noun = limit.count === 1 ? one : many;
  return limit.per === "month" ? `${limit.count} ${noun} a month` : `${limit.count} free ${noun}`;
}

const FREE_LINES = [
  "Resume builder",
  "Job, internship and program search",
  limitLine(FREE_LIMITS.resumeReviews, "resume review", "resume reviews"),
  limitLine(FREE_LIMITS.coverLetters, "cover letter", "cover letters"),
  limitLine(FREE_LIMITS.interviews, "practice interview", "practice interviews"),
].filter((line): line is string => line !== null);

const PRO_LINES = [
  "Everything in Free",
  "Unlimited resume reviews",
  "Unlimited practice interviews",
  ...(FREE_LIMITS.coverLetters ? ["Unlimited cover letters"] : []),
];

function Lines({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-col gap-2 text-[15px] leading-[22px] text-ink">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-2.5">
          <Check size={18} aria-hidden className="mt-0.5 flex-none text-teal" />
          {item}
        </li>
      ))}
    </ul>
  );
}

/** Free and Pro side by side, with whatever button fits the page below each. */
export function PlanCards({
  current,
  freeAction,
  proAction,
}: {
  current?: "free" | "pro";
  freeAction?: ReactNode;
  proAction?: ReactNode;
}) {
  const plans = [
    { id: "free", name: "Free", price: "$0", unit: "", lines: FREE_LINES, action: freeAction },
    { id: "pro", name: PRO_NAME, price: PRO_PRICE_LABEL, unit: "USD a month", lines: PRO_LINES, action: proAction },
  ];
  return (
    <div className="grid gap-4 sm:grid-cols-2 sm:gap-6">
      {plans.map((plan) => (
        <MwCard key={plan.id} className={`flex flex-col gap-5 ${plan.id === "pro" ? "ring-2 ring-brand" : ""}`}>
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[18px] font-semibold leading-6 text-ink">{plan.name}</h2>
              {current === plan.id && <MwBadge tone="brand">Your plan</MwBadge>}
            </div>
            <p className="mt-2 flex items-baseline gap-2">
              <span className="font-serif-mw text-[40px] font-medium leading-[46px] text-ocean">{plan.price}</span>
              <span className="text-sm text-ink-muted">{plan.unit}</span>
            </p>
          </div>
          <Lines items={plan.lines} />
          {plan.action && <div className="mt-auto pt-2">{plan.action}</div>}
        </MwCard>
      ))}
    </div>
  );
}
