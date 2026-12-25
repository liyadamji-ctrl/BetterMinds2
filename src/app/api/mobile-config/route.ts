import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/**
 * What the iPhone app needs to sign people in. Both values are public by
 * design (the website already ships them to every browser), so the app can read
 * them here instead of keeping its own copy that could go out of date.
 */
export function GET() {
  return NextResponse.json({
    supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
    supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  });
}
