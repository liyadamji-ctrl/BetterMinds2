import { router } from 'expo-router';
import { Alert, View } from 'react-native';

import { Display, EmployerCard, EmployerEmpty, EmployerHeader } from '@/components/Employer';
import { Page } from '@/components/Shell';
import { Badge, Button, Col, ErrorText, Pending, T } from '@/components/ui';
import { api } from '@/lib/api';
import { useColors } from '@/lib/theme';
import { EMPLOYMENT_LABELS, type PostingSummary } from '@/lib/types';
import { useApi } from '@/lib/useApi';
import { useTask } from '@/lib/useTask';

const newPosting = () => router.push('/company/jobs/new');

export default function Postings() {
  const c = useColors();
  const { data, error, reload } = useApi<{ jobs: PostingSummary[] }>('/api/company/jobs');
  return (
    <Page onRefresh={reload}>
      <EmployerHeader title="Job Postings" action={<Button title="Post a Job" size="employer" onPress={newPosting} />} />
      {!data ? (
        <Pending error={error} onRetry={() => void reload()} />
      ) : data.jobs.length === 0 ? (
        <EmployerEmpty
          title="No job postings yet"
          description="When you create a job posting, it will appear here. Candidates on the platform can apply directly, and you can use AI to filter and shortlist resumes.">
          <Button title="Create your first posting" size="employer" onPress={newPosting} />
        </EmployerEmpty>
      ) : (
        <EmployerCard padding={0}>
          {data.jobs.map((job, i) => (
            <View key={job.id} style={i > 0 && { borderTopWidth: 1, borderTopColor: c.line }}>
              <PostingRow job={job} reload={reload} />
            </View>
          ))}
        </EmployerCard>
      )}
    </Page>
  );
}

function PostingRow({ job, reload }: { job: PostingSummary; reload: () => Promise<void> }) {
  const { busy, error, run } = useTask<'status' | 'delete'>();
  const isOpen = job.status === 'OPEN';
  const path = `/api/company/jobs/${job.id}`;

  const changeStatus = () =>
    run('status', async () => {
      await api(path, { method: 'PATCH', body: { status: isOpen ? 'CLOSED' : 'OPEN' } });
      await reload();
    });

  function confirmDelete() {
    Alert.alert('Delete this posting?', 'This also deletes its applications.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () =>
          void run('delete', async () => {
            await api(path, { method: 'DELETE' });
            await reload();
          }),
      },
    ]);
  }

  return (
    <Col gap={16} style={{ paddingHorizontal: 20, paddingVertical: 16 }}>
      <Col gap={4}>
        <Display size={18} lineHeight={24}>
          {job.title}
        </Display>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 12, rowGap: 4 }}>
          <Badge tone={isOpen ? 'success' : 'quiet'} dot>
            {isOpen ? 'Open' : 'Closed'}
          </Badge>
          <T kind="xs" weight="medium" color="muted">
            {EMPLOYMENT_LABELS[job.employmentType]}
          </T>
          <T kind="xs" weight="medium" color="muted">
            {job.applicants} applicant{job.applicants === 1 ? '' : 's'}
          </T>
        </View>
      </Col>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        <Button
          title="Applicants"
          variant="secondary"
          onPress={() => router.push({ pathname: '/company/jobs/[id]/applicants', params: { id: job.id } })}
        />
        <Button
          title="Edit"
          variant="secondary"
          onPress={() => router.push({ pathname: '/company/jobs/[id]/edit', params: { id: job.id } })}
        />
        <Button
          title={isOpen ? 'Close' : 'Reopen'}
          variant="secondary"
          onPress={() => void changeStatus()}
          disabled={busy !== null}
        />
        <Button title="Delete" variant="danger" onPress={confirmDelete} disabled={busy !== null} />
      </View>
      <ErrorText>{error}</ErrorText>
    </Col>
  );
}
