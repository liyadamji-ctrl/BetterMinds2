import { router } from 'expo-router';

import { DeletableList } from '@/components/DeletableList';
import { Page } from '@/components/Shell';
import { Button, Row, T } from '@/components/ui';
import { formatDate, type CoverLetterSummary } from '@/lib/types';
import { useApi } from '@/lib/useApi';

export default function CoverLetters() {
  const { data, error, reload } = useApi<{ coverLetters: CoverLetterSummary[] }>('/api/cover-letters');
  return (
    <Page onRefresh={reload}>
      <Row gap={12}>
        <T kind="title" style={{ flex: 1 }}>
          Cover Letters
        </T>
        <Button title={'Email\nTemplates'} variant="secondary" onPress={() => router.push('/email-templates')} />
        <Button title={'New Cover\nLetter'} onPress={() => router.push('/cover-letters/new')} />
      </Row>
      <DeletableList
        rows={data?.coverLetters.map((l) => ({
          id: l.id,
          title: `${l.jobTitle} at ${l.companyName}`,
          detail: formatDate(l.createdAt),
        }))}
        error={error}
        reload={reload}
        emptyText="You haven’t written any cover letters yet."
        question="Delete this cover letter?"
        path="/api/cover-letters"
        onOpen={(id) => router.push(`/cover-letters/${id}`)}
      />
    </Page>
  );
}
