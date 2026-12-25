import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null = null;

/**
 * A separate Supabase client just for password resets.
 *
 * The normal browser client uses PKCE, whose email links only work in the
 * browser that asked for them. People often ask on a laptop and open the email
 * on their phone, or ask in the iPhone app, so reset links use the implicit
 * flow, which works anywhere. The session it creates is never saved: it only
 * lives on the reset page, long enough to set the new password.
 */
export function recoveryClient(): SupabaseClient {
  client ??= createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: {
      flowType: "implicit",
      detectSessionInUrl: true,
      persistSession: false,
      autoRefreshToken: false,
      storageKey: "prepped-password-reset",
    },
  });
  return client;
}
