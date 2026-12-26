import { resumeFormats, type ResumeAnswers } from '@features/resume-builder/formats';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { useAskAi } from '@/components/AiPermission';
import { DocumentPreview } from '@/components/DocumentEditor';
import { Page } from '@/components/Shell';
import { Bullets, Button, Card, Col, ErrorText, Field, PageTitle, Panel, Row, T } from '@/components/ui';
import { api } from '@/lib/api';
import { pickDocument, type PickedDocument } from '@/lib/pickDocument';
import { useColors } from '@/lib/theme';
import { useTask } from '@/lib/useTask';

type Point = { point: string; reason: string };
type CvAnalysis = { keep: Point[]; cut: Point[]; missing: string[]; answers: ResumeAnswers };

export default function FromCv() {
  const c = useColors();
  const askAi = useAskAi();
  const [cv, setCv] = useState<PickedDocument | null>(null);
  const [reading, setReading] = useState(false);
  const [targetRole, setTargetRole] = useState('');
  const [analysis, setAnalysis] = useState<CvAnalysis | null>(null);
  const [format, setFormat] = useState(resumeFormats[0].id);
  const [title, setTitle] = useState('My resume');
  const { busy, error, run } = useTask<'file' | 'analyze' | 'create'>();

  const chooseFile = () =>
    run('file', async () => {
      try {
        const picked = await pickDocument(() => setReading(true));
        if (picked) setCv(picked);
      } finally {
        setReading(false);
      }
    });

  async function analyze() {
    if (!(await askAi())) return;
    await run('analyze', async () => {
      const result = await api<CvAnalysis>('/api/cv-to-resume/analyze', {
        method: 'POST',
        body: { cvText: cv?.text, targetRole: targetRole.trim() || undefined },
      });
      setAnalysis(result);
      const { personal } = result.answers;
      if (personal && !Array.isArray(personal) && personal.fullName) setTitle(`${personal.fullName} — resume`);
    });
  }

  const create = () =>
    run('create', async () => {
      const { id } = await api<{ id: string }>('/api/resumes', {
        method: 'POST',
        body: { format, title: title.trim() || 'My resume', answers: analysis?.answers },
      });
      router.replace(`/resume-builder/edit/${id}`);
    });

  return (
    <Page>
      <PageTitle
        title="Turn your CV into a resume"
        description="Upload your CV and we’ll show what to keep and what to cut, then build a resume from it in the template you choose."
        size="sm"
      />
      <Col gap={32}>
        <Card padding={20} gap={16}>
          <Col gap={6}>
            <T weight="medium">Your CV (PDF, DOCX or TXT)</T>
            <Row gap={12} style={{ flexWrap: 'wrap' }}>
              <Button
                title={cv ? 'Change file' : 'Upload your CV'}
                variant="secondary"
                onPress={() => void chooseFile()}
                disabled={busy !== null}
              />
              <T color="muted" style={{ flexShrink: 1 }}>
                {reading ? 'Reading your file…' : cv ? cv.name : 'No file chosen yet'}
              </T>
            </Row>
            <T kind="xs" color="muted">
              We read the text in your file and don’t keep the file itself.
            </T>
          </Col>
          <Field
            label="Job You're Applying For (optional)"
            placeholder="e.g. junior data analyst"
            value={targetRole}
            onChangeText={setTargetRole}
            maxLength={150}
          />
          <ErrorText>{analysis ? null : error}</ErrorText>
          <Row>
            <Button
              title={busy === 'analyze' ? 'Analyzing your CV…' : analysis ? 'Analyze again' : 'Analyze my CV'}
              onPress={() => void analyze()}
              disabled={!cv || busy !== null}
            />
          </Row>
        </Card>

        {analysis && (
          <>
            <Col gap={16}>
              <Points title="Keep on Your Resume" bg="successSoft" points={analysis.keep} />
              <Points title="Leave Off Your Resume" bg="dangerSoft" points={analysis.cut} />
            </Col>
            {analysis.missing.length > 0 && (
              <Panel bg="warningSoft" gap={8}>
                <T kind="base" weight="semibold" header>
                  Worth Adding
                </T>
                <Bullets items={analysis.missing} />
                <T kind="xs" color="muted">
                  We only used what is in your CV — add these yourself in the editor if they apply.
                </T>
              </Panel>
            )}
            <Col gap={16}>
              <T kind="lg" header>
                Pick a Template
              </T>
              {resumeFormats.map((f) => {
                const on = f.id === format;
                return (
                  <Pressable
                    key={f.id}
                    accessibilityRole="radio"
                    accessibilityLabel={f.name}
                    accessibilityState={{ checked: on }}
                    onPress={() => setFormat(f.id)}
                    style={{
                      gap: 8,
                      borderRadius: 22,
                      borderWidth: 1,
                      borderColor: on ? c.brand : c.line,
                      backgroundColor: c.card,
                      padding: 12,
                      boxShadow: on ? `0 0 0 2px ${c.sky}` : undefined,
                    }}>
                    <View
                      style={{ height: 224, overflow: 'hidden', borderRadius: 4, borderWidth: 1, borderColor: c.line, backgroundColor: '#ffffff' }}>
                      <DocumentPreview html={f.render(analysis.answers)} pageWidth={720} scale={0.38} padding={0} />
                    </View>
                    <T kind="base" weight="medium">
                      {f.name}
                    </T>
                    <T kind="xs" color="muted">
                      {f.description}
                    </T>
                  </Pressable>
                );
              })}
              <Field label="Resume Title" value={title} onChangeText={setTitle} maxLength={150} />
              <ErrorText>{error}</ErrorText>
              <Row>
                <Button
                  title={busy === 'create' ? 'Creating…' : 'Create my resume'}
                  onPress={() => void create()}
                  disabled={busy !== null}
                />
              </Row>
            </Col>
          </>
        )}
      </Col>
    </Page>
  );
}

function Points({ title, bg, points }: { title: string; bg: 'successSoft' | 'dangerSoft'; points: Point[] }) {
  return (
    <Panel bg={bg}>
      <T kind="base" weight="semibold" header>
        {title}
      </T>
      {points.length === 0 ? (
        <T color="muted" style={{ marginTop: 8 }}>
          Nothing flagged.
        </T>
      ) : (
        <Col gap={12} style={{ marginTop: 8 }}>
          {points.map((p, i) => (
            <View key={i}>
              <T weight="medium">{p.point}</T>
              {p.reason !== '' && <T color="muted">{p.reason}</T>}
            </View>
          ))}
        </Col>
      )}
    </Panel>
  );
}
