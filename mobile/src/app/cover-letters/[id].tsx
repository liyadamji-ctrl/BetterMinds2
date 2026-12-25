import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { DocumentScreen, type AiSheet } from '@/components/DocumentScreen';
import { Button, ErrorText, Field, T } from '@/components/ui';
import { api, messageOf } from '@/lib/api';
import type { CoverLetter } from '@/lib/types';

export default function CoverLetterScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const path = `/api/cover-letters/${id}`;
  return (
    <DocumentScreen
      path={path}
      load={async () => {
        const { coverLetter } = await api<{ coverLetter: CoverLetter }>(path);
        return { title: `${coverLetter.jobTitle} at ${coverLetter.companyName}`, html: coverLetter.htmlContent };
      }}
      deleteTitle="Delete this cover letter?"
      deleteMessage="This can't be undone."
      aiLabel="Ask for changes"
      aiNeedsText={false}
      renderAi={(sheet) => <Revise path={path} {...sheet} />}
    />
  );
}

function Revise({ path, html, showSaved, close }: AiSheet & { path: string }) {
  const [feedback, setFeedback] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function revise() {
    setBusy(true);
    setError(null);
    try {
      const { coverLetter } = await api<{ coverLetter: CoverLetter }>(`${path}/regenerate`, {
        method: 'POST',
        body: { feedback: feedback.trim(), currentHtml: html() },
      });
      showSaved(coverLetter.htmlContent);
      close();
    } catch (e) {
      setError(messageOf(e));
      setBusy(false);
    }
  }

  return (
    <>
      <T kind="title">Ask for changes</T>
      <T>We&apos;ll start from the letter as it is now, including your edits.</T>
      <Field
        label="What would you like to change?"
        placeholder="Make it shorter, and mention my Python project"
        value={feedback}
        onChangeText={setFeedback}
        multiline
        maxLength={1000}
      />
      <ErrorText>{error}</ErrorText>
      <Button title="Rewrite my letter" onPress={() => void revise()} busy={busy} disabled={!feedback.trim()} />
    </>
  );
}
