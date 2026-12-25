import { perceivedConfidence } from '@features/interview/lib/scoring';
import type { CameraMetrics, InterviewQuestion, InterviewReport as Report } from '@features/interview/types';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { TextInput, View } from 'react-native';

import { useAskAi } from '@/components/AiPermission';
import { InterviewCamera, type InterviewCameraHandle } from '@/components/InterviewCamera';
import { answerFacts, InterviewReport, Tip } from '@/components/InterviewReport';
import { Page } from '@/components/Shell';
import { Bullets, Button, Card, Chip, Col, ErrorText, Eyebrow, Panel, Pending, Row, T } from '@/components/ui';
import { api } from '@/lib/api';
import { fonts, useColors } from '@/lib/theme';
import { useSpeech } from '@/lib/useSpeech';
import { useTask } from '@/lib/useTask';

type Interview = {
  id: string;
  jobTitle: string;
  companyName: string | null;
  questions: InterviewQuestion[];
  report: Report | null;
};

export default function InterviewScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [interview, setInterview] = useState<Interview | null>(null);
  const { error, run } = useTask<'load'>();

  // Loaded once, not on every visit, so coming back never interrupts an answer.
  const load = () =>
    run('load', async () => {
      setInterview((await api<{ interview: Interview }>(`/api/interview/sessions/${id}`)).interview);
    });
  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (!interview) {
    return (
      <Page>
        <Pending error={error} onRetry={() => void load()} />
      </Page>
    );
  }
  const { jobTitle, companyName, questions, report } = interview;
  return (
    <Page>
      <T kind="title">{companyName ? `${jobTitle} at ${companyName}` : jobTitle}</T>
      {report ? (
        <>
          <InterviewReport report={report} questions={questions} />
          <Row gap={12}>
            <Button title="Practice Again" onPress={() => router.push('/interview/new')} />
            <Button title="All Sessions" variant="secondary" onPress={() => router.push('/interview')} />
          </Row>
        </>
      ) : (
        <Room
          id={id}
          jobTitle={jobTitle}
          questions={questions}
          onAnswered={(q) => setInterview({ ...interview, questions: questions.map((x) => (x.id === q.id ? q : x)) })}
          onReport={(next) => setInterview({ ...interview, report: next })}
        />
      )}
    </Page>
  );
}

type Phase = 'idle' | 'recording' | 'stopping' | 'edit' | 'analyzing' | 'feedback';

const FEELINGS = ['Not at all', 'A little', 'Somewhat', 'Confident', 'Very confident'];

type RoomProps = {
  id: string;
  jobTitle: string;
  questions: InterviewQuestion[];
  onAnswered: (question: InterviewQuestion) => void;
  onReport: (report: Report) => void;
};

