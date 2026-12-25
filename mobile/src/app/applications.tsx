import { router } from 'expo-router';

import { Badge, Button, Card, Pending, Screen, T, type Tone } from '@/components/ui';
import { APPLICATION_LABELS, formatDate, type Application } from '@/lib/types';
import { useApi } from '@/lib/useApi';

const TONES: Record<string, Tone> = { REVIEWED: 'brand', SHORTLISTED: 'success', REJECTED: 'danger' };

export default function Applications() {
  const { data, error, reload } = useApi<{ applications: Application[] }>('/api/applications');
  return (
    <Screen onRefresh={reload}>
      {!data ? (
        <Pending error={error} onRetry={() => void reload()} />
      ) : data.applications.length === 0 ? (
        <Card>
          <T kind="heading">No applications yet</T>
          <T>When you apply to a job, you can follow it here.</T>
          <Button title="Browse jobs" onPress={() => router.dismissTo('/jobs')} />
        </Card>
      ) : (
        data.applications.map((a) => (
          <Card key={a.id} label={`${a.jobTitle} at ${a.companyName}`} onPress={() => router.push(`/jobs/${a.jobId}`)}>
            <T kind="bold">{a.jobTitle}</T>
            <T kind="small">
              {a.companyName} · applied {formatDate(a.createdAt)}
            </T>
            <Badge tone={TONES[a.status]}>{APPLICATION_LABELS[a.status] ?? a.status}</Badge>
          </Card>
        ))
      )}
    </Screen>
  );
}
