import type { InterviewRow } from '@features/interview/types';
import { router } from 'expo-router';
import { View } from 'react-native';

import { DeletableList } from '@/components/DeletableList';
import { Page } from '@/components/Shell';
import { Button, PageTitle, Row } from '@/components/ui';
import { formatDate } from '@/lib/types';
import { useApi } from '@/lib/useApi';

export default function Interviews() {
  const { data, error, reload } = useApi<{ sessions: InterviewRow[] }>('/api/interview/sessions');
  return (
    <Page onRefresh={reload}>
      <Row gap={4}>
        <View style={{ flex: 1 }}>
          <PageTitle
            title="Interview Simulator"
            description="Practice a realistic interview for your target job and get a score with specific feedback to improve."
            size="sm"
          />
        </View>
        <Button title={'New\nInterview'} onPress={() => router.push('/interview/new')} />
      </Row>
      <DeletableList
        rows={data?.sessions.map((i) => ({
          id: i.id,
          title: i.companyName ? `${i.jobTitle} at ${i.companyName}` : i.jobTitle,
          detail: `${formatDate(i.createdAt)} · ${
            i.status === 'COMPLETED' ? `Score ${i.overallScore ?? '–'}/100` : `In progress (${i.answered}/${i.total})`
          }`,
        }))}
        error={error}
        reload={reload}
        emptyText="You haven’t practiced an interview yet."
        question="Delete this interview and its report?"
        path="/api/interview/sessions"
        onOpen={(id) => router.push(`/interview/${id}`)}
      />
    </Page>
  );
}
