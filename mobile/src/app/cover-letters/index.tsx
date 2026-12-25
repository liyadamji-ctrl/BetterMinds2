import { router } from 'expo-router';

import { Button, Card, Pending, Screen, T } from '@/components/ui';
import { formatDate, type CoverLetterSummary } from '@/lib/types';
import { useApi } from '@/lib/useApi';

export default function CoverLetters() {
  const { data, error, reload } = useApi<{ coverLetters: CoverLetterSummary[] }>('/api/cover-letters');
  return (
    <Screen onRefresh={reload}>
      <Button title="Write a cover letter" onPress={() => router.push('/cover-letters/new')} />
      {!data ? (
        <Pending error={error} onRetry={() => void reload()} />
      ) : data.coverLetters.length === 0 ? (
        <Card>
          <T kind="heading">No cover letters yet</T>
          <T>Pick a job and a resume, and we&apos;ll write a first draft you can edit.</T>
        </Card>
      ) : (
        data.coverLetters.map((l) => (
          <Card
            key={l.id}
            label={`${l.jobTitle} at ${l.companyName}`}
            onPress={() => router.push(`/cover-letters/${l.id}`)}>
            <T kind="bold">
              {l.jobTitle} at {l.companyName}
            </T>
            <T kind="small">{formatDate(l.createdAt)}</T>
          </Card>
        ))
      )}
    </Screen>
  );
}
