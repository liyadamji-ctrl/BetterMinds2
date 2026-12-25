import type { InterviewType } from '@features/interview/types';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { useAskAi } from '@/components/AiPermission';
import { Page } from '@/components/Shell';
import { Bullets, Button, Card, ErrorText, Field, Link, PageTitle, Pending, Row, SelectField, T } from '@/components/ui';
import { api } from '@/lib/api';
import { useColors } from '@/lib/theme';
import type { Job, ResumeSummary } from '@/lib/types';
import { useApi } from '@/lib/useApi';
import { useTask } from '@/lib/useTask';

const TYPES: { value: InterviewType; label: string }[] = [
  { value: 'MIXED', label: 'Mixed (behavioral + job-specific)' },
  { value: 'BEHAVIORAL', label: 'Behavioral' },
  { value: 'TECHNICAL', label: 'Technical / job knowledge' },
];
const LENGTHS = [
  { value: '5', label: '5 questions (about 10 min)' },
  { value: '8', label: '8 questions (about 15 min)' },
  { value: '10', label: '10 questions (about 20 min)' },
];

export default function NewInterview() {
  const c = useColors();
  const { jobId } = useLocalSearchParams<{ jobId?: string }>();
  const askAi = useAskAi();
  const resumes = useApi<{ resumes: ResumeSummary[] }>('/api/resumes');
  const linked = useApi<{ job: Job }>(jobId ? `/api/jobs/${jobId}` : null);
  const [pickedResume, setPickedResume] = useState<string | null>(null);
  const [jobTitle, setJobTitle] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [interviewType, setInterviewType] = useState<string>('MIXED');
  const [count, setCount] = useState('8');
  const { busy, error, run } = useTask<'start'>();

  const title = <PageTitle title="New Interview" description="Tell us the job and we’ll run a mock interview for it." size="sm" />;
  if (!resumes.data || (jobId && !linked.data && !linked.error)) {
    return (
      <Page>
        {title}
        <Pending error={resumes.error} onRetry={() => void resumes.reload()} />
      </Page>
    );
  }

  const saved = resumes.data.resumes;
  const resumeId = pickedResume ?? saved[0]?.id ?? '';
  const job = linked.data?.job;

  async function start() {
    if (!(await askAi())) return;
    await run('start', async () => {
      const target = job
        ? { jobId: job.id }
        : {
            jobTitle: jobTitle.trim(),
            companyName: companyName.trim() || undefined,
            jobDescription: jobDescription.trim() || undefined,
          };
      const { id } = await api<{ id: string }>('/api/interview/sessions', {
        method: 'POST',
        body: { resumeId: resumeId || undefined, ...target, interviewType, count: Number(count) },
      });
      router.replace(`/interview/${id}`);
    });
  }

  return (
    <Page>
      {title}
      <Card padding={20} gap={16}>
        {jobId && !job && (
          <T color="warning">That job link wasn’t valid, so describe the job below instead.</T>
        )}
        {job ? (
          <View style={{ borderRadius: 4, backgroundColor: c.page, padding: 12 }}>
            <T>
              Interview for <T weight="bold">{job.title}</T> at {job.companyName}.
            </T>
          </View>
        ) : (
          <>
            <Field
              label="Job You're Interviewing For"
              placeholder="e.g. junior data analyst"
              value={jobTitle}
              onChangeText={setJobTitle}
              maxLength={150}
            />
            <Field label="Company (optional)" value={companyName} onChangeText={setCompanyName} maxLength={150} />
            <Field
              label="Job Description (optional, makes questions more specific)"
              value={jobDescription}
              onChangeText={setJobDescription}
              multiline
              maxLength={10000}
            />
          </>
        )}
        {saved.length > 0 ? (
          <SelectField
            label="Resume to Tailor Questions To"
            value={resumeId}
            onChange={setPickedResume}
            options={[{ value: '', label: 'None' }, ...saved.map((r) => ({ value: r.id, label: r.title }))]}
          />
        ) : (
          <T kind="xs" color="muted">
            No resume yet, so questions will be based on the job only.{' '}
            <Link kind="xs" onPress={() => router.push('/resume-builder')}>
              Build one
            </Link>
            .
          </T>
        )}
        <SelectField label="Interview Type" value={interviewType} onChange={setInterviewType} options={TYPES} />
        <SelectField label="Length" value={count} onChange={setCount} options={LENGTHS} />
        <Bullets
          kind="xs"
          color="muted"
          items={[
            'You’ll answer out loud or type. Allow the microphone when asked.',
            'The camera is optional and analyzed on your iPhone only; no audio or video is saved.',
          ]}
        />
        <ErrorText>{error}</ErrorText>
        <Row>
          <Button
            title={busy ? 'Preparing your interview…' : 'Start interview'}
            onPress={() => void start()}
            disabled={busy !== null || (!job && jobTitle.trim().length < 2)}
          />
        </Row>
      </Card>
    </Page>
  );
}
