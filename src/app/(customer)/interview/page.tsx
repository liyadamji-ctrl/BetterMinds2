import Link from "next/link";
import { requireUser } from "@/features/auth/lib/guard";
import { Button } from "@/components/ui/Button";
import { InterviewHistory } from "@/features/interview/components/InterviewHistory";
import { listInterviews } from "@/features/interview/lib/list";

export default async function InterviewPage() {
  const session = await requireUser();
  const rows = await listInterviews(session.userId);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif-mw text-[32px] font-medium leading-[38px] tracking-[-0.01em] text-ocean sm:text-[40px] sm:leading-[46px]">Interview Simulator</h1>
          <p className="mt-1 text-sm text-slate-600">
            Practice a realistic interview for your target job and get a score with specific feedback to improve.
          </p>
        </div>
        <Link href="/interview/new">
          <Button>New Interview</Button>
        </Link>
      </div>
      <InterviewHistory initialRows={rows} />
    </div>
  );
}
