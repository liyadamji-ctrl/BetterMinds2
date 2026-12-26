import {
  COPY,
  EXPERIENCE_LABEL,
  EXPERIENCE_OPTIONS,
  JOB_TYPE_OPTIONS,
  LEVEL_OPTIONS,
  type Kind,
  type SavedSearch,
} from '@features/discovery/lib/options';
import { buildInternshipLinks, buildProgramLinks } from '@features/discovery/lib/providers';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { api } from '@/lib/api';
import { openLink } from '@/lib/links';
import { useColors } from '@/lib/theme';
import { formatDate, type ResumeSummary } from '@/lib/types';
import { useApi } from '@/lib/useApi';
import { useTask } from '@/lib/useTask';
import { useAskAi } from './AiPermission';
import {
  Button,
  Card,
  Checkbox,
  Chip,
  Col,
  ErrorText,
  Field,
  Link,
  ListCard,
  Pending,
  Row,
  SelectField,
  T,
} from './ui';

const EMPTY = {
  query: '',
  area: '',
  location: '',
  level: '',
  freeOnly: false,
  remote: false,
  jobType: 'internship',
  skills: [] as string[],
  experience: '',
};
type Form = typeof EMPTY;

/** The Internships and Programs pages: a search form, links to other sites, and past searches. */
export function Discovery({ kind }: { kind: Kind }) {
  const c = useColors();
  const askAi = useAskAi();
  const copy = COPY[kind];
  const isInternship = kind === 'INTERNSHIP';
  const past = useApi<{ searches: SavedSearch[] }>(`/api/discovery/searches?kind=${kind}`);
  const resumes = useApi<{ resumes: ResumeSummary[] }>(isInternship ? '/api/resumes' : null);
  const [form, setForm] = useState<Form>(EMPTY);
  const [useAi, setUseAi] = useState(true);
  const [pickedResume, setPickedResume] = useState('');
  const [resumeNote, setResumeNote] = useState<string | null>(null);
  const [current, setCurrent] = useState<SavedSearch | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const { busy, error, run } = useTask<'resume' | 'search' | 'delete'>();

  const set = (part: Partial<Form>) => setForm((f) => ({ ...f, ...part }));
  const saved = resumes.data?.resumes ?? [];
  const resumeId = pickedResume || saved[0]?.id;

  async function fillFromResume() {
    if (!(await askAi())) return;
    setResumeNote(null);
    await run('resume', async () => {
      const found = await api<Partial<Pick<Form, 'query' | 'area' | 'skills' | 'experience'>>>(
        '/api/discovery/from-resume',
        { method: 'POST', body: { resumeId } },
      );
      set({
        ...(found.query ? { query: found.query } : {}),
        area: found.area ?? '',
        skills: found.skills ?? [],
        experience: found.experience ?? '',
      });
      setResumeNote(
        found.query
          ? 'Filled in from your resume. Change anything you like, then find links.'
          : "We couldn't find a clear job title in that resume, so add one yourself.",
      );
    });
  }

  async function search() {
    // Searching works without AI too, so "Not now" just turns the suggestions off.
    const withAi = useAi && (await askAi());
    if (useAi && !withAi) setUseAi(false);
    setNotice(null);
    await run('search', async () => {
      const asked = { ...form, query: form.query.trim(), area: form.area.trim(), location: form.location.trim() };
      const { area, location, level, freeOnly, remote, jobType, skills, experience } = asked;
      const result = await api<{ id: string; keywords: string[]; createdAt: string; aiUsed: boolean }>(
        '/api/discovery/searches',
        {
          method: 'POST',
          body: {
            kind,
            query: asked.query,
            area: area || undefined,
            location: location || undefined,
            useAi: withAi,
            ...(isInternship
              ? { remote, jobType, experience, skills: skills.length ? skills : undefined }
              : { level, freeOnly }),
          },
        },
      );
      const item: SavedSearch = { ...asked, id: result.id, keywords: result.keywords, createdAt: result.createdAt };
      past.setData({ searches: [item, ...(past.data?.searches ?? [])] });
      setCurrent(item);
      if (withAi && !result.aiUsed) setNotice("AI keyword suggestions weren't available, so we used your exact words.");
    });
  }

  function reopen(item: SavedSearch) {
    setCurrent(item);
    setNotice(null);
    const { query, area, location, level, freeOnly, remote, jobType, skills, experience } = item;
    setForm({ query, area, location, level, freeOnly, remote, jobType, skills, experience });
  }

  const remove = (id: string) =>
    run('delete', async () => {
      await api(`/api/discovery/searches/${id}`, { method: 'DELETE' });
      if (current?.id === id) setCurrent(null);
      await past.reload();
    });

  return (
    <Col gap={32}>
      <Card padding={20} gap={16}>
        {isInternship && saved.length > 0 && (
          <Col gap={12} style={{ borderRadius: 14, backgroundColor: c.soft, padding: 16 }}>
            <T weight="medium">Start from your resume</T>
            <SelectField
              label="Resume"
              value={resumeId}
              onChange={setPickedResume}
              options={saved.map((r) => ({ value: r.id, label: r.title }))}
            />
            <Row>
              <Button
                title={busy === 'resume' ? 'Reading your resume...' : 'Fill In From Resume'}
                variant="secondary"
                onPress={() => void fillFromResume()}
                disabled={busy === 'resume'}
              />
            </Row>
            {resumeNote && (
              <T kind="xs" color="muted">
                {resumeNote}
              </T>
            )}
            {form.skills.length > 0 && (
              <Row gap={8} style={{ flexWrap: 'wrap' }}>
                <T kind="xs" color="muted">
                  Skills we will search with:
                </T>
                {form.skills.map((skill) => (
                  <Chip
                    key={skill}
                    label={`${skill} ×`}
                    hint="Removes this skill"
                    onPress={() => set({ skills: form.skills.filter((s) => s !== skill) })}
                  />
                ))}
              </Row>
            )}
          </Col>
        )}

        <Field
          label={copy.queryLabel}
          placeholder={copy.queryPlaceholder}
          value={form.query}
          onChangeText={(query) => set({ query })}
          maxLength={100}
        />
        {isInternship ? (
          <>
            <Field
              label="Area / Field (optional)"
              placeholder="e.g. fintech, healthcare"
              value={form.area}
              onChangeText={(area) => set({ area })}
              maxLength={100}
            />
            <Field
              label="Location (optional)"
              placeholder="e.g. Mumbai, London"
              value={form.location}
              onChangeText={(location) => set({ location })}
              maxLength={100}
              editable={!form.remote}
            />
            <SelectField
              label="Looking For"
              value={form.jobType}
              onChange={(jobType) => set({ jobType })}
              options={JOB_TYPE_OPTIONS}
            />
            <SelectField
              label="Your Level"
              value={form.experience}
              onChange={(experience) => set({ experience })}
              options={EXPERIENCE_OPTIONS}
            />
            <Checkbox label="Remote only" value={form.remote} onChange={(remote) => set({ remote })} />
          </>
        ) : (
          <>
            <SelectField label="Level" value={form.level} onChange={(level) => set({ level })} options={LEVEL_OPTIONS} />
            <Checkbox label="Free courses only" value={form.freeOnly} onChange={(freeOnly) => set({ freeOnly })} />
          </>
        )}
        <Checkbox
          label="Improve my search with AI keyword suggestions"
          value={useAi}
          onChange={setUseAi}
          style={{ marginTop: 8 }}
        />
        <ErrorText>{error}</ErrorText>
        <Row>
          <Button
            title={busy === 'search' ? 'Searching...' : 'Find links'}
            onPress={() => void search()}
            disabled={busy === 'search' || form.query.trim().length < 2}
          />
        </Row>
      </Card>

      {current && <Results key={current.id} kind={kind} search={current} notice={notice} />}

      <Col gap={12}>
        <T kind="lg" header>
          Your Past Searches
        </T>
        {!past.data ? (
          <Pending error={past.error} onRetry={() => void past.reload()} />
        ) : past.data.searches.length === 0 ? (
          <T color="muted">No saved searches yet.</T>
        ) : (
          <ListCard>
            {past.data.searches.map((item) => (
              <Row key={item.id} gap={12} style={{ paddingHorizontal: 20, paddingVertical: 12 }}>
                <Pressable accessibilityRole="button" onPress={() => reopen(item)} style={{ flex: 1 }}>
                  <T kind="base" weight="medium">
                    {item.query}
                  </T>
                  <T kind="xs" color="muted">
                    {formatDate(item.createdAt)}
                  </T>
                </Pressable>
                <Button title="Delete" variant="ghost" onPress={() => void remove(item.id)} />
              </Row>
            ))}
          </ListCard>
        )}
      </Col>
    </Col>
  );
}

