import { requireUser } from "@/features/auth/lib/guard";
import { db } from "@/lib/db";
import { ResumeAnalyzer } from "@/features/resume-analyzer/components/ResumeAnalyzer";
import { limitReached } from "@/features/billing/lib/plan";
import { UpgradeCard } from "@/features/billing/components/UpgradeCard";
import type { ResumeAnalysisSummary } from "@/features/resume-analyzer/lib/analysisSchema";

export default async function ResumeAnalyzerPage() {
  const session = await requireUser();

  const rows = await db.resumeAnalysis.findMany({
    where: { userId: session.userId },
    orderBy: { createdAt: "desc" },
    select: { id: true, fileName: true, jobTitle: true, matchScore: true, createdAt: true },
  });

  const limitMessage = await limitReached(session.userId, "resumeReviews");

  const initialHistory: ResumeAnalysisSummary[] = rows.map((row) => ({
    id: row.id,
    fileName: row.fileName,
    jobTitle: row.jobTitle,
    matchScore: row.matchScore,
    createdAt: row.createdAt.toISOString(),
  }));

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="font-serif-mw text-[32px] font-medium leading-[38px] tracking-[-0.01em] text-ocean sm:text-[40px] sm:leading-[46px]">Analyze Your Resume</h1>
        <p className="mt-1 text-slate-600">
          Upload a resume and tell us the job you&rsquo;re targeting — we&rsquo;ll score the match and give you
          feedback to improve.
        </p>
      </div>
      {limitMessage && <UpgradeCard title="You've used your free reviews" message={limitMessage} />}
      <ResumeAnalyzer initialHistory={initialHistory} />
    </div>
  );
}
