import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/features/auth/lib/guard";
import { companyDisplayName } from "@/features/jobs/lib/company";

/** The signed-in person's own applications, newest first. */
export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  const applications = await db.application.findMany({
    where: { userId: session.userId },
    orderBy: { createdAt: "desc" },
    include: { job: { include: { company: { select: { name: true, profileJson: true } } } } },
  });

  return NextResponse.json({
    applications: applications.map((a) => ({
      id: a.id,
      status: a.status,
      createdAt: a.createdAt.toISOString(),
      jobId: a.jobId,
      jobTitle: a.job.title,
      companyName: companyDisplayName(a.job.company),
    })),
  });
}
