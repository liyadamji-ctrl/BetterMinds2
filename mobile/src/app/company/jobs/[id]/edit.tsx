import { useLocalSearchParams } from 'expo-router';

import { EmployerHeader } from '@/components/Employer';
import { JobForm } from '@/components/JobForm';
import { Page } from '@/components/Shell';
import { Pending } from '@/components/ui';
import type { Posting } from '@/lib/types';
import { useApi } from '@/lib/useApi';

export default function EditPosting() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, error, reload } = useApi<{ job: Posting }>(`/api/company/jobs/${id}`);
  return (
    <Page>
      <EmployerHeader title="Edit Job Posting" />
      {data ? <JobForm job={data.job} /> : <Pending error={error} onRetry={() => void reload()} />}
    </Page>
  );
}
