import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { DocumentScreen, type AiSheet } from '@/components/DocumentScreen';
import { Button, Card, Choice, ErrorText, Field, T } from '@/components/ui';
import { api, messageOf } from '@/lib/api';
import type { Resume } from '@/lib/types';

export default function ResumeScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const path = `/api/resumes/${id}`;
  return (
    <DocumentScreen
      path={path}
      load={async () => {
        const { resume } = await api<{ resume: Resume }>(path);
        return { title: resume.title, html: resume.htmlContent };
      }}
      wordNote="The Word version uses your original answers, so it won't include edits you made on this page."
      deleteTitle="Delete this resume?"
      deleteMessage="Applications you sent with it are deleted too. This can't be undone."
      aiLabel="Edit with AI"
      aiNeedsText
      renderAi={(sheet) => <Rewrite {...sheet} />}
    />
  );
}

const PRESETS = ['Make it shorter', 'Make it stronger', 'Use action verbs', 'Fix grammar'].map((p) => ({
  value: p,
  label: p,
}));

function Rewrite({ picked, replacePicked, close }: AiSheet) {
  const [instruction, setInstruction] = useState('');
  const [suggestion, setSuggestion] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function rewrite() {
    setBusy(true);
    setError(null);
    try {
      const { text } = await api<{ text: string }>('/api/cv-to-resume/rewrite', {
        method: 'POST',
        body: { text: picked, instruction: instruction.trim() },
      });
      setSuggestion(text);
    } catch (e) {
      setError(messageOf(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <T kind="title">Edit with AI</T>
      <Card>
        <T kind="small">Now</T>
        <T>{picked}</T>
      </Card>
      {suggestion && (
        <Card>
          <T kind="small">New</T>
          <T>{suggestion}</T>
          <Button
            title="Use this"
            onPress={() => {
              replacePicked(suggestion);
              close();
            }}
          />
        </Card>
      )}
      <Choice options={PRESETS} value={instruction} onChange={setInstruction} />
      <Field
        label="What should change?"
        placeholder="Rewrite it for a marketing internship"
        value={instruction}
        onChangeText={setInstruction}
        maxLength={300}
      />
      <ErrorText>{error}</ErrorText>
      <Button
        title={suggestion ? 'Try again' : 'Rewrite'}
        variant={suggestion ? 'secondary' : 'primary'}
        onPress={() => void rewrite()}
        busy={busy}
        disabled={instruction.trim().length < 3}
      />
    </>
  );
}
