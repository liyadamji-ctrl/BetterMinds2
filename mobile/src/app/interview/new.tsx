import type { InterviewType } from '@interview/types';
import { router } from 'expo-router';
import { useState } from 'react';

import { AiPermission } from '@/components/AiPermission';
import { jobBody, JobPicker } from '@/components/JobPicker';
import { Button, Choice, ErrorText, Screen, T } from '@/components/ui';
import { api, messageOf } from '@/lib/api';
import { useSession } from '@/lib/session';
import type { ResumeSummary } from '@/lib/types';
import { useApi } from '@/lib/useApi';
import { useJobTarget } from '@/lib/useJobTarget';

const TYPES: { value: InterviewType; label: string }[] = [
  { value: 'MIXED', label: 'A mix' },
  { value: 'BEHAVIORAL', label: 'About your experience' },
  { value: 'TECHNICAL', label: 'Job knowledge' },
];
const LENGTHS = [
  { value: '5', label: '5 (10 min)' },
  { value: '8', label: '8 (15 min)' },
  { value: '10', label: '10 (20 min)' },
];

export default function NewInterview() {
  const { aiAllowed } = useSession();
  const resumes = useApi<{ resumes: ResumeSummary[] }>('/api/resumes');
  const { job, setJob, known } = useJobTarget();
  const [resumeId, setResumeId] = useState<string | null>(null);
  const [interviewType, setInterviewType] = useState<InterviewType>('MIXED');
  const [count, setCount] = useState('5');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!aiAllowed) {
    return (
      <Screen>
        <AiPermission />
      </Screen>
    );
  }

  const saved = resumes.data?.resumes ?? [];
  const chosen = resumeId ?? saved[0]?.id ?? '';
  async function start() {
    setBusy(true);
    setError(null);
    try {
      const { id } = await api<{ id: string }>('/api/interview/sessions', {
        method: 'POST',
        body: { resumeId: chosen || undefined, ...jobBody(job), interviewType, count: Number(count) },
      });
      router.replace(`/interview/${id}`);
    } catch (e) {
      setError(messageOf(e));
      setBusy(false);
    }
  }

  return (
    <Screen>
      <JobPicker known={known} value={job} onChange={setJob} />
      {saved.length > 0 && (
        <>
          <T kind="bold">Use a resume?</T>
          <Choice
            options={[...saved.map((r) => ({ value: r.id, label: r.title })), { value: '', label: 'No resume' }]}
            value={chosen}
            onChange={setResumeId}
          />
        </>
      )}
      <T kind="bold">Kind of questions</T>
      <Choice options={TYPES} value={interviewType} onChange={setInterviewType} />
      <T kind="bold">How many questions?</T>
      <Choice options={LENGTHS} value={count} onChange={setCount} />
      <ErrorText>{error}</ErrorText>
      <Button
        title={busy ? 'Writing your questions…' : 'Start interview'}
        onPress={() => void start()}
        busy={busy}
        disabled={!job.jobId && job.jobTitle.trim().length < 2}
      />
    </Screen>
  );
}
