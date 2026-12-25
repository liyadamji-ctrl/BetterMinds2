import { emptyAnswers, getResumeFormat, type ResumeAnswers, type SimpleField } from '@formats';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { Button, Card, ErrorText, Field, Screen, T } from '@/components/ui';
import { api, messageOf } from '@/lib/api';

type Values = Record<string, string>;

const KEYBOARDS = { email: 'email-address', tel: 'phone-pad' } as const;

function Question({ field, value, onChange }: { field: SimpleField; value: string; onChange: (v: string) => void }) {
  const isEmail = field.type === 'email';
  return (
    <Field
      label={field.required ? field.label : `${field.label} (optional)`}
      hint={field.hint}
      placeholder={field.placeholder}
      value={value}
      onChangeText={onChange}
      multiline={field.type === 'textarea'}
      keyboardType={field.type === 'email' || field.type === 'tel' ? KEYBOARDS[field.type] : 'default'}
      autoCapitalize={isEmail ? 'none' : 'sentences'}
      autoCorrect={!isEmail}
    />
  );
}

/** One section per step, so it never feels like a wall of questions. */
export default function BuildResume() {
  const { format: id } = useLocalSearchParams<{ format: string }>();
  const format = getResumeFormat(id);
  const [answers, setAnswers] = useState<ResumeAnswers>(() => emptyAnswers(format?.sections ?? []));
  const [title, setTitle] = useState('My resume');
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!format) return null;
  const section = format.sections[step];
  const last = step === format.sections.length - 1;
  const current = answers[section.id];
  const entries: Values[] = Array.isArray(current) ? current : [];
  const values: Values = Array.isArray(current) ? {} : current;

  const save = (value: Values | Values[]) => setAnswers((a) => ({ ...a, [section.id]: value }));

  function missingField(): string | null {
    const missing = (fields: SimpleField[], v: Values) => fields.find((f) => f.required && !v[f.id]?.trim());
    const hit =
      section.kind === 'simple'
        ? missing(section.fields, values)
        : entries.map((e) => missing(section.itemFields, e)).find(Boolean);
    return hit ? `Please fill in "${hit.label}".` : null;
  }

  async function next() {
    const problem = missingField();
    setError(problem);
    if (problem) return;
    if (!last) return setStep(step + 1);

    setBusy(true);
    try {
      const { id: resumeId } = await api<{ id: string }>('/api/resumes', {
        method: 'POST',
        body: { format: id, title: title.trim() || 'My resume', answers },
      });
      router.dismissTo('/');
      router.push(`/resume/${resumeId}`);
    } catch (e) {
      setError(messageOf(e));
      setBusy(false);
    }
  }

  return (
    <Screen key={section.id}>
      <Stack.Screen options={{ title: `Step ${step + 1} of ${format.sections.length}` }} />
      <T kind="title">{section.title}</T>
      {step === 0 && (
        <Field label="Resume name" hint="Just for you, so you can find it later" value={title} onChangeText={setTitle} maxLength={150} />
      )}
      {section.kind === 'simple' ? (
        section.fields.map((f) => (
          <Question key={f.id} field={f} value={values[f.id] ?? ''} onChange={(v) => save({ ...values, [f.id]: v })} />
        ))
      ) : (
        <>
          {entries.map((entry, i) => (
            <Card key={i}>
              {section.itemFields.map((f) => (
                <Question
                  key={f.id}
                  field={f}
                  value={entry[f.id] ?? ''}
                  onChange={(v) => save(entries.map((e, n) => (n === i ? { ...e, [f.id]: v } : e)))}
                />
              ))}
              <Button title="Remove" variant="danger" onPress={() => save(entries.filter((_, n) => n !== i))} />
            </Card>
          ))}
          <Button
            title={entries.length ? section.addLabel : `Add ${section.title.toLowerCase()}`}
            variant="secondary"
            onPress={() => save([...entries, {}])}
          />
        </>
      )}
      <ErrorText>{error}</ErrorText>
      <Button title={last ? 'Build my resume' : 'Next'} onPress={() => void next()} busy={busy} />
      {step > 0 && (
        <Button
          title="Back"
          variant="secondary"
          disabled={busy}
          onPress={() => {
            setError(null);
            setStep(step - 1);
          }}
        />
      )}
    </Screen>
  );
}
