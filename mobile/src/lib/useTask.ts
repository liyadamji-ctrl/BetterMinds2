import { useState } from 'react';

import { messageOf } from './api';

/** Tracks which piece of work is running and what went wrong, for buttons that call the server. */
export function useTask<Kind extends string>() {
  const [busy, setBusy] = useState<Kind | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function run(kind: Kind, work: () => Promise<unknown>) {
    setBusy(kind);
    setError(null);
    try {
      await work();
    } catch (e) {
      setError(messageOf(e));
    } finally {
      setBusy(null);
    }
  }

  return { busy, error, setError, run };
}
