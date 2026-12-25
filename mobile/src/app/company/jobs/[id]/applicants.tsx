import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { WebView } from 'react-native-webview';

import { useAskAi } from '@/components/AiPermission';
import { EmployerCard, EmployerHeader } from '@/components/Employer';
import { Page } from '@/components/Shell';
import { Badge, Bullets, Button, Col, ErrorText, Field, Pending, SelectField, T, type Tone } from '@/components/ui';
import { api } from '@/lib/api';
import { useColors } from '@/lib/theme';
import {
  APPLICATION_LABELS,
  formatDate,
  RECOMMENDATION_LABELS,
  type Applicant,
  type Recommendation,
  type Screening,
} from '@/lib/types';
import { useApi } from '@/lib/useApi';
import { useTask } from '@/lib/useTask';

const TONES: Record<Recommendation, Tone> = { STRONG_MATCH: 'success', POSSIBLE: 'warning', WEAK: 'line' };
const STATUSES = Object.entries(APPLICATION_LABELS).map(([value, label]) => ({ value, label }));
const SORTS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'score', label: 'Highest AI score' },
];
const FILTERS = [
  { value: 'ALL', label: 'All Applicants' },
  ...Object.entries(RECOMMENDATION_LABELS).map(([value, label]) => ({ value, label })),
  { value: 'UNSCREENED', label: 'Not Screened Yet' },
];

type Data = { title: string; applicants: Applicant[] };
type Screened = { screened: { id: string; matchScore: number; screening: Screening }[]; failed: number };

export default function Applicants() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, error, setData, reload } = useApi<Data>(`/api/company/jobs/${id}/applicants`);
  const askAi = useAskAi();
  const { busy, error: failure, run } = useTask<string>();
  const [message, setMessage] = useState<string | null>(null);
  const [sort, setSort] = useState('newest');
  const [filter, setFilter] = useState('ALL');
  const [minScore, setMinScore] = useState('');

  if (!data) {
    return (
      <Page>
        <Pending error={error} onRetry={() => void reload()} />
      </Page>
    );
  }
  const { title, applicants } = data;
  const header = <EmployerHeader title={`Applicants for ${title}`} />;
  if (applicants.length === 0) {
    return (
      <Page onRefresh={reload}>
        {header}
        <T color="muted">No applicants yet.</T>
      </Page>
    );
  }

  const unscreened = applicants.filter((a) => !a.screening).length;
  const strong = applicants.filter((a) => a.screening?.recommendation === 'STRONG_MATCH' && a.status !== 'SHORTLISTED');
  const min = Number(minScore) || 0;
  const visible = applicants.filter(
    (a) =>
      (filter === 'ALL' || (filter === 'UNSCREENED' ? !a.screening : a.screening?.recommendation === filter)) &&
      (min === 0 || (a.matchScore ?? -1) >= min),
  );
  if (sort === 'score') visible.sort((a, b) => (b.matchScore ?? -1) - (a.matchScore ?? -1));

  const update = (change: (a: Applicant) => Applicant) =>
    setData((d) => d && { ...d, applicants: d.applicants.map(change) });

  async function saveStatus(applicantId: string, status: string) {
    await api(`/api/company/applications/${applicantId}`, { method: 'PATCH', body: { status } });
    update((a) => (a.id === applicantId ? { ...a, status } : a));
  }

  async function screen(force: boolean) {
    if (!(await askAi())) return;
    setMessage(null);
    await run('screen', async () => {
      const result = await api<Screened>(`/api/company/jobs/${id}/screen`, { method: 'POST', body: { force } });
      const byId = new Map(result.screened.map((r) => [r.id, r]));
      update((a) => ({ ...a, ...byId.get(a.id) }));
      if (byId.size > 0) setSort('score');
      setMessage(
        `Screened ${byId.size} applicant${byId.size === 1 ? '' : 's'}.` +
          (result.failed > 0 ? ` ${result.failed} couldn't be screened — try again.` : ''),
      );
    });
  }

  const shortlistStrong = () =>
    run('shortlist', async () => {
      for (const a of strong) await saveStatus(a.id, 'SHORTLISTED');
    });

  return (
    <Page onRefresh={reload}>
      {header}
      <Col gap={16}>
        <EmployerCard gap={16}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 12 }}>
            <Button
              title={busy === 'screen' ? 'Screening…' : unscreened === 0 ? 'All screened' : `Screen with AI (${unscreened})`}
              onPress={() => void screen(false)}
              disabled={busy !== null || unscreened === 0}
            />
            {unscreened < applicants.length && (
              <Button
                title="Re-screen all"
                variant="secondary"
                onPress={() => void screen(true)}
                disabled={busy !== null}
              />
            )}
            {strong.length > 0 && (
              <Button
                title={`Shortlist ${strong.length} strong match${strong.length === 1 ? '' : 'es'}`}
                variant="secondary"
                onPress={() => void shortlistStrong()}
                disabled={busy !== null}
              />
            )}
            {message && <T color="muted">{message}</T>}
          </View>
          <ErrorText>{failure}</ErrorText>
          <T kind="xs" color="muted">
            AI scores each resume against this job’s description and requirements, with contact details removed first. It
            is a suggestion to help you prioritize — you decide who moves forward.
          </T>
          <Col gap={12}>
            <SelectField label="Sort By" value={sort} onChange={setSort} options={SORTS} />
            <SelectField label="Show" value={filter} onChange={setFilter} options={FILTERS} />
            <Field
              label="Minimum Score"
              placeholder="0–100"
              value={minScore}
              onChangeText={setMinScore}
              keyboardType="number-pad"
              maxLength={3}
            />
          </Col>
        </EmployerCard>
        {visible.length === 0 && <T color="muted">No applicants match those filters.</T>}
        <Col gap={12}>
          {visible.map((applicant) => (
            <ApplicantCard
              key={applicant.id}
              applicant={applicant}
              onStatus={(status) => {
                if (busy === null) void run(applicant.id, () => saveStatus(applicant.id, status));
              }}
            />
          ))}
        </Col>
      </Col>
    </Page>
  );
}