/** Goes through the questions one at a time: answer, check the words, see feedback. */
function Room({ id, jobTitle, questions, onAnswered, onReport }: RoomProps) {
  const c = useColors();
  const askAi = useAskAi();
  const firstOpen = questions.findIndex((q) => !q.analysis);
  const [index, setIndex] = useState(firstOpen === -1 ? questions.length - 1 : firstOpen);
  const [phase, setPhase] = useState<Phase>(firstOpen === -1 ? 'feedback' : 'idle');
  const [typing, setTyping] = useState(false);
  const [answer, setAnswer] = useState('');
  const [feeling, setFeeling] = useState<number | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [camera, setCamera] = useState<'off' | 'loading' | 'on' | 'failed'>('off');
  const { busy, error, setError, run } = useTask<'answer' | 'finish'>();

  const speech = useSpeech();
  const cameraView = useRef<InterviewCameraHandle>(null);
  const startedAt = useRef(0);
  const [spoken, setSpoken] = useState<{ durationSec: number; camera: CameraMetrics | null }>({ durationSec: 0, camera: null });

  const question = questions[index];
  const answered = questions.filter((q) => q.analysis).length;
  const allAnswered = answered === questions.length;
  const recording = phase === 'recording' || phase === 'stopping';
  const finishing = busy === 'finish';

  useEffect(() => {
    if (phase !== 'recording') return;
    const tick = setInterval(() => setSeconds(Math.round((Date.now() - startedAt.current) / 1000)), 500);
    // Stops the screen from locking mid-answer. Not worth interrupting anyone if it fails.
    activateKeepAwakeAsync('interview').catch(() => {});
    return () => {
      clearInterval(tick);
      deactivateKeepAwake('interview').catch(() => {});
    };
  }, [phase]);

  async function startRecording() {
    setError(null);
    if (!(await speech.start())) return;
    setSeconds(0);
    setFeeling(null);
    startedAt.current = Date.now();
    cameraView.current?.start();
    setPhase('recording');
  }

  async function stopRecording() {
    const durationSec = Math.round((Date.now() - startedAt.current) / 1000);
    setPhase('stopping');
    const [words, metrics] = await Promise.all([speech.stop(), cameraView.current?.stop() ?? null]);
    setSpoken({ durationSec, camera: metrics });
    setAnswer(words);
    setPhase('edit');
  }

  function startTyping() {
    setError(null);
    setSpoken({ durationSec: 0, camera: null });
    setAnswer('');
    setFeeling(null);
    setPhase('edit');
  }

  async function submit() {
    if (!(await askAi())) return;
    setPhase('analyzing');
    let scored = false;
    await run('answer', async () => {
      const result = await api<{ question: InterviewQuestion }>(`/api/interview/sessions/${id}/answer`, {
        method: 'POST',
        body: { questionId: question.id, transcript: answer.trim(), ...spoken, selfConfidence: feeling },
      });
      onAnswered(result.question);
      scored = true;
    });
    setPhase(scored ? 'feedback' : 'edit');
  }

  async function finish() {
    if (!(await askAi())) return;
    await run('finish', async () => {
      const { report } = await api<{ report: Report }>(`/api/interview/sessions/${id}/finish`, { method: 'POST' });
      onReport(report);
    });
  }

  function next() {
    setIndex(index + 1);
    setAnswer('');
    setPhase('idle');
  }

  return (
    <>
      <Col gap={20}>
        <Col gap={8}>
          <Eyebrow>{`${jobTitle} · Question ${index + 1} of ${questions.length} · ${answered} answered`}</Eyebrow>
          <View style={{ height: 6, borderRadius: 4, overflow: 'hidden', backgroundColor: c.line }}>
            <View style={{ height: 6, width: `${(answered / questions.length) * 100}%`, backgroundColor: c.brand }} />
          </View>
        </Col>

        <Card gap={4}>
          <Eyebrow color="brand">{question.category}</Eyebrow>
          <T kind="xl" header>
            {question.question}
          </T>
        </Card>

        {phase === 'idle' && (
          <Card padding={20} gap={12}>
            <T color="muted">
              {typing
                ? 'Typing mode. Write your answer as you would say it.'
                : 'Press record and answer out loud as if in a real interview. Aim for one to two minutes.'}
            </T>
            <Row gap={12}>
              {typing ? (
                <Button title="Write My Answer" onPress={startTyping} />
              ) : (
                <Button title="Start Answering" onPress={() => void startRecording()} disabled={camera === 'loading'} />
              )}
              <Button title={typing ? 'Use voice' : 'Type instead'} variant="ghost" onPress={() => setTyping(!typing)} />
            </Row>
            <ErrorText>{speech.error}</ErrorText>
          </Card>
        )}

        {recording && (
          <Panel bg="dangerSoft" gap={12}>
            <Row gap={8}>
              <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: c.poor }} />
              <T weight="medium" color="poor">
                {phase === 'recording' ? `Recording… ${seconds}s` : 'Finishing…'}
              </T>
            </Row>
            <T style={{ minHeight: 48 }}>{speech.text || 'Listening… start speaking.'}</T>
            <ErrorText>{speech.error}</ErrorText>
            <Row>
              <Button title="Stop and review" onPress={() => void stopRecording()} disabled={phase === 'stopping'} />
            </Row>
          </Panel>
        )}

        {(phase === 'edit' || phase === 'analyzing') && (
          <Card padding={20} gap={12}>
            <T weight="medium">
              Your answer
              {spoken.durationSec > 0 && <T color="muted"> (transcribed, fix any mistakes)</T>}
            </T>
            <TextInput
              accessibilityLabel="Your answer"
              placeholder="Type your answer here"
              placeholderTextColor={c.placeholder}
              value={answer}
              onChangeText={setAnswer}
              editable={phase === 'edit'}
              multiline
              maxLength={8000}
              style={{
                minHeight: 160,
                borderWidth: 1,
                borderColor: c.lineStrong,
                borderRadius: 14,
                paddingHorizontal: 12,
                paddingVertical: 8,
                fontFamily: fonts.regular,
                fontSize: 14,
                lineHeight: 20,
                color: c.ink,
                textAlignVertical: 'top',
              }}
            />
            <Col gap={8}>
              <T weight="medium">
                How confident did you feel? <T color="muted">(optional)</T>
              </T>
              <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {FEELINGS.map((label, i) => (
                  <Chip
                    key={label}
                    role="radio"
                    label={`${i + 1} · ${label}`}
                    selected={feeling === i + 1}
                    onPress={() => setFeeling(feeling === i + 1 ? null : i + 1)}
                    disabled={phase === 'analyzing'}
                  />
                ))}
              </View>
            </Col>
            <ErrorText>{error}</ErrorText>
            <Row gap={12}>
              <Button
                title={phase === 'analyzing' ? 'Analyzing your answer…' : 'Submit answer'}
                onPress={() => void submit()}
                disabled={phase === 'analyzing' || answer.trim().length < 5}
              />
              {phase === 'edit' && <Button title="Redo" variant="ghost" onPress={() => setPhase('idle')} />}
            </Row>
          </Card>
        )}

        {phase === 'feedback' && (
          <Card padding={20} gap={16}>
            <Feedback question={question} />
            <ErrorText>{error}</ErrorText>
            <Row>
              {allAnswered ? (
                <Button
                  title={finishing ? 'Building your report…' : 'Finish and see my report'}
                  onPress={() => void finish()}
                  disabled={finishing}
                />
              ) : (
                <Button title="Next Question" onPress={next} disabled={finishing} />
              )}
            </Row>
          </Card>
        )}
      </Col>

      <Col gap={12}>
        <View
          style={{
            aspectRatio: 4 / 3,
            borderRadius: 22,
            borderWidth: 1,
            borderColor: c.line,
            overflow: 'hidden',
            backgroundColor: '#1c2733',
            justifyContent: 'center',
          }}>
          {camera === 'loading' || camera === 'on' ? (
            <InterviewCamera ref={cameraView} onReady={() => setCamera('on')} onFailed={() => setCamera('failed')} />
          ) : (
            <T kind="xs" style={{ textAlign: 'center', color: '#a6b1bd' }}>
              Camera off
            </T>
          )}
        </View>
        <Button
          title={camera === 'loading' ? 'Starting camera…' : camera === 'on' ? 'Turn camera off' : 'Turn camera on'}
          variant="secondary"
          onPress={() => setCamera(camera === 'on' ? 'off' : 'loading')}
          disabled={camera === 'loading' || recording}
        />
        <T kind="xs" color="muted">
          Optional. Video is analyzed on your iPhone to estimate eye contact and head steadiness; it is never uploaded or
          saved.
        </T>
        {camera === 'failed' && (
          <T kind="xs" color="warning">
            Couldn’t start the camera or face analysis. You can continue without it, or allow the camera in Settings;
            scores will use your answers only.
          </T>
        )}
        {answered > 0 && !allAnswered && (phase === 'idle' || phase === 'feedback') && (
          <Button
            title={finishing ? 'Building report…' : 'End early and see report'}
            variant="ghost"
            onPress={() => void finish()}
            disabled={finishing}
          />
        )}
        {phase === 'idle' && <ErrorText>{error}</ErrorText>}
      </Col>
    </>
  );
}

