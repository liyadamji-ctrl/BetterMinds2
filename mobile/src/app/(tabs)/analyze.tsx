import { router } from 'expo-router';
import { useState } from 'react';

import { AiPermission } from '@/components/AiPermission';
import { ScoreBadge } from '@/components/AnalysisResult';
import { Button, Card, Choice, ErrorText, Field, Pending, Screen, T } from '@/components/ui';
import { api, messageOf } from '@/lib/api';
import { pickDocument, type PickedDocument } from '@/lib/pickDocument';
import { useSession } from '@/lib/session';
import { htmlToText } from '@/lib/text';
import { formatDate, type AnalysisSummary, type Resume, type ResumeSummary } from '@/lib/types';
import { useApi } from '@/lib/useApi';

export default function Analyze() {
  const { aiAllowed } = useSession();
  const resumes = useApi<{ resumes: ResumeSummary[] }>('/api/resumes');
  const history = useApi<{ analyses: AnalysisSummary[] }>('/api/resume-analyses');
  const [resumeId, setResumeId] = useState('');
  const [picked, setPicked] = useState<PickedDocument | null>(null);
  const [jobTitle, setJobTitle] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [busy, setBusy] = useState<'file' | 'analyze' | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function pickFile() {
    setError(null);
    try {
      const file = await pickDocument(() => setBusy('file'));
      if (!file) return;
      setPicked(file);
      setResumeId('');
    } catch (e) {
      setError(messageOf(e));
    } finally {
      setBusy(null);
    }
  }

  async function chosenResume(): Promise<PickedDocument> {
    if (picked) return picked;
    const { resume } = await api<{ resume: Resume }>(`/api/resumes/${resumeId}`);
    return { name: resume.title, text: htmlToText(resume.htmlContent) };
  }

  async function analyze() {
    setBusy('analyze');
    setError(null);
    try {
      const { name, text } = await chosenResume();
      const { id } = await api<{ id: string }>('/api/resume-analyses', {
        method: 'POST',
        body: {
          fileName: name,
          jobTitle: jobTitle.trim(),
          jobDescription: jobDescription.trim() || undefined,
          resumeText: text,
        },
      });
      router.push(`/analysis/${id}`);
    } catch (e) {
      setError(messageOf(e));
    } finally {
      setBusy(null);
    }
  }

  const saved = resumes.data?.resumes ?? [];
  return (
    <Screen
      onRefresh={async () => {
        await Promise.all([resumes.reload(), history.reload()]);
      }}>
      <T kind="title">Analyze your resume</T>
      <T>See how well it matches a job, and what to fix.</T>

      {!aiAllowed ? (
        <AiPermission />
      ) : (
        <>
          <T kind="bold">Which resume?</T>
          {saved.length > 0 && (
            <Choice
              options={saved.map((r) => ({ value: r.id, label: r.title }))}
              value={resumeId}
              onChange={(id) => {
                setResumeId(id);
                setPicked(null);
              }}
            />
          )}
          <Button
            title={picked ? picked.name : 'Upload a PDF or Word file'}
            variant="secondary"
            onPress={() => void pickFile()}
            busy={busy === 'file'}
          />
          <Field
            label="Job title"
            placeholder="Marketing intern"
            value={jobTitle}
            onChangeText={setJobTitle}
            maxLength={200}
          />
          <Field
            label="Job description (optional)"
            hint="Paste it in for a more exact match"
            value={jobDescription}
            onChangeText={setJobDescription}
            multiline
            maxLength={20000}
          />
          <ErrorText>{error}</ErrorText>
          <Button
            title={busy === 'analyze' ? 'Reading your resume…' : 'Analyze my resume'}
            onPress={() => void analyze()}
            busy={busy === 'analyze'}
            disabled={busy !== null || !jobTitle.trim() || !(picked || resumeId)}
          />
        </>
      )}

      {!history.data ? (
        <Pending error={history.error} onRetry={() => void history.reload()} />
      ) : (
        history.data.analyses.length > 0 && (
          <>
            <T kind="heading">Past results</T>
            {history.data.analyses.map((a) => (
              <Card key={a.id} label={a.jobTitle} onPress={() => router.push(`/analysis/${a.id}`)}>
                <T kind="bold">{a.jobTitle}</T>
                <ScoreBadge score={a.matchScore} />
                <T kind="small">{[a.fileName, formatDate(a.createdAt)].filter(Boolean).join(' · ')}</T>
              </Card>
            ))}
          </>
        )
      )}
    </Screen>
  );
}
