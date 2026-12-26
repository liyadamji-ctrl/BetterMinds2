import type { SupabaseClient, User } from '@supabase/supabase-js';
import { createContext, use, useCallback, useEffect, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';

import { api, getSupabase, messageOf } from './api';

export type Me = {
  role: 'CUSTOMER' | 'COMPANY' | 'ADMIN';
  needsOnboarding: boolean;
  name: string | null;
  email: string;
};

type State =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'signedOut' }
  | { status: 'signedIn'; user: User; me: Me };

/**
 * Saved on the person's own login record, so it follows them to a new phone.
 * aiAllowedAt is set only after they agree to send text to the AI provider.
 */
type Permissions = { ageConfirmedAt?: string; aiAllowedAt?: string | null };

type Session = State & {
  ageConfirmed: boolean;
  aiAllowed: boolean;
  reload: () => Promise<void>;
  savePermissions: (p: Permissions) => Promise<void>;
  signOut: () => Promise<void>;
};

const SessionContext = createContext<Session | null>(null);

export function useSession(): Session {
  const session = use(SessionContext);
  if (!session) throw new Error('useSession needs SessionProvider');
  return session;
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>({ status: 'loading' });

  const reload = useCallback(async () => {
    try {
      const supabase = await getSupabase();
      const { data } = await supabase.auth.getSession();
      if (!data.session) return setState({ status: 'signedOut' });
      const me = await api<Me>('/api/me');
      setState({ status: 'signedIn', user: data.session.user, me });
    } catch (error) {
      setState({ status: 'error', message: messageOf(error) });
    }
  }, []);

  useEffect(() => {
    let supabase: SupabaseClient | null = null;
    let unsubscribe: (() => void) | undefined;
    let cancelled = false;

    void reload();
    getSupabase()
      .then((s) => {
        if (cancelled) return;
        supabase = s;
        const { data } = s.auth.onAuthStateChange((event) => {
          if (event === 'SIGNED_OUT') setState({ status: 'signedOut' });
        });
        unsubscribe = () => data.subscription.unsubscribe();
      })
      .catch(() => {}); // reload() already shows the problem

    // Phones pause timers in the background, so only refresh the login while open.
    const appState = AppState.addEventListener('change', (next) => {
      if (next === 'active') void supabase?.auth.startAutoRefresh();
      else void supabase?.auth.stopAutoRefresh();
    });
    return () => {
      cancelled = true;
      unsubscribe?.();
      appState.remove();
    };
  }, [reload]);

  const savePermissions = useCallback(async (permissions: Permissions) => {
    const supabase = await getSupabase();
    const { data, error } = await supabase.auth.updateUser({ data: permissions });
    if (error) throw error;
    setState((s) => (s.status === 'signedIn' ? { ...s, user: data.user } : s));
  }, []);

  const signOut = useCallback(async () => {
    const supabase = await getSupabase();
    // "local" also works when the account was just deleted, or offline.
    await supabase.auth.signOut({ scope: 'local' });
    setState({ status: 'signedOut' });
  }, []);

  const metadata: Permissions = state.status === 'signedIn' ? state.user.user_metadata : {};
  return (
    <SessionContext
      value={{
        ...state,
        ageConfirmed: Boolean(metadata.ageConfirmedAt),
        aiAllowed: Boolean(metadata.aiAllowedAt),
        reload,
        savePermissions,
        signOut,
      }}>
      {children}
    </SessionContext>
  );
}
