import type { InterviewRow } from '@interview/types';
import { router } from 'expo-router';

import { Badge, Button, Card, Pending, Screen, T } from '@/components/ui';
import { formatDate } from '@/lib/types';
import { useApi } from '@/lib/useApi';

export default function Practice() {
  const { data, error, reload } = useApi<{ sessions: InterviewRow[] }>('/api/interview/sessions');
  return (
    <Screen onRefresh={reload}>
      <T kind="title">Practice interviews</T>
      <T>Answer real questions out loud and find out what to fix.</T>
      <Button title="Start a new interview" onPress={() => router.push('/interview/new')} />
      {!data ? (
        <Pending error={error} onRetry={() => void reload()} />
      ) : (
        data.sessions.map((s) => (
          <Card key={s.id} label={s.jobTitle} onPress={() => router.push(`/interview/${s.id}`)}>
            <T kind="bold">{s.companyName ? `${s.jobTitle} at ${s.companyName}` : s.jobTitle}</T>
            {s.status === 'COMPLETED' ? (
              <Badge tone="brand">{`Score ${s.overallScore ?? 0}/100`}</Badge>
            ) : (
              <Badge>{`${s.answered} of ${s.total} answered`}</Badge>
            )}
            <T kind="small">{formatDate(s.createdAt)}</T>
          </Card>
        ))
      )}
    </Screen>
  );
}
