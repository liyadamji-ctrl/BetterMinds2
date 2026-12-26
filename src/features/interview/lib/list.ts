import "server-only";
import { db } from "@/lib/db";
import type { InterviewQuestion, InterviewRow } from "../types";

/** One person's practice interviews, newest first. */
export async function listInterviews(userId: string): Promise<InterviewRow[]> {
  const sessions = await db.interviewSession.findMany({ where: { userId }, orderBy: { createdAt: "desc" } });
  return sessions.map((s) => {
    const questions = JSON.parse(s.questionsJson) as InterviewQuestion[];
    return {
      id: s.id,
      jobTitle: s.jobTitle,
      companyName: s.companyName,
      status: s.status,
      overallScore: s.overallScore,
      answered: questions.filter((q) => q.analysis).length,
      total: questions.length,
      createdAt: s.createdAt.toISOString(),
    };
  });
}
