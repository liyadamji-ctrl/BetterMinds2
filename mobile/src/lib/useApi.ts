import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { api, messageOf } from './api';

/**
 * Loads `path` each time the screen comes into view, keeping old data on screen
 * meanwhile. Pass null when there is nothing to load.
 */
export function useApi<T>(path: string | null) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (isCurrent: () => boolean = () => true) => {
      if (path === null) return;
      try {
        const next = await api<T>(path);
        if (!isCurrent()) return;
        setData(next);
        setError(null);
      } catch (e) {
        if (isCurrent()) setError(messageOf(e));
      }
    },
    [path],
  );

  useFocusEffect(
    useCallback(() => {
      let current = true;
      void load(() => current);
      return () => {
        current = false;
      };
    }, [load]),
  );

  return { data, error, setData, reload: load };
}
