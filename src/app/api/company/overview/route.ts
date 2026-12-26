import { NextResponse } from "next/server";
import { getSession } from "@/features/auth/lib/guard";
import { loadOverview } from "@/features/jobs/lib/companyData";

/** This company's name and totals, for the app. */
export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  if (session.role !== "COMPANY") {
    return NextResponse.json({ error: "Only company accounts can manage jobs" }, { status: 403 });
  }
  return NextResponse.json(await loadOverview(session.userId));
}
