import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { logger } from "@/lib/logger";
import { getSession } from "@/features/auth/lib/guard";
import type { InterviewQuestion, InterviewReport } from "@/features/interview/types";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  const { id } = await params;
  const interview = await db.interviewSession.findUnique({ where: { id } });
  if (!interview || interview.userId !== session.userId) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }
  return NextResponse.json({
    interview: {
      id: interview.id,
      jobTitle: interview.jobTitle,
      companyName: interview.companyName,
      questions: JSON.parse(interview.questionsJson) as InterviewQuestion[],
      report: interview.reportJson ? (JSON.parse(interview.reportJson) as InterviewReport) : null,
    },
  });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  try {
    const { id } = await params;
    // Scoped by userId: a no-op, not an error, for someone else's session.
    await db.interviewSession.deleteMany({ where: { id, userId: session.userId } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    logger.error("interview", "Delete session failed", { error: String(error) });
    return NextResponse.json({ error: "Couldn't delete that session." }, { status: 500 });
  }
}
