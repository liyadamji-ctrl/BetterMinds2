import { router } from 'expo-router';
import { useState } from 'react';

import { AiPermission } from '@/components/AiPermission';
import { jobBody, JobPicker } from '@/components/JobPicker';
import { Button, Card, Choice, ErrorText, Field, Pending, Screen, T } from '@/components/ui';
import { api, messageOf } from '@/lib/api';
import { useSession } from '@/lib/session';
import type { ResumeSummary } from '@/lib/types';
import { useApi } from '@/lib/useApi';
import { useJobTarget } from '@/lib/useJobTarget';

export default function NewCoverLetter() {
  const { aiAllowed } = useSession();
  const resumes = useApi<{ resumes: ResumeSummary[] }>('/api/resumes');
  const { job, setJob, known } = useJobTarget();
  const [resumeId, setResumeId] = useState('');
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!aiAllowed) {
    return (
      <Screen>
        <AiPermission />
      </Screen>
    );
  }
  if (!resumes.data) {
    return (
      <Screen>
        <Pending error={resumes.error} onRetry={() => void resumes.reload()} />
      </Screen>
    );
  }
  const options = resumes.data.resumes.map((r) => ({ value: r.id, label: r.title }));
  if (options.length === 0) {
    return (
      <Screen>
        <Card>
          <T kind="heading">You need a resume first</T>
          <T>Your letter is written from what&apos;s in your resume.</T>
          <Button title="Build a resume" onPress={() => router.push('/resume/new')} />
        </Card>
      </Screen>
    );
  }

  const chosen = resumeId || options[0].value;
  async function write() {
    setBusy(true);
    setError(null);
    try {
      const { id } = await api<{ id: string }>('/api/cover-letters', {
        method: 'POST',
        body: { resumeId: chosen, ...jobBody(job), notes: notes.trim() || undefined },
      });
      router.replace(`/cover-letters/${id}`);
    } catch (e) {
      setError(messageOf(e));
      setBusy(false);
    }
  }

  return (
    <Screen>
      <T kind="bold">Resume to base it on</T>
      <Choice options={options} value={chosen} onChange={setResumeId} />
      <JobPicker known={known} value={job} onChange={setJob} companyRequired />
      <Field
        label="Anything to highlight? (optional)"
        value={notes}
        onChangeText={setNotes}
        multiline
        maxLength={2000}
      />
      <ErrorText>{error}</ErrorText>
      <Button
        title={busy ? 'Writing your letter…' : 'Write my cover letter'}
        onPress={() => void write()}
        busy={busy}
        disabled={!job.jobId && !(job.jobTitle.trim() && job.companyName.trim())}
      />
    </Screen>
  );
}