function Results({ kind, search, notice }: { kind: Kind; search: SavedSearch; notice: string | null }) {
  const c = useColors();
  const [active, setActive] = useState(0);
  const keyword = search.keywords[active] ?? search.query;
  const { linkVerb } = COPY[kind];
  const links =
    kind === 'PROGRAM'
      ? buildProgramLinks(keyword, search)
      : buildInternshipLinks([keyword, search.area].filter(Boolean).join(' '), search);

  return (
    <Col gap={16}>
      <T kind="lg" header>
        Where to find {linkVerb}
      </T>
      {notice && <T color="muted">{notice}</T>}
      {kind === 'INTERNSHIP' && (search.skills.length > 0 || search.experience !== '') && (
        <View style={{ borderRadius: 14, backgroundColor: c.soft, padding: 12 }}>
          <T>
            <T weight="medium">Personalized for you: </T>
            {search.experience ? `${EXPERIENCE_LABEL[search.experience]} roles` : 'All levels'}
            {search.skills.length > 0 && `, mentioning ${search.skills.slice(0, 4).join(', ')}`}, without senior-level
            titles, posted in the last 30 days.
          </T>
        </View>
      )}
      {search.keywords.length > 1 && (
        <Row gap={8} style={{ flexWrap: 'wrap' }}>
          <T color="muted">Searching for:</T>
          {search.keywords.map((k, i) => (
            <Chip key={k} label={k} size="sm" selected={i === active} onPress={() => setActive(i)} />
          ))}
        </Row>
      )}
      <Col gap={12}>
        {links.map((link) => (
          <Card key={link.id} padding={16} gap={8}>
            <T kind="base" weight="medium">
              {link.name}
            </T>
            <Link weight="medium" onPress={() => openLink(link.url)}>
              See all “{keyword}” {linkVerb} →
            </Link>
            {link.note && (
              <T kind="xs" color="muted">
                {link.note}
              </T>
            )}
          </Card>
        ))}
      </Col>
      <T kind="xs" color="muted">
        These open each site’s own search results with your filters applied. Those sites decide what they show, so always
        read the requirements before you apply.
      </T>
    </Col>
  );
}
