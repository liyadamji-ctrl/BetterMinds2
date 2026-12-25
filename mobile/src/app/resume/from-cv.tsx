import { resumeFormats, type ResumeAnswers } from '@formats';
import { router } from 'expo-router';
import { useState } from 'react';

import { AiPermission } from '@/components/AiPermission';
import { Button, Card, Choice, ErrorText, Field, Screen, T } from '@/components/ui';
import { api, messageOf } from '@/lib/api';
import { pickDocument, type PickedDocument } from '@/lib/pickDocument';
import { useSession } from '@/lib/session';

type Point = { point: string; reason: string };
type CvAnalysis = { keep: Point[]; cut: Point[]; missing: string[]; answers: ResumeAnswers };

const FORMATS = resumeFormats.map((f) => ({ value: f.id, label: f.name }));

export default function FromCv() {
  const { aiAllowed } = useSession();
  const [cv, setCv] = useState<PickedDocument | null>(null);
  const [targetRole, setTargetRole] = useState('');
  const [analysis, setAnalysis] = useState<CvAnalysis | null>(null);
  const [format, setFormat] = useState(FORMATS[0].value);
  const [title, setTitle] = useState('My resume');
  const [busy, setBusy] = useState<'file' | 'analyze' | 'create' | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function run(kind: 'file' | 'analyze' | 'create', work: () => Promise<void>) {
    setError(null);
    // The file picker covers the screen, so "file" only shows as busy once it closes.
    if (kind !== 'file') setBusy(kind);
    try {
      await work();
    } catch (e) {
      setError(messageOf(e));
    } finally {
      setBusy(null);
    }
  }

  const chooseFile = () =>
    run('file', async () => {
      const picked = await pickDocument(() => setBusy('file'));
      if (!picked) return;
      setCv(picked);
      setAnalysis(null);
    });

  const analyze = () =>
    run('analyze', async () => {
      const result = await api<CvAnalysis>('/api/cv-to-resume/analyze', {
        method: 'POST',
        body: { cvText: cv?.text, targetRole: targetRole.trim() || undefined },
      });
      setAnalysis(result);
    });

  const create = () =>
    run('create', async () => {
      const { id } = await api<{ id: string }>('/api/resumes', {
        method: 'POST',
        body: { format, title: title.trim() || 'My resume', answers: analysis?.answers },
      });
      router.dismissTo('/');
      router.push(`/resume/${id}`);
    });

  if (!aiAllowed) {
    return (
      <Screen>
        <AiPermission />
      </Screen>
    );
  }
  return (
    <Screen>
      <T>Upload a long CV and we&apos;ll turn it into a short resume, using only what&apos;s in it.</T>
      <Button
        title={cv ? cv.name : 'Upload a PDF or Word file'}
        variant="secondary"
        onPress={() => void chooseFile()}
        busy={busy === 'file'}
      />
      <Field
        label="Job you're applying for (optional)"
        placeholder="Junior data analyst"
        value={targetRole}
        onChangeText={setTargetRole}
        maxLength={150}
      />
      {!analysis && <ErrorText>{error}</ErrorText>}
      <Button
        title={busy === 'analyze' ? 'Reading your CV…' : analysis ? 'Read it again' : 'Read my CV'}
        variant={analysis ? 'secondary' : 'primary'}
        onPress={() => void analyze()}
        busy={busy === 'analyze'}
        disabled={!cv || busy !== null}
      />
      {analysis && (
        <>
          <Points title="Keep" points={analysis.keep} />
          <Points title="Leave off" points={analysis.cut} />
          <Points
            title="Worth adding"
            note="These weren't in your CV. Add them yourself if they apply."
            points={analysis.missing.map((point) => ({ point, reason: '' }))}
          />
          <T kind="bold">Pick a look</T>
          <Choice options={FORMATS} value={format} onChange={setFormat} />
          <Field label="Resume name" value={title} onChangeText={setTitle} maxLength={150} />
          <ErrorText>{error}</ErrorText>
          <Button title="Create my resume" onPress={() => void create()} busy={busy === 'create'} />
        </>
      )}
    </Screen>
  );
}

function Points({ title, note, points }: { title: string; note?: string; points: Point[] }) {
  if (points.length === 0) return null;
  return (
    <Card>
      <T kind="heading">{title}</T>
      {note && <T kind="small">{note}</T>}
      {points.map((p, i) => (
        <T key={i}>
          <T kind="bold">{p.point}</T>
          {p.reason ? `\n${p.reason}` : ''}
        </T>
      ))}
    </Card>
  );
}
