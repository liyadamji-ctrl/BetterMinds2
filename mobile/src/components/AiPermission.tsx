import { useState } from 'react';

import { messageOf } from '@/lib/api';
import { useSession } from '@/lib/session';
import { Button, Card, ErrorText, T } from './ui';

/** Asked once, before anything is sent to the AI provider. Can be undone in Account. */
export function AiPermission() {
  const { savePermissions } = useSession();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function allow() {
    setBusy(true);
    setError(null);
    try {
      await savePermissions({ aiAllowedAt: new Date().toISOString() });
    } catch (e) {
      setError(messageOf(e));
      setBusy(false);
    }
  }

  return (
    <Card>
      <T kind="heading">Can we share your text with our AI provider?</T>
      <T>
        Prepped&apos;s AI features run on a company called Groq. When you use one, we send Groq what it needs: your
        resume or CV, including your name and contact details if they&apos;re in it, your cover letters, the jobs you
        enter, and your interview answers as text.
      </T>
      <T>Groq&apos;s AI writes the feedback and drafts you see. Nothing is sent until you allow it.</T>
      <T kind="small">You can change your mind any time in Account.</T>
      <ErrorText>{error}</ErrorText>
      <Button title="Allow" onPress={() => void allow()} busy={busy} />
    </Card>
  );
}
