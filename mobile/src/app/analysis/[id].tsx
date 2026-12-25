import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';

import { AnalysisReport } from '@/components/AnalysisResult';
import { Button, ErrorText, Pending, Screen, T } from '@/components/ui';
import { api, messageOf } from '@/lib/api';
import type { AnalysisResult } from '@/lib/types';
import { useApi } from '@/lib/useApi';

type Detail = { analysis: { jobTitle: string; result: AnalysisResult } };

export default function AnalysisScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, error, reload } = useApi<Detail>(`/api/resume-analyses/${id}`);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  function remove() {
    Alert.alert('Delete these results?', "This can't be undone.", [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () =>
          void api(`/api/resume-analyses/${id}`, { method: 'DELETE' })
            .then(() => router.back())
            .catch((e: unknown) => setDeleteError(messageOf(e))),
      },
    ]);
  }

  return (
    <Screen>
      {!data ? (
        <Pending error={error} onRetry={() => void reload()} />
      ) : (
        <>
          <T kind="title">{data.analysis.jobTitle}</T>
          <AnalysisReport result={data.analysis.result} />
          <ErrorText>{deleteError}</ErrorText>
          <Button title="Delete results" variant="danger" onPress={remove} />
        </>
      )}
    </Screen>
  );
}
