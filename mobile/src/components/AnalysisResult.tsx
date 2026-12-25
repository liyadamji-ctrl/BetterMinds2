import { View } from 'react-native';

import type { AnalysisResult } from '@/lib/types';
import { Badge, Card, T } from './ui';

export function ScoreBadge({ score }: { score: number | null }) {
  if (score === null) return null;
  return <Badge tone={score >= 75 ? 'success' : score >= 50 ? 'warning' : 'danger'}>{`${score}/100 match`}</Badge>;
}

function List({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <Card>
      <T kind="heading">{title}</T>
      {items.map((item, i) => (
        <View key={i} style={{ flexDirection: 'row', gap: 8 }}>
          <T accessible={false}>•</T>
          <T style={{ flex: 1 }}>{item}</T>
        </View>
      ))}
    </Card>
  );
}

export function AnalysisReport({ result }: { result: AnalysisResult }) {
  return (
    <>
      <ScoreBadge score={result.matchScore} />
      <T>{result.summary}</T>
      <List title="What's working" items={result.strengths} />
      <List title="Gaps" items={result.gaps} />
      <List title="What to change" items={result.suggestions} />
      <List title="Missing keywords" items={result.missingKeywords} />
      <T kind="small">Written by AI, so double-check anything that matters.</T>
    </>
  );
}
