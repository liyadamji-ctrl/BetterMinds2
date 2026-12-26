import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { logger } from "@/lib/logger";
import { getSession } from "@/features/auth/lib/guard";
import { deleteCustomer } from "@/features/billing/lib/stripe";

/**
 * Permanently deletes the signed-in person's account.
 *
 * Removing the auth.users row cascades to profiles and from there to resumes,
 * analyses, cover letters, applications, interviews, posted jobs, consent and
 * session recordings (see supabase/sql). Usage events stay, without the user.
 */
export async function DELETE() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  if (session.role === "ADMIN") {
    return NextResponse.json({ error: "Admin accounts can't be deleted here." }, { status: 403 });
  }

  try {
    // First, and if it fails nothing is deleted: nobody should keep being
    // charged for an account they can no longer open.
    await deleteCustomer(session.userId);
    await db.$executeRaw`delete from auth.users where id = ${session.userId}::uuid`;
    logger.info("account", "Account deleted", { userId: session.userId });
    return NextResponse.json({ ok: true });
  } catch (error) {
    logger.error("account", "Account deletion failed", { userId: session.userId, error: String(error) });
    return NextResponse.json({ error: "Couldn't delete your account. Please try again." }, { status: 500 });
  }
}
