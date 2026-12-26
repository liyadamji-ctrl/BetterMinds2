import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { useAskAi } from '@/components/AiPermission';
import { Page } from '@/components/Shell';
import { Button, Card, Col, ErrorText, Field, Link, PageTitle, Pending, Row, SelectField, T } from '@/components/ui';
import { api } from '@/lib/api';
import type { Application, Job, ResumeSummary } from '@/lib/types';
import { useApi } from '@/lib/useApi';
import { useTask } from '@/lib/useTask';

export default function NewCoverLetter() {
  const { jobId } = useLocalSearchParams<{ jobId?: string }>();
  const askAi = useAskAi();
  const resumes = useApi<{ resumes: ResumeSummary[] }>('/api/resumes');
  const applications = useApi<{ applications: Application[] }>('/api/applications');
  const linked = useApi<{ job: Job }>(jobId ? `/api/jobs/${jobId}` : null);

  const [pickedResume, setPickedResume] = useState('');
  const [pickedMode, setPickedMode] = useState<'application' | 'external' | null>(null);
  const [pickedJob, setPickedJob] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [notes, setNotes] = useState('');
  const { busy, error, setError, run } = useTask<'write'>();

  const title = (
    <PageTitle
      title="New Cover Letter"
      description="Pick a resume and a job — we’ll write a first draft you can review and edit."
      size="base"
    />
  );
  const failed = resumes.error ?? applications.error;
  if (!resumes.data || !applications.data || (jobId && !linked.data && !linked.error)) {
    return (
      <Page>
        {title}
        <Pending
          error={failed}
          onRetry={() => {
            void resumes.reload();
            void applications.reload();
          }}
        />
      </Page>
    );
  }

  const saved = resumes.data.resumes;
  if (saved.length === 0) {
    return (
      <Page>
        {title}
        <Card padding={16}>
          <T>
            You need a resume before generating a cover letter.{' '}
            <Link onPress={() => router.push('/resume-builder')}>Build one now</Link>.
          </T>
        </Card>
      </Page>
    );
  }

  const jobs = applications.data.applications.map((a) => ({
    value: a.jobId,
    label: `${a.jobTitle} at ${a.companyName}`,
  }));
  const job = linked.data?.job;
  if (job && !jobs.some((j) => j.value === job.id)) {
    jobs.unshift({ value: job.id, label: `${job.title} at ${job.companyName}` });
  }
  const resumeId = pickedResume || saved[0].id;
  const selectedJob = pickedJob || job?.id || jobs[0]?.value;
  const mode = pickedMode ?? (jobs.length === 0 || (jobId && !job) ? 'external' : 'application');

  async function generate() {
    if (mode === 'external' && !(companyName.trim() && jobTitle.trim())) {
      return setError('Add the company name and job title.');
    }
    if (!(await askAi())) return;
    await run('write', async () => {
      const target =
        mode === 'application'
          ? { jobId: selectedJob }
          : {
              companyName: companyName.trim(),
              jobTitle: jobTitle.trim(),
              jobDescription: jobDescription.trim() || undefined,
            };
      const { id } = await api<{ id: string }>('/api/cover-letters', {
        method: 'POST',
        body: { resumeId, ...target, notes: notes.trim() || undefined },
      });
      router.replace(`/cover-letters/${id}`);
    });
  }

  return (
    <Page>
      {title}
      <Card gap={24}>
        <SelectField
          label="Resume to Base It On"
          value={resumeId}
          onChange={setPickedResume}
          options={saved.map((r) => ({ value: r.id, label: r.title }))}
        />
        <Col gap={12}>
          <Row gap={8} style={{ alignItems: 'stretch' }}>
            <Button
              title="One of my applications"
              variant={mode === 'application' ? 'primary' : 'secondary'}
              onPress={() => setPickedMode('application')}
              disabled={jobs.length === 0}
            />
            <Button
              title="A different job"
              variant={mode === 'external' ? 'primary' : 'secondary'}
              onPress={() => setPickedMode('external')}
            />
          </Row>
          {mode === 'application' ? (
            <SelectField label="Job" value={selectedJob} onChange={setPickedJob} options={jobs} />
          ) : (
            <>
              <Field label="Company Name" value={companyName} onChangeText={setCompanyName} maxLength={150} />
              <Field label="Job Title" value={jobTitle} onChangeText={setJobTitle} maxLength={150} />
              <Field
                label="Job Description (optional, but helps a lot)"
                value={jobDescription}
                onChangeText={setJobDescription}
                multiline
                maxLength={10000}
              />
            </>
          )}
        </Col>
        <Field
          label="Accomplishments to Emphasize (optional)"
          placeholder="Anything specific you want the letter to highlight…"
          value={notes}
          onChangeText={setNotes}
          multiline
          maxLength={2000}
        />
        <ErrorText>{error}</ErrorText>
        <Button
          title={busy ? 'Generating…' : 'Generate cover letter'}
          onPress={() => void generate()}
          disabled={busy !== null}
        />
      </Card>
    </Page>
  );
}
