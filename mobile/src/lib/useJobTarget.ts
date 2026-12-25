import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { emptyJob, type JobTarget, type KnownJob } from '@/components/JobPicker';
import type { Application } from './types';
import { useApi } from './useApi';

/** Which job a letter or interview is for. Starts on the job whose page the person came from. */
export function useJobTarget() {
  const from = useLocalSearchParams<Partial<KnownJob>>();
  const applications = useApi<{ applications: Application[] }>('/api/applications');
  const [job, setJob] = useState<JobTarget>({ ...emptyJob, jobId: from.jobId ?? '' });

  const known: KnownJob[] = (applications.data?.applications ?? []).map(({ jobId, jobTitle, companyName }) => ({
    jobId,
    jobTitle,
    companyName,
  }));
  if (from.jobId && !known.some((j) => j.jobId === from.jobId)) {
    known.unshift({ jobId: from.jobId, jobTitle: from.jobTitle ?? '', companyName: from.companyName ?? '' });
  }
  return { job, setJob, known };
}
