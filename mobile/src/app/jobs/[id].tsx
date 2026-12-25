import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { Badge, Button, Card, Choice, ErrorText, Field, Pending, Screen, T } from '@/components/ui';
import { api, messageOf } from '@/lib/api';
import { APPLICATION_LABELS, EMPLOYMENT_LABELS, LOCATION_LABELS, type Job, type ResumeSummary } from '@/lib/types';
import { useApi } from '@/lib/useApi';

export default function JobScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, error, reload } = useApi<{ job: Job; applicationStatus: string | null }>(`/api/jobs/${id}`);

  if (!data) {
    return (
      <Screen>
        <Pending error={error} onRetry={() => void reload()} />
      </Screen>
    );
  }
  const { job, applicationStatus } = data;
  const target = { jobId: job.id, jobTitle: job.title, companyName: job.companyName };
  const facts = [
    LOCATION_LABELS[job.locationType],
    job.location,
    job.hoursPerWeek && `${job.hoursPerWeek} hours a week`,
    job.weeksPerYear && `${job.weeksPerYear} weeks a year`,
    job.pay,
  ];
  return (
    <Screen onRefresh={reload}>
      <T kind="title">{job.title}</T>
      <T kind="bold">{job.companyName}</T>
      <Badge tone="brand">{EMPLOYMENT_LABELS[job.employmentType] ?? job.employmentType}</Badge>
      <T kind="small">{facts.filter(Boolean).join(' · ')}</T>
      <Card>
        <T kind="heading">About this job</T>
        <T>{job.description}</T>
      </Card>
      {job.requirements && (
        <Card>
          <T kind="heading">Requirements</T>
          <T>{job.requirements}</T>
        </Card>
      )}
      {applicationStatus ? (
        <Card>
          <T kind="bold">You&apos;ve applied</T>
          <T>Status: {APPLICATION_LABELS[applicationStatus] ?? applicationStatus}</T>
        </Card>
      ) : job.status === 'OPEN' ? (
        <Apply job={job} onApplied={reload} />
      ) : (
        <T>This job is closed.</T>
      )}
      <Button
        title="Write a cover letter"
        variant="secondary"
        onPress={() => router.push({ pathname: '/cover-letters/new', params: target })}
      />
      <Button
        title="Practice the interview"
        variant="secondary"
        onPress={() => router.push({ pathname: '/interview/new', params: target })}
      />
    </Screen>
  );
}

function Apply({ job, onApplied }: { job: Job; onApplied: () => Promise<void> }) {
  const resumes = useApi<{ resumes: ResumeSummary[] }>('/api/resumes');
  const [resumeId, setResumeId] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!resumes.data) return <Pending error={resumes.error} onRetry={() => void resumes.reload()} />;
  const options = resumes.data.resumes.map((r) => ({ value: r.id, label: r.title }));
  if (options.length === 0) {
    return (
      <Card>
        <T kind="bold">You need a resume to apply</T>
        <Button title="Build a resume" onPress={() => router.push('/resume/new')} />
      </Card>
    );
  }

  const chosen = resumeId || options[0].value;
  async function apply() {
    setBusy(true);
    setError(null);
    try {
      await api(`/api/jobs/${job.id}/apply`, {
        method: 'POST',
        body: { resumeId: chosen, note: note.trim() || undefined },
      });
      await onApplied();
    } catch (e) {
      setError(messageOf(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <T kind="heading">Apply</T>
      <T kind="bold">Resume to send</T>
      <Choice options={options} value={chosen} onChange={setResumeId} />
      <Field label="Note (optional)" value={note} onChangeText={setNote} multiline maxLength={2000} />
      <T kind="small">{job.companyName} will see your name, email, resume and note.</T>
      <ErrorText>{error}</ErrorText>
      <Button title="Send application" onPress={() => void apply()} busy={busy} />
    </Card>
  );
}