function Feedback({ question }: { question: InterviewQuestion }) {
  const { analysis, selfConfidence } = question;
  if (!analysis) return null;
  const perceived = perceivedConfidence(question);
  const scores = [
    ['Content', analysis.contentScore],
    ['Delivery', analysis.deliveryScore],
    ['Camera', analysis.cameraScore],
  ] as const;
  const lists = [
    ['What Worked', analysis.strengths],
    ['To Improve', analysis.improvements],
  ] as const;
  return (
    <>
      <Row gap={16}>
        {scores.map(
          ([label, score]) =>
            score !== null && (
              <View key={label}>
                <Eyebrow>{label}</Eyebrow>
                <T kind="title">{score}</T>
              </View>
            ),
        )}
      </Row>
      {perceived !== null && (
        <T>
          <T weight="medium">Confidence: </T>
          {typeof selfConfidence === 'number' && `you felt ${selfConfidence}/5, `}
          you came across at {perceived}/100.
        </T>
      )}
      <T kind="xs" color="muted">
        {answerFacts(question)}
      </T>
      {lists.map(
        ([title, items]) =>
          items.length > 0 && (
            <Col key={title} gap={4}>
              <T weight="medium">{title}</T>
              <Bullets items={items} />
            </Col>
          ),
      )}
      {analysis.betterAnswerTip !== '' && <Tip>{analysis.betterAnswerTip}</Tip>}
      {question.lookFor !== '' && (
        <T color="muted">
          <T weight="medium" color="muted">
            A strong answer covers:{' '}
          </T>
          {question.lookFor}
        </T>
      )}
    </>
  );
}
