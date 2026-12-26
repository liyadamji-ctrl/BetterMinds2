import { emptyAnswers, getResumeFormat, type ResumeAnswers, type SimpleField } from '@features/resume-builder/formats';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Page } from '@/components/Shell';
import { Button, Card, Col, ErrorText, Field, PageTitle, T } from '@/components/ui';
import { api } from '@/lib/api';
import { useColors } from '@/lib/theme';
import { useTask } from '@/lib/useTask';

type Values = Record<string, string>;

const KEYBOARDS = { email: 'email-address', tel: 'phone-pad' } as const;

function Question({ field, value, onChange }: { field: SimpleField; value: string; onChange: (v: string) => void }) {
  const c = useColors();
  const isEmail = field.type === 'email';
  return (
    <Col gap={6}>
      {field.type === 'textarea' && field.hint && (
        <View style={{ borderRadius: 14, backgroundColor: c.soft, paddingHorizontal: 12, paddingVertical: 8 }}>
          <T kind="xs">
            <T kind="xs" weight="semibold">
              Tip:{' '}
            </T>
            {field.hint}
          </T>
        </View>
      )}
      <Field
        label={field.label}
        placeholder={field.placeholder}
        value={value}
        onChangeText={onChange}
        multiline={field.type === 'textarea'}
        keyboardType={field.type === 'email' || field.type === 'tel' ? KEYBOARDS[field.type] : 'default'}
        autoCapitalize={isEmail ? 'none' : 'sentences'}
        autoCorrect={!isEmail}
      />
    </Col>
  );
}

export default function BuildResume() {
  const c = useColors();
  const { format: id } = useLocalSearchParams<{ format: string }>();
  const format = getResumeFormat(id);
  const [answers, setAnswers] = useState<ResumeAnswers>(() => emptyAnswers(format?.sections ?? []));
  const [title, setTitle] = useState(`My ${format?.name} Resume`);
  const { busy, error, run } = useTask<'build'>();

  if (!format) return null;

  const save = (section: string, value: Values | Values[]) => setAnswers((a) => ({ ...a, [section]: value }));
  const build = () =>
    run('build', async () => {
      const { id: resumeId } = await api<{ id: string }>('/api/resumes', {
        method: 'POST',
        body: { format: id, title, answers },
      });
      router.replace(`/resume-builder/edit/${resumeId}`);
    });

  return (
    <Page>
      <PageTitle
        title={`${format.name} resume`}
        description="Fill in what you have — you can edit everything after this too."
        size="base"
      />
      <Col gap={32}>
        <Field label="Resume Title (just for your own reference)" value={title} onChangeText={setTitle} maxLength={150} />
        {format.sections.map((section) => {
          const current = answers[section.id];
          const values: Values = Array.isArray(current) ? {} : current;
          const entries: Values[] = Array.isArray(current) ? current : [];
          return (
            <Card key={section.id} gap={16}>
              <T kind="base" weight="semibold" header>
                {section.title}
              </T>
              {section.kind === 'simple' ? (
                section.fields.map((f) => (
                  <Question
                    key={f.id}
                    field={f}
                    value={values[f.id] ?? ''}
                    onChange={(v) => save(section.id, { ...values, [f.id]: v })}
                  />
                ))
              ) : (
                <>
                  {entries.map((entry, i) => (
                    <Col key={i} gap={16} style={{ borderRadius: 14, borderWidth: 1, borderColor: c.line, padding: 16 }}>
                      {section.itemFields.map((f) => (
                        <Question
                          key={f.id}
                          field={f}
                          value={entry[f.id] ?? ''}
                          onChange={(v) => save(section.id, entries.map((e, n) => (n === i ? { ...e, [f.id]: v } : e)))}
                        />
                      ))}
                      <T
                        kind="xs"
                        color="danger"
                        accessibilityRole="button"
                        onPress={() => save(section.id, entries.filter((_, n) => n !== i))}>
                        Remove
                      </T>
                    </Col>
                  ))}
                  <Button title={section.addLabel} variant="secondary" onPress={() => save(section.id, [...entries, {}])} />
                </>
              )}
            </Card>
          );
        })}
        <ErrorText>{error}</ErrorText>
        <Button
          title={busy ? 'Building your resume…' : 'Build my resume'}
          onPress={() => void build()}
          disabled={busy !== null}
        />
      </Col>
    </Page>
  );
}
