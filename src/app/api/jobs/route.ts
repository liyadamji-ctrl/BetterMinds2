import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/features/auth/lib/guard";
import { companyDisplayName } from "@/features/jobs/lib/company";

/** Open jobs, newest first. Same filters as the website's Jobs page. */
export async function GET(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  const params = new URL(request.url).searchParams;
  const type = params.get("type");
  const q = params.get("q")?.trim();

  const jobs = await db.job.findMany({
    where: {
      status: "OPEN",
      ...(type ? { employmentType: type } : {}),
      ...(q ? { title: { contains: q, mode: "insensitive" } } : {}),
    },
    orderBy: { createdAt: "desc" },
    include: { company: { select: { name: true, profileJson: true } } },
  });

  return NextResponse.json({
    jobs: jobs.map((job) => ({
      id: job.id,
      title: job.title,
      companyName: companyDisplayName(job.company),
      employmentType: job.employmentType,
      locationType: job.locationType,
      location: job.location,
      pay: job.pay,
    })),
  });
}
