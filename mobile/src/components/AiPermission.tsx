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
      <T kind="heading">Can we share your resume with our AI provider?</T>
      <T>
        To analyze your resume, Prepped sends its full text, including your name and contact details if they&apos;re in
        it, to a company called Groq. We also send the job title and description you enter.
      </T>
      <T>Groq&apos;s AI writes the feedback you see. Nothing is sent until you allow it.</T>
      <T kind="small">You can change your mind any time in Account.</T>
      <ErrorText>{error}</ErrorText>
      <Button title="Allow" onPress={() => void allow()} busy={busy} />
    </Card>
  );
}
