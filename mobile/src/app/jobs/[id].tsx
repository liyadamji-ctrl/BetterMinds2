import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { Page } from '@/components/Shell';
import { Button, Card, Col, ErrorText, Field, Link, Panel, Pending, Row, SelectField, T } from '@/components/ui';
import { api } from '@/lib/api';
import { APPLICATION_LABELS, EMPLOYMENT_LABELS, LOCATION_LABELS, type Job, type ResumeSummary } from '@/lib/types';
import { emailUs } from '@/lib/links';
import { useApi } from '@/lib/useApi';
import { useTask } from '@/lib/useTask';

export default function JobPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, error, reload } = useApi<{ job: Job; applicationStatus: string | null }>(`/api/jobs/${id}`);

  if (!data) {
    return (
      <Page>
        <Pending error={error} onRetry={() => void reload()} />
      </Page>
    );
  }
  const { job, applicationStatus } = data;
  const facts = [
    EMPLOYMENT_LABELS[job.employmentType],
    LOCATION_LABELS[job.locationType],
    job.location,
    job.hoursPerWeek && `${job.hoursPerWeek} hrs/week`,
    job.weeksPerYear && `${job.weeksPerYear} weeks/year`,
    job.pay,
  ];
  const params = { jobId: job.id };
  return (
    <Page onRefresh={reload}>
      <Col gap={4}>
        <T kind="title">{job.title}</T>
        <T kind="base" color="muted">
          {job.companyName}
        </T>
        <T kind="xs" color="muted" style={{ textTransform: 'uppercase', letterSpacing: 0.3 }}>
          {facts.filter(Boolean).join(' · ')}
        </T>
      </Col>
      <Section title="About This Job" text={job.description} />
      {job.requirements && <Section title="Requirements" text={job.requirements} />}
      {applicationStatus ? (
        <Panel bg="successSoft" padding={16}>
          <T color="success">
            You’ve applied to this job. Status: {APPLICATION_LABELS[applicationStatus] ?? applicationStatus}
          </T>
        </Panel>
      ) : job.status === 'OPEN' ? (
        <Apply jobId={job.id} onApplied={reload} />
      ) : (
        <T color="muted">This posting is closed and no longer accepting applications.</T>
      )}
      <Link onPress={() => router.push({ pathname: '/cover-letters/new', params })}>Write a cover letter for this job</Link>
      <Link onPress={() => router.push({ pathname: '/interview/new', params })}>Practice an interview for this job</Link>
      {/* App only: Apple requires a way to report what other people post. */}
      <Link kind="xs" onPress={() => emailUs(`Report a job: ${job.title} at ${job.companyName} (${job.id})`)}>
        Report this job
      </Link>
    </Page>
  );
}

function Section({ title, text }: { title: string; text: string }) {
  return (
    <Card gap={8}>
      <T kind="base" weight="semibold" header>
        {title}
      </T>
      <T>{text}</T>
    </Card>
  );
}

function Apply({ jobId, onApplied }: { jobId: string; onApplied: () => Promise<void> }) {
  const resumes = useApi<{ resumes: ResumeSummary[] }>('/api/resumes');
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState('');
  const [note, setNote] = useState('');
  const { busy, error, run } = useTask<'apply'>();

  if (!resumes.data) return <Pending error={resumes.error} onRetry={() => void resumes.reload()} />;
  const saved = resumes.data.resumes;
  if (saved.length === 0) {
    return (
      <Card padding={16}>
        <T>
          You need a resume before applying. <Link onPress={() => router.push('/resume-builder')}>Build one now</Link>.
        </T>
      </Card>
    );
  }
  if (!open) return <Button title="Apply" onPress={() => setOpen(true)} />;

  const resumeId = picked || saved[0].id;
  const submit = () =>
    run('apply', async () => {
      await api(`/api/jobs/${jobId}/apply`, {
        method: 'POST',
        body: { resumeId, note: note.trim() || undefined },
      });
      await onApplied();
    });

  return (
    <Card gap={16}>
      <SelectField
        label="Resume to Send"
        value={resumeId}
        onChange={setPicked}
        options={saved.map((r) => ({ value: r.id, label: r.title }))}
      />
      <Field
        label="Note (optional)"
        placeholder="Anything you'd like to add…"
        value={note}
        onChangeText={setNote}
        multiline
        maxLength={2000}
      />
      <T kind="xs" color="muted">
        The employer can use our AI provider, Groq, to compare your resume with this job. Your name and contact details
        are removed first.
      </T>
      <ErrorText>{error}</ErrorText>
      <Row gap={8}>
        <Button
          title={busy ? 'Submitting…' : 'Submit application'}
          onPress={() => void submit()}
          disabled={busy !== null}
        />
        <Button title="Cancel" variant="ghost" onPress={() => setOpen(false)} disabled={busy !== null} />
      </Row>
    </Card>
  );
}
