import { confidenceSummary, perceivedConfidence, scoreLabel } from '@features/interview/lib/scoring';
import type { InterviewQuestion, InterviewReport as Report } from '@features/interview/types';
import ChevronDown from 'lucide-react-native/icons/chevron-down';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { fonts, useColors, type Colors } from '@/lib/theme';
import { Bullets, Card, Col, Eyebrow, Panel, T } from './ui';

const toneOf = (score: number): keyof Colors => (score >= 70 ? 'success' : score >= 55 ? 'fair' : 'poor');

const VERDICTS = {
  'felt-more':
    'You felt more confident than you came across. Slow your pace a little, cut filler words and hold eye contact to match how you feel.',
  'sounded-more':
    'You came across more confident than you felt. Your delivery is stronger than you think, so trust your preparation.',
  aligned: 'How confident you felt matches how you came across. That is a good sign of self-awareness.',
};

/** Pace, filler words and camera numbers for one answer. */
export function answerFacts(q: InterviewQuestion, headSteady = false): string {
  // Without a score there were too few frames for the camera numbers to mean anything.
  const camera = q.analysis?.cameraScore != null ? q.camera : null;
  const fillers = q.fillerCount ?? 0;
  return [
    q.wordsPerMinute !== null && `${q.wordsPerMinute} words/min`,
    `${fillers} filler ${fillers === 1 ? 'word' : 'words'}`,
    camera && `eye contact ${camera.eyeContactPct}%`,
    camera && headSteady && `head steady ${camera.headSteadyPct}%`,
  ]
    .filter(Boolean)
    .join(' · ');
}

export function Tip({ children, padding = 12 }: { children: string; padding?: number }) {
  const c = useColors();
  return (
    <View style={{ borderRadius: 4, backgroundColor: c.page, padding }}>
      <T>
        <T weight="medium">Tip: </T>
        {children}
      </T>
    </View>
  );
}

function BigNumber({ value, outOf, color, size = 30 }: { value: number; outOf?: number; color: keyof Colors; size?: number }) {
  return (
    <T color={color} style={{ fontFamily: fonts.bold, fontSize: size, lineHeight: size * 1.2 }}>
      {value}
      {outOf !== undefined && (
        <T weight="medium" color="muted" style={{ fontSize: size > 30 ? 20 : 16 }}>{` / ${outOf}`}</T>
      )}
    </T>
  );
}

function ScoreCard({ label, score }: { label: string; score: number | null }) {
  return (
    <Card padding={16}>
      <Eyebrow>{label}</Eyebrow>
      {score === null ? (
        <T color="muted" style={{ marginTop: 4 }}>
          Camera was off or not usable
        </T>
      ) : (
        <View style={{ marginTop: 4 }}>
          <BigNumber value={score} color={toneOf(score)} />
          <T kind="xs" color="muted">
            {scoreLabel(score)}
          </T>
        </View>
      )}
    </Card>
  );
}

function Confidence({ questions }: { questions: InterviewQuestion[] }) {
  const c = useColors();
  const { perceived, selfAvg, verdict } = confidenceSummary(questions);
  if (perceived === null) return null;
  return (
    <Card padding={20}>
      <T kind="base" weight="semibold" header>
        Confidence
      </T>
      <Col gap={16} style={{ marginTop: 12 }}>
        <Col gap={4}>
          <Eyebrow>How You Felt</Eyebrow>
          {selfAvg === null ? (
            <T color="muted">You did not rate your confidence.</T>
          ) : (
            <View>
              <BigNumber value={selfAvg} outOf={5} color="ink" />
              <T kind="xs" color="muted">
                Your own rating, averaged
              </T>
            </View>
          )}
        </Col>
        <Col gap={4}>
          <Eyebrow>How You Came Across</Eyebrow>
          <View>
            <BigNumber value={perceived} outOf={100} color={toneOf(perceived)} />
            <T kind="xs" color="muted">
              From pace, filler words and eye contact
            </T>
          </View>
        </Col>
      </Col>
      {verdict && (
        <View style={{ marginTop: 16, borderRadius: 4, backgroundColor: c.page, padding: 12 }}>
          <T>{VERDICTS[verdict]}</T>
        </View>
      )}
    </Card>
  );
}

