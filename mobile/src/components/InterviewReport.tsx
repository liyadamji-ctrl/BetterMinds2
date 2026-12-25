import { confidenceSummary, scoreLabel } from '@interview/lib/scoring';
import type { InterviewQuestion, InterviewReport as Report } from '@interview/types';
import { View } from 'react-native';

import { Badge, BulletCard, Card, T, type Tone } from './ui';

const toneOf = (score: number): Tone => (score >= 70 ? 'success' : score >= 55 ? 'warning' : 'danger');

const VERDICTS = {
  'felt-more': 'You felt more confident than you came across. Slow down a little and cut filler words.',
  'sounded-more': 'You came across more confident than you felt, so trust your preparation.',
  aligned: 'How confident you felt matches how you came across.',
};

function Score({ label, score }: { label: string; score: number | null }) {
  if (score === null) return null;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <T>{label}</T>
      <Badge tone={toneOf(score)}>{`${score}/100`}</Badge>
    </View>
  );
}

/** Feedback on one answer. Used right after answering and again in the report. */
export function AnswerFeedback({ question }: { question: InterviewQuestion }) {
  const { analysis, camera } = question;
  if (!analysis) return null;
  const fillers = question.fillerCount ?? 0;
  const facts = [
    question.wordsPerMinute !== null && `${question.wordsPerMinute} words a minute`,
    `${fillers} filler ${fillers === 1 ? 'word' : 'words'}`,
    // Without a score there were too few frames for the number to mean anything.
    camera && analysis.cameraScore !== null && `${camera.eyeContactPct}% eye contact`,
  ];
  return (
    <>
      <Card>
        <Score label="What you said" score={analysis.contentScore} />
        <Score label="How you said it" score={analysis.deliveryScore} />
        <Score label="On camera" score={analysis.cameraScore} />
        <T kind="small">{facts.filter(Boolean).join(' · ')}</T>
      </Card>
      <BulletCard title="What worked" items={analysis.strengths} />
      <BulletCard title="What to improve" items={analysis.improvements} />
      <BulletCard title="Try this" items={[analysis.betterAnswerTip].filter(Boolean)} />
      <BulletCard title="A strong answer covers" items={[question.lookFor].filter(Boolean)} />
    </>
  );
}

export function InterviewReport({ report, questions }: { report: Report; questions: InterviewQuestion[] }) {
  const confidence = confidenceSummary(questions);
  return (
    <>
      <T kind="title">{`${report.overallScore}/100`}</T>
      <Badge tone={toneOf(report.overallScore)}>{scoreLabel(report.overallScore)}</Badge>
      <T>{report.summary}</T>
      <Card>
        <Score label="What you said" score={report.contentScore} />
        <Score label="How you said it" score={report.deliveryScore} />
        <Score label="On camera" score={report.cameraScore} />
      </Card>
      {confidence.perceived !== null && (
        <Card>
          <T kind="heading">Confidence</T>
          {confidence.selfAvg !== null && <T>You felt {confidence.selfAvg} out of 5.</T>}
          <T>You came across at {confidence.perceived} out of 100.</T>
          {confidence.verdict && <T>{VERDICTS[confidence.verdict]}</T>}
        </Card>
      )}
      <BulletCard title="What went well" items={report.strengths} />
      <BulletCard title="What to improve" items={report.improvements} />
      <BulletCard title="Practice next" items={report.nextSteps} />

      <T kind="heading">Your answers</T>
      {questions.map((q, i) => (
        <Card key={q.id}>
          <T kind="bold">{`${i + 1}. ${q.question}`}</T>
          {q.analysis ? (
            <>
              <Badge tone={toneOf(q.analysis.contentScore)}>{`${q.analysis.contentScore}/100`}</Badge>
              <T>{q.transcript || 'Nothing was recorded.'}</T>
              {q.analysis.improvements.map((item, n) => (
                <T key={n} kind="small">
                  {item}
                </T>
              ))}
              {q.analysis.betterAnswerTip !== '' && <T kind="small">{q.analysis.betterAnswerTip}</T>}
            </>
          ) : (
            <T kind="small">Not answered</T>
          )}
        </Card>
      ))}
      <T kind="small">
        These scores are a practice guide. AI judges what you said. Pace, filler words and camera numbers are estimates.
        No audio or video is saved.
      </T>
    </>
  );
}
