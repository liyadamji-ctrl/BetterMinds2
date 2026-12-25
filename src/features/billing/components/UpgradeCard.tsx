import { MwCard, MwLink } from "@/components/meadow/ui";

export function UpgradeCard({ title, message }: { title: string; message: string }) {
  return (
    <MwCard className="flex flex-col items-start gap-3">
      <h2 className="font-serif-mw text-[24px] font-medium leading-8 text-ocean">{title}</h2>
      <p className="max-w-[60ch] text-[15px] leading-[22px] text-ink-muted">{message}</p>
      <MwLink href="/plan" variant="primary">
        See Prepped Pro
      </MwLink>
    </MwCard>
  );
}