function ListPanel({ title, items, bg, border }: { title: string; items: string[]; bg: keyof Colors; border: keyof Colors }) {
  if (items.length === 0) return null;
  return (
    <Panel bg={bg} border={border} gap={8}>
      <T kind="base" weight="semibold" header>
        {title}
      </T>
      <Bullets items={items} gap={6} />
    </Panel>
  );
}

/** One question in the report. Tap to see the answer. */
function Answer({ number, question: q }: { number: number; question: InterviewQuestion }) {
  const c = useColors();
  const [open, setOpen] = useState(false);
  const Arrow = open ? ChevronDown : ChevronRight;
  return (
    <Card padding={16}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen(!open)}
        hitSlop={8}
        style={{ flexDirection: 'row', gap: 4 }}>
        <View style={{ paddingTop: 2 }}>
          <Arrow size={16} color={c.ink} />
        </View>
        <T weight="medium" style={{ flex: 1 }}>
          {`${number}. ${q.question}`}
          {q.analysis && (
            <T kind="xs" weight="semibold" color={toneOf(q.analysis.contentScore)}>
              {`   content ${q.analysis.contentScore}`}
            </T>
          )}
          {q.analysis && typeof q.selfConfidence === 'number' && (
            <T kind="xs" color="muted">{`   felt ${q.selfConfidence}/5 · sounded ${perceivedConfidence(q)}`}</T>
          )}
        </T>
      </Pressable>
      {open &&
        (q.analysis ? (
          <Col gap={12} style={{ marginTop: 12 }}>
            <View>
              <Eyebrow>Your Answer</Eyebrow>
              <T>{q.transcript || '(nothing recorded)'}</T>
            </View>
            <T kind="xs" color="muted">
              {answerFacts(q, true)}
            </T>
            <Bullets items={q.analysis.improvements} />
            {q.analysis.betterAnswerTip !== '' && <Tip padding={8}>{q.analysis.betterAnswerTip}</Tip>}
          </Col>
        ) : (
          <T color="muted" style={{ marginTop: 8 }}>
            Not answered.
          </T>
        ))}
    </Card>
  );
}

export function InterviewReport({ report, questions }: { report: Report; questions: InterviewQuestion[] }) {
  return (
    <>
      <Card>
        <T color="muted">Overall Score</T>
        <BigNumber value={report.overallScore} outOf={100} color={toneOf(report.overallScore)} size={48} />
        <T weight="medium" style={{ marginTop: 4 }}>
          {scoreLabel(report.overallScore)}
        </T>
        <T style={{ marginTop: 12 }}>{report.summary}</T>
      </Card>
      <Col gap={12}>
        <ScoreCard label="Answer Quality" score={report.contentScore} />
        <ScoreCard label="Delivery (pace, fillers)" score={report.deliveryScore} />
        <ScoreCard label="Camera Presence" score={report.cameraScore} />
      </Col>
      <Confidence questions={questions} />
      <Col gap={16}>
        <ListPanel title="What Went Well" items={report.strengths} bg="well" border="successSoft" />
        <ListPanel title="Key Things to Improve" items={report.improvements} bg="warningSoft" border="warningSoft" />
      </Col>
      <ListPanel title="Practice Next" items={report.nextSteps} bg="soft" border="sky" />
      <Col gap={12}>
        <T kind="lg" header>
          Question by Question
        </T>
        {questions.map((q, i) => (
          <Answer key={q.id} number={i + 1} question={q} />
        ))}
      </Col>
      <T kind="xs" color="muted">
        Scores are a practice guide: answer quality is judged by AI, delivery is computed from pace and filler words, and
        camera presence is an on-device estimate of eye contact and head steadiness. No audio or video is saved.
      </T>
    </>
  );
}
