import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export const SITE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'https://www.prepped.live';

const CONFIG_KEY = 'prepped.config';
type Config = { supabaseUrl: string; supabaseAnonKey: string; feedbackUrl?: string | null };

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

const OFFLINE = "Couldn't reach Prepped. Check your connection and try again.";

async function loadConfig(): Promise<Config> {
  try {
    const res = await fetch(`${SITE_URL}/api/mobile-config`);
    if (!res.ok) throw new Error(`Config request failed: ${res.status}`);
    const config = (await res.json()) as Config;
    await AsyncStorage.setItem(CONFIG_KEY, JSON.stringify(config));
    return config;
  } catch {
    // Offline: use the copy from last time, so the app still opens.
    const saved = await AsyncStorage.getItem(CONFIG_KEY);
    if (saved) return JSON.parse(saved) as Config;
    throw new ApiError(OFFLINE, 0);
  }
}

let config: Promise<Config> | null = null;

export function getConfig(): Promise<Config> {
  config ??= loadConfig().catch((error: unknown) => {
    config = null; // let the next attempt start over
    throw error;
  });
  return config;
}

let client: Promise<SupabaseClient> | null = null;

/** The one Supabase client. It only handles sign-in; all data goes through api(). */
export function getSupabase(): Promise<SupabaseClient> {
  client ??= getConfig()
    .then((c) =>
      createClient(c.supabaseUrl, c.supabaseAnonKey, {
        auth: { storage: AsyncStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false },
      }),
    )
    .catch((error: unknown) => {
      client = null; // let the next attempt start over
      throw error;
    });
  return client;
}

export async function authHeader(): Promise<{ Authorization: string }> {
  const supabase = await getSupabase();
  const { data } = await supabase.auth.getSession();
  if (!data.session) throw new ApiError('Please sign in again.', 401);
  return { Authorization: `Bearer ${data.session.access_token}` };
}

type Options = { method?: 'GET' | 'POST' | 'PATCH' | 'DELETE'; body?: unknown; form?: FormData };

/** Calls the Prepped server as the signed-in person. Throws ApiError with a message fit to show. */
export async function api<T>(path: string, { method = 'GET', body, form }: Options = {}): Promise<T> {
  const headers: Record<string, string> = await authHeader();
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  let res: Response;
  try {
    res = await fetch(`${SITE_URL}${path}`, {
      method,
      headers,
      body: form ?? (body === undefined ? undefined : JSON.stringify(body)),
    });
  } catch {
    throw new ApiError(OFFLINE, 0);
  }
  const data = (await res.json().catch(() => null)) as (T & { error?: string }) | null;
  if (!res.ok || !data) throw new ApiError(data?.error ?? 'Something went wrong. Please try again.', res.status);
  return data;
}

export function messageOf(error: unknown): string {
  return error instanceof ApiError ? error.message : 'Something went wrong. Please try again.';
}
