import { NextResponse } from "next/server";
import { getSession } from "@/features/auth/lib/guard";
import { loadApplicants, loadPosting } from "@/features/jobs/lib/companyData";

/** This company's applicants for one posting, for the app. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  if (session.role !== "COMPANY") {
    return NextResponse.json({ error: "Only company accounts can manage jobs" }, { status: 403 });
  }

  const job = await loadPosting((await params).id, session.userId);
  if (!job) return NextResponse.json({ error: "Job not found" }, { status: 404 });
  return NextResponse.json({ title: job.title, applicants: await loadApplicants(job.id) });
}
