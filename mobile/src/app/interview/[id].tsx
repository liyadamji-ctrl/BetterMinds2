import type { CameraMetrics, InterviewQuestion, InterviewReport as Report } from '@interview/types';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Alert } from 'react-native';

import { AiPermission } from '@/components/AiPermission';
import { InterviewCamera, type InterviewCameraHandle } from '@/components/InterviewCamera';
import { AnswerFeedback, InterviewReport } from '@/components/InterviewReport';
import { Button, Card, Choice, ErrorText, Field, Pending, Screen, T } from '@/components/ui';
import { api, messageOf } from '@/lib/api';
import { useSession } from '@/lib/session';
import { useSpeech } from '@/lib/useSpeech';

type Interview = {
  id: string;
  jobTitle: string;
  companyName: string | null;
  questions: InterviewQuestion[];
  report: Report | null;
};

export default function InterviewScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { aiAllowed } = useSession();
  const [interview, setInterview] = useState<Interview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [answering, setAnswering] = useState(false); // hides Delete, so it can't be hit mid-answer

  // Loaded once, not on every visit, so coming back never interrupts an answer.
  async function load() {
    setError(null);
    try {
      setInterview((await api<{ interview: Interview }>(`/api/interview/sessions/${id}`)).interview);
    } catch (e) {
      setError(messageOf(e));
    }
  }
  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  function remove() {
    Alert.alert('Delete this interview?', "Your answers and report are deleted too. This can't be undone.", [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () =>
          void api(`/api/interview/sessions/${id}`, { method: 'DELETE' })
            .then(() => router.back())
            .catch((e: unknown) => setError(messageOf(e))),
      },
    ]);
  }

  return (
    <Screen>
      <Stack.Screen options={{ title: interview?.jobTitle ?? '' }} />
      {!interview ? (
        <Pending error={error} onRetry={() => void load()} />
      ) : (
        <>
          {interview.report ? (
            <InterviewReport report={interview.report} questions={interview.questions} />
          ) : aiAllowed ? (
            <Room
              id={id}
              questions={interview.questions}
              onAnswered={(q) =>
                setInterview({ ...interview, questions: interview.questions.map((x) => (x.id === q.id ? q : x)) })
              }
              onAnswering={setAnswering}
              onReport={(report) => setInterview({ ...interview, report })}
            />
          ) : (
            <AiPermission />
          )}
          <ErrorText>{error}</ErrorText>
          {!(answering && !interview.report) && (
            <Button title="Delete interview" variant="danger" onPress={remove} />
          )}
        </>
      )}
    </Screen>
  );
}

type Phase = 'ready' | 'listening' | 'stopping' | 'review' | 'scoring' | 'feedback';

