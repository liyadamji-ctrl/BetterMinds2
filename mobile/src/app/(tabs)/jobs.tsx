import { router } from 'expo-router';
import { useState } from 'react';

import { Badge, Button, Card, Choice, Field, Pending, Screen, T } from '@/components/ui';
import { EMPLOYMENT_LABELS, LOCATION_LABELS, type JobSummary } from '@/lib/types';
import { useApi } from '@/lib/useApi';

const TYPES = [
  { value: '', label: 'All' },
  { value: 'INTERNSHIP', label: 'Internships' },
  { value: 'PART_TIME', label: 'Part-time' },
  { value: 'FULL_TIME', label: 'Full-time' },
] as const;

export default function Jobs() {
  const [type, setType] = useState<(typeof TYPES)[number]['value']>('');
  const [typed, setTyped] = useState('');
  const [search, setSearch] = useState('');
  const { data, error, reload } = useApi<{ jobs: JobSummary[] }>(
    `/api/jobs?type=${type}&q=${encodeURIComponent(search)}`,
  );

  return (
    <Screen onRefresh={reload}>
      <T kind="title">Jobs</T>
      <Button title="My applications" variant="secondary" onPress={() => router.push('/applications')} />
      <Field
        label="Search by job title"
        value={typed}
        onChangeText={(text) => {
          setTyped(text);
          if (!text) setSearch('');
        }}
        onSubmitEditing={() => setSearch(typed.trim())}
        returnKeyType="search"
        clearButtonMode="while-editing"
      />
      <Choice options={TYPES} value={type} onChange={setType} />
      {!data ? (
        <Pending error={error} onRetry={() => void reload()} />
      ) : data.jobs.length === 0 ? (
        <Card>
          <T kind="heading">Nothing here yet</T>
          <T>{type || search ? 'Try a different search or filter.' : 'Check back soon for new jobs.'}</T>
        </Card>
      ) : (
        data.jobs.map((job) => (
          <Card key={job.id} label={`${job.title} at ${job.companyName}`} onPress={() => router.push(`/jobs/${job.id}`)}>
            <T kind="bold">{job.title}</T>
            <T>{job.companyName}</T>
            <T kind="small">
              {[LOCATION_LABELS[job.locationType], job.location, job.pay].filter(Boolean).join(' · ')}
            </T>
            <Badge tone="brand">{EMPLOYMENT_LABELS[job.employmentType] ?? job.employmentType}</Badge>
          </Card>
        ))
      )}
    </Screen>
  );
}
