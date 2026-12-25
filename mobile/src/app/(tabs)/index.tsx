import { router } from 'expo-router';

import { Badge, Button, Card, Pending, Screen, T } from '@/components/ui';
import { useSession } from '@/lib/session';
import { formatDate, type ResumeSummary } from '@/lib/types';
import { useApi } from '@/lib/useApi';

export default function Home() {
  const session = useSession();
  const { data, error, reload } = useApi<{ resumes: ResumeSummary[] }>('/api/resumes');
  const firstName = session.status === 'signedIn' ? session.me.name?.trim().split(/\s+/)[0] : undefined;

  return (
    <Screen onRefresh={reload}>
      <T kind="title">{firstName ? `Hi, ${firstName}` : 'Your resumes'}</T>
      <Button title="Build a new resume" onPress={() => router.push('/resume/new')} />
      <Button title="Cover letters" variant="secondary" onPress={() => router.push('/cover-letters')} />
      {!data ? (
        <Pending error={error} onRetry={() => void reload()} />
      ) : data.resumes.length === 0 ? (
        <Card>
          <T kind="heading">No resumes yet</T>
          <T>Answer a few questions and we&apos;ll lay it out for you. It only takes a few minutes.</T>
        </Card>
      ) : (
        data.resumes.map((r) => (
          <Card key={r.id} label={r.title} onPress={() => router.push(`/resume/${r.id}`)}>
            <T kind="bold">{r.title}</T>
            <Badge tone={r.status === 'FINAL' ? 'brand' : 'neutral'}>{r.status === 'FINAL' ? 'Final' : 'Draft'}</Badge>
            <T kind="small">Updated {formatDate(r.updatedAt)}</T>
          </Card>
        ))
      )}
    </Screen>
  );
}
