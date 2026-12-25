import { useState } from 'react';
import { View } from 'react-native';

import { useAskAi } from '@/components/AiPermission';
import { Page } from '@/components/Shell';
import {
  Badge,
  Bullets,
  Button,
  Card,
  Col,
  ErrorText,
  Field,
  ListCard,
  PageTitle,
  Pending,
  Row,
  T,
} from '@/components/ui';
import { api } from '@/lib/api';
import { pickDocument, type PickedDocument } from '@/lib/pickDocument';
import { useColors } from '@/lib/theme';
import { formatDate, type AnalysisResult, type AnalysisSummary } from '@/lib/types';
import { useApi } from '@/lib/useApi';
import { useTask } from '@/lib/useTask';

type Shown = { title: string; result: AnalysisResult };

export default function Analyzer() {
  const askAi = useAskAi();
  const history = useApi<{ analyses: AnalysisSummary[] }>('/api/resume-analyses');
  const [file, setFile] = useState<PickedDocument | null>(null);
  const [jobTitle, setJobTitle] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [shown, setShown] = useState<Shown | null>(null);
  const [reading, setReading] = useState(false);
  const upload = useTask<'file'>();
  const { busy, error, setError, run } = useTask<string>();

  const chooseFile = () =>
    upload.run('file', async () => {
      try {
        const picked = await pickDocument(() => setReading(true));
        if (picked) setFile(picked);
      } finally {
        setReading(false);
      }
    });

  async function analyze() {
    const title = jobTitle.trim();
    if (!file) return;
    if (!title) return setError("Enter the job you're analyzing against.");
    if (!(await askAi())) return;
    await run('analyze', async () => {
      const { result } = await api<{ id: string; result: AnalysisResult }>('/api/resume-analyses', {
        method: 'POST',
        body: {
          fileName: file.name,
          jobTitle: title,
          jobDescription: jobDescription.trim() || undefined,
          resumeText: file.text,
        },
      });
      setShown({ title, result });
      await history.reload();
    });
  }

  const view = (item: AnalysisSummary) =>
    run(item.id, async () => {
      const { analysis } = await api<{ analysis: { jobTitle: string; result: AnalysisResult } }>(
        `/api/resume-analyses/${item.id}`,
      );
      setShown({ title: analysis.jobTitle, result: analysis.result });
    });

  const remove = (item: AnalysisSummary) =>
    run('delete', async () => {
      await api(`/api/resume-analyses/${item.id}`, { method: 'DELETE' });
      await history.reload();
    });

  return (
    <Page gap={32} onRefresh={history.reload}>
      <PageTitle
        title="Analyze Your Resume"
        description="Upload a resume and tell us the job you’re targeting — we’ll score the match and give you feedback to improve."
        size="base"
      />

      <Card gap={16}>
        <T kind="base" weight="semibold" header>
          1. Upload your resume
        </T>
        <Col gap={12}>
          <Row gap={16}>
            <Button title="Choose File" square onPress={() => void chooseFile()} disabled={upload.busy !== null} />
            <T style={{ flexShrink: 1 }} numberOfLines={1}>
              {file ? file.name : 'No file chosen'}
            </T>
          </Row>
          <T kind="xs" color="muted">
            PDF, DOCX, or TXT — up to 8MB.
          </T>
          {reading && <T color="muted">Reading your file…</T>}
          <ErrorText>{upload.error}</ErrorText>
          {file && !upload.busy && !upload.error && (
            <T color="success">
              Loaded {file.name} ({file.text.length.toLocaleString()} characters).
            </T>
          )}
        </Col>
      </Card>

      <Card gap={16}>
        <T kind="base" weight="semibold" header>
          2. Which job is this for?
        </T>
        <Field
          label="Job Title"
          placeholder="e.g. Senior Backend Engineer"
          value={jobTitle}
          onChangeText={setJobTitle}
          maxLength={200}
        />
        <Field
          label="Job Description (optional — the analysis is stronger with it)"
          placeholder="Paste the job posting or key requirements here…"
          value={jobDescription}
          onChangeText={setJobDescription}
          multiline
          maxLength={20000}
        />
      </Card>

      <ErrorText>{error}</ErrorText>
      <Button
        title={busy === 'analyze' ? 'Analyzing…' : 'Analyze my resume'}
        onPress={() => void analyze()}
        disabled={busy === 'analyze' || !file || upload.busy !== null}
      />

      {shown && <Result {...shown} />}

      <Col gap={12}>
        <T kind="base" weight="semibold" header>
          Past Analyses
        </T>
        {!history.data ? (
          <Pending error={history.error} onRetry={() => void history.reload()} />
        ) : history.data.analyses.length === 0 ? (
          <T color="muted">No analyses yet.</T>
        ) : (
          <ListCard>
            {history.data.analyses.map((item) => (
              <Row key={item.id} gap={12} style={{ paddingHorizontal: 20, paddingVertical: 12 }}>
                <View style={{ flex: 1 }}>
                  <T weight="medium">{item.jobTitle}</T>
                  <T kind="xs" color="muted">
                    {item.fileName ?? 'resume'} · {formatDate(item.createdAt)}
                  </T>
                </View>
                <ScoreBadge score={item.matchScore} />
                <Button
                  title={busy === item.id ? 'Loading…' : 'View'}
                  variant="secondary"
                  onPress={() => void view(item)}
                  disabled={busy === item.id}
                />
                <Button title="Delete" variant="ghost" onPress={() => void remove(item)} />
              </Row>
            ))}
          </ListCard>
        )}
      </Col>
    </Page>
  );
}

function ScoreBadge({ score }: { score: number | null }) {
  if (score === null) return null;
  return <Badge small tone={score >= 75 ? 'success' : score >= 50 ? 'warning' : 'danger'}>{`${score}/100`}</Badge>;
}

function Result({ title, result }: Shown) {
  const c = useColors();
  const lists = [
    ['Strengths', result.strengths],
    ['Gaps', result.gaps],
    ['Feedback', result.suggestions],
  ] as const;
  const none = <T color="muted">None noted.</T>;
  return (
    <Card gap={24}>
      <Row gap={12} style={{ justifyContent: 'space-between' }}>
        <T kind="base" weight="semibold" header style={{ flex: 1 }}>
          Match for “{title}”
        </T>
        <ScoreBadge score={result.matchScore} />
      </Row>
      <T>{result.summary}</T>
      {lists.map(([heading, items]) => (
        <Col key={heading} gap={8}>
          <T weight="semibold" header>
            {heading}
          </T>
          {items.length === 0 ? none : <Bullets items={items} />}
        </Col>
      ))}
      <Col gap={8}>
        <T weight="semibold" header>
          Missing Keywords
        </T>
        {result.missingKeywords.length === 0 ? (
          none
        ) : (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            {result.missingKeywords.map((keyword, i) => (
              <View key={i} style={{ borderRadius: 999, backgroundColor: c.sunken, paddingHorizontal: 10, paddingVertical: 2 }}>
                <T kind="xs">{keyword}</T>
              </View>
            ))}
          </View>
        )}
      </Col>
    </Card>
  );
}
