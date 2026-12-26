import { router } from 'expo-router';
import MapPin from 'lucide-react-native/icons/map-pin';
import Wallet from 'lucide-react-native/icons/wallet';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { Page } from '@/components/Shell';
import { Badge, Card, Col, Empty, Field, Monogram, PageTitle, Pending, PressCard, Row, SelectField, T } from '@/components/ui';
import { useColors } from '@/lib/theme';
import { EMPLOYMENT_LABELS, LOCATION_LABELS, type JobSummary } from '@/lib/types';
import { useApi } from '@/lib/useApi';

const TYPES = [
  { value: '', label: 'All Types' },
  ...Object.entries(EMPLOYMENT_LABELS).map(([value, label]) => ({ value, label })),
];
const TYPING_PAUSE_MS = 300;

export default function Jobs() {
  const c = useColors();
  const [typed, setTyped] = useState('');
  const [q, setQ] = useState('');
  const [type, setType] = useState('');
  const { data, error, reload } = useApi<{ jobs: JobSummary[] }>(
    `/api/jobs?type=${type}&q=${encodeURIComponent(q)}`,
  );

  useEffect(() => {
    const timer = setTimeout(() => setQ(typed.trim()), TYPING_PAUSE_MS);
    return () => clearTimeout(timer);
  }, [typed]);

  return (
    <Page onRefresh={reload}>
      <PageTitle title="Job Opportunities" description="Browse open jobs and internships posted by companies on Prepped." />
      <Card padding={16} gap={16}>
        <Field label="Search" placeholder="Search job titles…" value={typed} onChangeText={setTyped} autoCorrect={false} />
        <SelectField label="Employment Type" value={type} onChange={setType} options={TYPES} />
      </Card>
      {!data ? (
        <Pending error={error} onRetry={() => void reload()} />
      ) : data.jobs.length === 0 ? (
        <Empty
          title="Nothing matches yet"
          description="No open postings fit those filters. Clear a filter or check back soon."
        />
      ) : (
        <Col gap={16}>
          {data.jobs.map((job) => (
            <PressCard key={job.id} label={`${job.title}, ${job.companyName}`} onPress={() => router.push(`/jobs/${job.id}`)}>
              <View style={{ flexDirection: 'row', gap: 12 }}>
                <Monogram name={job.companyName} />
                <View style={{ flex: 1 }}>
                  <T kind="lg">{job.title}</T>
                  <T kind="md" color="muted">
                    {job.companyName}
                  </T>
                </View>
              </View>
              <Row gap={16} style={{ flexWrap: 'wrap' }}>
                <Row gap={6}>
                  <MapPin size={16} color={c.muted} />
                  <T color="muted">{LOCATION_LABELS[job.locationType]}</T>
                </Row>
                {job.pay && (
                  <Row gap={6}>
                    <Wallet size={16} color={c.muted} />
                    <T weight="semibold">{job.pay}</T>
                  </Row>
                )}
              </Row>
              <Badge tone="brand">{EMPLOYMENT_LABELS[job.employmentType]}</Badge>
            </PressCard>
          ))}
        </Col>
      )}
    </Page>
  );
}
