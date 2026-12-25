import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { Page } from '@/components/Shell';
import { Badge, Button, Col, Empty, Monogram, PageTitle, Pending, T, type Tone } from '@/components/ui';
import { shadows, useColors } from '@/lib/theme';
import { APPLICATION_LABELS, formatDate, type Application } from '@/lib/types';
import { useApi } from '@/lib/useApi';

const TONES: Record<string, Tone> = {
  SUBMITTED: 'neutral',
  REVIEWED: 'brand',
  SHORTLISTED: 'success',
  REJECTED: 'danger',
};

export default function Applications() {
  const c = useColors();
  const { data, error, reload } = useApi<{ applications: Application[] }>('/api/applications');
  return (
    <Page onRefresh={reload}>
      <PageTitle title="My Applications" description="Jobs you have applied to, with the latest status on each." />
      {!data ? (
        <Pending error={error} onRetry={() => void reload()} />
      ) : data.applications.length === 0 ? (
        <Empty title="No applications yet" description="When you apply to a job, you can follow it here.">
          <Button title="Browse open jobs" size="lg" onPress={() => router.push('/jobs')} />
        </Empty>
      ) : (
        <Col gap={12}>
          {data.applications.map((a) => (
            <Pressable
              key={a.id}
              accessibilityRole="button"
              onPress={() => router.push(`/jobs/${a.jobId}`)}
              style={{
                flexDirection: 'row',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: 16,
                borderRadius: 22,
                backgroundColor: c.card,
                padding: 20,
                boxShadow: shadows.card,
              }}>
              <Monogram name={a.companyName} />
              <View style={{ flexGrow: 1, flexShrink: 1, flexBasis: 192 }}>
                <T kind="lg">{a.jobTitle}</T>
                <T color="muted">
                  {a.companyName} · applied {formatDate(a.createdAt)}
                </T>
              </View>
              <Badge tone={TONES[a.status] ?? 'neutral'}>{APPLICATION_LABELS[a.status] ?? a.status}</Badge>
            </Pressable>
          ))}
        </Col>
      )}
    </Page>
  );
}
