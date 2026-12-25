import type { AnalysisResult } from '@/lib/types';
import { Badge, BulletCard, T } from './ui';

export function ScoreBadge({ score }: { score: number | null }) {
  if (score === null) return null;
  return <Badge tone={score >= 75 ? 'success' : score >= 50 ? 'warning' : 'danger'}>{`${score}/100 match`}</Badge>;
}

export function AnalysisReport({ result }: { result: AnalysisResult }) {
  return (
    <>
      <ScoreBadge score={result.matchScore} />
      <T>{result.summary}</T>
      <BulletCard title="What's working" items={result.strengths} />
      <BulletCard title="Gaps" items={result.gaps} />
      <BulletCard title="What to change" items={result.suggestions} />
      <BulletCard title="Missing keywords" items={result.missingKeywords} />
      <T kind="small">Written by AI, so double-check anything that matters.</T>
    </>
  );
}
