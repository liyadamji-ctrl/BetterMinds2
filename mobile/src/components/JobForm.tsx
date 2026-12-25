import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { api } from '@/lib/api';
import { EMPLOYMENT_LABELS, LOCATION_LABELS, type Posting } from '@/lib/types';
import { useTask } from '@/lib/useTask';
import { EmployerCard } from './Employer';
import { Button, ErrorText, Field, SelectField } from './ui';

const toOptions = (labels: Record<string, string>) => Object.entries(labels).map(([value, label]) => ({ value, label }));

/** Pass `job` to edit it, or nothing to post a new one. */
export function JobForm({ job }: { job?: Posting }) {
  const { busy, error, run } = useTask<'save'>();
  const [form, setForm] = useState({
    title: job?.title ?? '',
    description: job?.description ?? '',
    requirements: job?.requirements ?? '',
    employmentType: job?.employmentType ?? 'FULL_TIME',
    locationType: job?.locationType ?? 'ON_SITE',
    hoursPerWeek: job?.hoursPerWeek?.toString() ?? '',
    weeksPerYear: job?.weeksPerYear?.toString() ?? '',
    pay: job?.pay ?? '',
    location: job?.location ?? '',
  });
  const set = (key: keyof typeof form) => (value: string) => setForm((f) => ({ ...f, [key]: value }));

  const save = () =>
    run('save', async () => {
      // null clears a detail that was filled in before.
      const text = (value: string) => value.trim() || null;
      const number = (value: string) => (value.trim() ? Number(value) : null);
      const body = {
        title: form.title,
        description: form.description,
        requirements: text(form.requirements),
        employmentType: form.employmentType,
        locationType: form.locationType,
        hoursPerWeek: number(form.hoursPerWeek),
        weeksPerYear: number(form.weeksPerYear),
        pay: text(form.pay),
        location: text(form.location),
      };
      if (job) await api(`/api/company/jobs/${job.id}`, { method: 'PATCH', body });
      else await api('/api/company/jobs', { method: 'POST', body });
      router.dismissTo('/company/jobs');
    });

  return (
    <EmployerCard padding={24} gap={24}>
      <Field label="Job Title" value={form.title} onChangeText={set('title')} />
      <Field label="Job Description" value={form.description} onChangeText={set('description')} multiline />
      <Field
        label="Requirements / Qualifications (optional)"
        value={form.requirements}
        onChangeText={set('requirements')}
        multiline
      />
      <View style={{ gap: 16 }}>
        <SelectField
          label="Employment Type"
          value={form.employmentType}
          onChange={set('employmentType')}
          options={toOptions(EMPLOYMENT_LABELS)}
        />
        <SelectField
          label="Location Type"
          value={form.locationType}
          onChange={set('locationType')}
          options={toOptions(LOCATION_LABELS)}
        />
        <Field
          label="Hours per Week (optional)"
          value={form.hoursPerWeek}
          onChangeText={set('hoursPerWeek')}
          keyboardType="number-pad"
        />
        <Field
          label="Weeks per Year (optional)"
          value={form.weeksPerYear}
          onChangeText={set('weeksPerYear')}
          keyboardType="number-pad"
        />
        <Field label="Pay (optional)" placeholder="e.g. $20/hr or Unpaid" value={form.pay} onChangeText={set('pay')} />
        <Field
          label="Location (optional)"
          placeholder="e.g. Austin, TX"
          value={form.location}
          onChangeText={set('location')}
        />
      </View>
      <ErrorText>{error}</ErrorText>
      <Button
        title={busy ? 'Saving…' : job ? 'Save changes' : 'Post job'}
        onPress={() => void save()}
        disabled={busy !== null}
      />
    </EmployerCard>
  );
}