function ApplicantCard({ applicant, onStatus }: { applicant: Applicant; onStatus: (status: string) => void }) {
  const c = useColors();
  const [open, setOpen] = useState(false);
  const { screening } = applicant;
  return (
    <EmployerCard gap={16}>
      <Col>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
          <T kind="base" weight="medium">
            {applicant.applicantName ?? applicant.applicantEmail}
          </T>
          {screening && (
            <Badge tone={TONES[screening.recommendation]} small>
              {`${applicant.matchScore}/100 · ${RECOMMENDATION_LABELS[screening.recommendation]}`}
            </Badge>
          )}
        </View>
        <T kind="xs" color="muted">
          {applicant.applicantEmail} · applied {formatDate(applicant.createdAt)}
        </T>
        {applicant.note && <T style={{ marginTop: 4 }}>“{applicant.note}”</T>}
        {screening?.summary ? <T style={{ marginTop: 8 }}>{screening.summary}</T> : null}
      </Col>
      <Col gap={12}>
        <SelectField label="Status" value={applicant.status} onChange={onStatus} options={STATUSES} />
        <View style={{ flexDirection: 'row' }}>
          <Button title={open ? 'Hide details' : 'View details'} variant="secondary" onPress={() => setOpen(!open)} />
        </View>
      </Col>
      {open && (
        <Col gap={16}>
          {screening && (
            <Col gap={12} style={{ borderRadius: 14, backgroundColor: c.page, padding: 16 }}>
              <Detail title="Matched Skills" items={screening.matchedSkills} />
              <Detail title="Missing Requirements" items={screening.missingRequirements} />
              {screening.experienceFit !== '' && <Detail title="Experience Fit" text={screening.experienceFit} />}
              <Detail title="Red Flags" items={screening.redFlags} />
            </Col>
          )}
          <View
            accessibilityLabel={`Resume: ${applicant.resumeTitle}`}
            style={{ height: 800, borderRadius: 14, borderWidth: 1, borderColor: c.line, overflow: 'hidden', backgroundColor: '#ffffff' }}>
            {/* Someone else's document: no scripts, and links can't open anything. */}
            <WebView
              style={{ flex: 1, backgroundColor: '#ffffff' }}
              javaScriptEnabled={false}
              originWhitelist={['about:*']}
              source={{
                html: `<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1">${applicant.resumeHtml}`,
              }}
              nestedScrollEnabled
              onShouldStartLoadWithRequest={(request) => request.url.startsWith('about:')}
            />
          </View>
        </Col>
      )}
    </EmployerCard>
  );
}

function Detail({ title, items, text }: { title: string; items?: string[]; text?: string }) {
  if (items?.length === 0) return null;
  return (
    <Col gap={4}>
      <T kind="xs" weight="semibold" color="muted" style={{ textTransform: 'uppercase', letterSpacing: 0.3 }}>
        {title}
      </T>
      {items ? <Bullets items={items} gap={0} /> : <T>{text}</T>}
    </Col>
  );
}
