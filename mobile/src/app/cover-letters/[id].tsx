import * as Clipboard from 'expo-clipboard';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { useAskAi } from '@/components/AiPermission';
import { DocumentScreen, type OpenDocument } from '@/components/DocumentScreen';
import { Button, Field, Panel, Row, T } from '@/components/ui';
import { api } from '@/lib/api';
import { htmlToText } from '@/lib/text';
import type { CoverLetter } from '@/lib/types';

export default function EditCoverLetter() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const path = `/api/cover-letters/${id}`;
  const [revising, setRevising] = useState(false);
  return (
    <DocumentScreen
      path={path}
      load={async () => {
        const { coverLetter } = await api<{ coverLetter: CoverLetter }>(path);
        return { title: `${coverLetter.jobTitle} at ${coverLetter.companyName}`, html: coverLetter.htmlContent };
      }}
      hint="Tap directly into the letter below to edit it."
      wordLabel="Download"
      actions={(doc) => (
        <>
          <Button
            title="Regenerate"
            variant="secondary"
            onPress={() => setRevising(!revising)}
            disabled={doc.busy === 'revise'}
          />
          <Button
            title="Copy"
            variant="secondary"
            onPress={() => void doc.run('copy', () => Clipboard.setStringAsync(htmlToText(doc.html())))}
          />
        </>
      )}
      moreActions={<Button title="Start Over" variant="ghost" onPress={() => router.push('/cover-letters/new')} />}
      panel={(doc) => revising && <Revise path={path} doc={doc} close={() => setRevising(false)} />}
    />
  );
}

function Revise({ path, doc, close }: { path: string; doc: OpenDocument; close: () => void }) {
  const askAi = useAskAi();
  const [feedback, setFeedback] = useState('');
  const busy = doc.busy === 'revise';

  async function revise() {
    if (!(await askAi())) return;
    await doc.run('revise', async () => {
      const { coverLetter } = await api<{ coverLetter: CoverLetter }>(`${path}/regenerate`, {
        method: 'POST',
        // What's on screen, so the new version builds on any edits.
        body: { feedback: feedback.trim(), currentHtml: doc.html() },
      });
      doc.showSaved(coverLetter.htmlContent);
      close();
    });
  }

  return (
    <Panel bg="soft" border="sky" padding={16} gap={12}>
      <Field
        label="What would you like to change?"
        placeholder="e.g. Make it shorter and more confident, and mention my Python project in the second paragraph."
        value={feedback}
        onChangeText={setFeedback}
        multiline
        maxLength={1000}
        editable={!busy}
      />
      <Row gap={8}>
        <Button
          title={busy ? 'Revising…' : 'Revise letter'}
          onPress={() => void revise()}
          disabled={busy || !feedback.trim()}
        />
        <Button title="Cancel" variant="ghost" onPress={close} disabled={busy} />
      </Row>
      <T kind="xs" color="muted">
        Your current text, including any edits you’ve made, is used as the starting point.
      </T>
    </Panel>
  );
}
