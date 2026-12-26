import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/features/auth/lib/guard";
import { companyDisplayName } from "@/features/jobs/lib/company";

/** One job, plus the signed-in person's own application status for it. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  const { id } = await params;
  const [job, application] = await Promise.all([
    db.job.findUnique({
      where: { id },
      include: { company: { select: { name: true, profileJson: true } } },
    }),
    db.application.findUnique({ where: { jobId_userId: { jobId: id, userId: session.userId } } }),
  ]);
  if (!job) return NextResponse.json({ error: "Job not found" }, { status: 404 });

  return NextResponse.json({
    job: {
      id: job.id,
      title: job.title,
      companyName: companyDisplayName(job.company),
      description: job.description,
      requirements: job.requirements,
      employmentType: job.employmentType,
      locationType: job.locationType,
      location: job.location,
      hoursPerWeek: job.hoursPerWeek,
      weeksPerYear: job.weeksPerYear,
      pay: job.pay,
      status: job.status,
    },
    applicationStatus: application?.status ?? null,
  });
}