const FEELINGS = ['Not at all', 'A little', 'Somewhat', 'Confident', 'Very'].map((label, i) => ({
  value: String(i + 1),
  label,
}));

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/** Goes through the questions one at a time: answer, check the words, see feedback. */
function Room({
  id,
  questions,
  onAnswered,
  onAnswering,
  onReport,
}: {
  id: string;
  questions: InterviewQuestion[];
  onAnswered: (question: InterviewQuestion) => void;
  onAnswering: (answering: boolean) => void;
  onReport: (report: Report) => void;
}) {
  const firstOpen = questions.findIndex((q) => !q.analysis);
  const [index, setIndex] = useState(firstOpen === -1 ? questions.length - 1 : firstOpen);
  const [phase, setPhase] = useState<Phase>(firstOpen === -1 ? 'feedback' : 'ready');
  const [answer, setAnswer] = useState('');
  const [feeling, setFeeling] = useState('');
  const [seconds, setSeconds] = useState(0);
  const [finishing, setFinishing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [camera, setCamera] = useState<'off' | 'starting' | 'on' | 'failed'>('off');

  const speech = useSpeech();
  const cameraView = useRef<InterviewCameraHandle>(null);
  const startedAt = useRef(0);
  const spoken = useRef<{ durationSec: number; camera: CameraMetrics | null }>({ durationSec: 0, camera: null });

  const question = questions[index];
  const answered = questions.filter((q) => q.analysis).length;
  const last = index === questions.length - 1;

  useEffect(() => {
    if (phase !== 'listening') return;
    const tick = setInterval(() => setSeconds(Math.round((Date.now() - startedAt.current) / 1000)), 500);
    // Stops the screen from locking mid-answer. Not worth interrupting anyone if it fails.
    activateKeepAwakeAsync('interview').catch(() => {});
    return () => {
      clearInterval(tick);
      deactivateKeepAwake('interview').catch(() => {});
    };
  }, [phase]);

  useEffect(() => onAnswering(phase !== 'ready' && phase !== 'feedback'), [phase, onAnswering]);

  async function listen() {
    setError(null);
    if (!(await speech.start())) return;
    setSeconds(0);
    startedAt.current = Date.now();
    cameraView.current?.start();
    setPhase('listening');
  }

  async function stopListening() {
    const durationSec = Math.round((Date.now() - startedAt.current) / 1000);
    setPhase('stopping');
    const [words, metrics] = await Promise.all([speech.stop(), cameraView.current?.stop() ?? null]);
    spoken.current = { durationSec, camera: metrics };
    setAnswer(words);
    setPhase('review');
  }

  function type() {
    setError(null);
    spoken.current = { durationSec: 0, camera: null };
    setAnswer('');
    setPhase('review');
  }

  async function submit() {
    setPhase('scoring');
    setError(null);
    try {
      const { question: scored } = await api<{ question: InterviewQuestion }>(`/api/interview/sessions/${id}/answer`, {
        method: 'POST',
        body: {
          questionId: question.id,
          transcript: answer.trim(),
          ...spoken.current,
          selfConfidence: feeling ? Number(feeling) : null,
        },
      });
      onAnswered(scored);
      setPhase('feedback');
    } catch (e) {
      setError(messageOf(e));
      setPhase('review');
    }
  }

  function next() {
    setIndex(index + 1);
    setAnswer('');
    setFeeling('');
    setPhase('ready');
  }

  async function finish() {
    setFinishing(true);
    setError(null);
    try {
      const { report } = await api<{ report: Report }>(`/api/interview/sessions/${id}/finish`, { method: 'POST' });
      onReport(report);
    } catch (e) {
      setError(messageOf(e));
      setFinishing(false);
    }
  }

  const speaking = phase === 'listening' || phase === 'stopping';
  return (
    <>
      <T kind="small">{`Question ${index + 1} of ${questions.length}`}</T>
      <T kind="heading">{question.question}</T>
      {(camera === 'starting' || camera === 'on') && (
        <InterviewCamera ref={cameraView} onReady={() => setCamera('on')} onFailed={() => setCamera('failed')} />
      )}

      {phase === 'ready' && (
        <>
          <T>Answer out loud, like it&apos;s the real thing. Aim for one to two minutes.</T>
          <Button title="Start answering" onPress={() => void listen()} disabled={camera === 'starting'} />
          <Button title="Type instead" variant="secondary" onPress={type} />
          <Button
            title={camera === 'on' || camera === 'starting' ? 'Turn camera off' : 'Turn camera on'}
            variant="secondary"
            onPress={() => setCamera(camera === 'on' || camera === 'starting' ? 'off' : 'starting')}
          />
          <T kind="small">
            {camera === 'failed'
              ? "The camera couldn't start. You can keep going without it, or allow it in Settings."
              : 'The camera is optional. It estimates eye contact on your iPhone, and no video is saved or sent.'}
          </T>
        </>
      )}

      {speaking && (
        <Card>
          <T kind="bold">{phase === 'listening' ? `Listening ${clock(seconds)}` : 'Finishing…'}</T>
          <T>{speech.text || 'Start speaking.'}</T>
          <Button title="I'm done" onPress={() => void stopListening()} busy={phase === 'stopping'} />
        </Card>
      )}
      {(phase === 'ready' || speaking) && <ErrorText>{speech.error}</ErrorText>}

      {(phase === 'review' || phase === 'scoring') && (
        <>
          <Field
            label="Your answer"
            hint={spoken.current.durationSec > 0 ? 'Fix any words we misheard' : undefined}
            value={answer}
            onChangeText={setAnswer}
            multiline
            maxLength={8000}
            editable={phase === 'review'}
          />
          <T kind="bold">How confident did you feel? (optional)</T>
          <Choice options={FEELINGS} value={feeling} onChange={(v) => setFeeling(v === feeling ? '' : v)} />
          <ErrorText>{error}</ErrorText>
          <Button
            title={phase === 'scoring' ? 'Scoring your answer…' : 'Get feedback'}
            onPress={() => void submit()}
            busy={phase === 'scoring'}
            disabled={answer.trim().length < 5}
          />
          <Button
            title="Start this answer over"
            variant="secondary"
            onPress={() => setPhase('ready')}
            disabled={phase === 'scoring'}
          />
        </>
      )}

      {phase === 'feedback' && (
        <>
          <AnswerFeedback question={question} />
          <ErrorText>{error}</ErrorText>
          {!last && <Button title="Next question" onPress={next} disabled={finishing} />}
        </>
      )}

      {answered > 0 && (phase === 'feedback' || phase === 'ready') && (
        <Button
          title={finishing ? 'Writing your report…' : last ? 'See my report' : 'End early and see my report'}
          variant={last && phase === 'feedback' ? 'primary' : 'secondary'}
          onPress={() => void finish()}
          busy={finishing}
        />
      )}
      {phase === 'ready' && <ErrorText>{error}</ErrorText>}
    </>
  );
}
