import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/**
 * What the iPhone app needs to sign people in and link to the feedback form. All
 * of it is public by design (the website already ships it to every browser), so
 * the app can read it here instead of keeping its own copy that could go out of date.
 */
export function GET() {
  return NextResponse.json({
    supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
    supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    feedbackUrl: process.env.NEXT_PUBLIC_FEEDBACK_FORM_URL ?? null,
  });
}
