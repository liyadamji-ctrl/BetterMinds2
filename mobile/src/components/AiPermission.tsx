import { createContext, use, useRef, useState, type ReactNode } from 'react';
import { Modal, Pressable, View } from 'react-native';

import { useSession } from '@/lib/session';
import { useTask } from '@/lib/useTask';
import { Button, Card, ErrorText, Row, T } from './ui';

const AskContext = createContext<() => Promise<boolean>>(async () => false);

/**
 * Call before anything is sent to the AI provider. Resolves to true if the
 * person has allowed it. The first time, this asks them. They can undo it in Account.
 */
export const useAskAi = () => use(AskContext);

export function AiPermissionProvider({ children }: { children: ReactNode }) {
  const session = useSession();
  const { aiAllowed, savePermissions } = session;
  const isEmployer = session.status === 'signedIn' && session.me.role === 'COMPANY';
  const [open, setOpen] = useState(false);
  const answer = useRef<((allowed: boolean) => void) | null>(null);
  const { busy, error, setError, run } = useTask<'allow'>();

  function ask(): Promise<boolean> {
    if (aiAllowed) return Promise.resolve(true);
    setError(null);
    setOpen(true);
    return new Promise((resolve) => {
      answer.current = resolve;
    });
  }

  function finish(allowed: boolean) {
    setOpen(false);
    answer.current?.(allowed);
    answer.current = null;
  }

  const allow = () =>
    run('allow', async () => {
      await savePermissions({ aiAllowedAt: new Date().toISOString() });
      finish(true);
    });

  return (
    <AskContext value={ask}>
      {children}
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => finish(false)}>
        <View style={{ flex: 1, justifyContent: 'center', padding: 16 }}>
          <Pressable
            accessible={false}
            onPress={() => finish(false)}
            style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(28, 39, 51, 0.4)' }}
          />
          <Card gap={12}>
            <T kind="subheading">Can we share {isEmployer ? 'this' : 'your text'} with our AI provider?</T>
            {isEmployer ? (
              <T>
                Prepped&apos;s AI screening runs on a company called Groq. We send Groq your job posting and each
                applicant&apos;s resume, with their contact details removed first.
              </T>
            ) : (
              <T>
                Prepped&apos;s AI features run on a company called Groq. When you use one, we send Groq what it needs:
                your resume or CV, including your name and contact details if they&apos;re in it, your cover letters, the
                jobs you enter or search for, and your interview answers as text.
              </T>
            )}
            <T>Groq&apos;s AI writes the feedback you see. Nothing is sent until you allow it.</T>
            <T color="muted">You can change your mind any time in Account.</T>
            <ErrorText>{error}</ErrorText>
            <Row gap={8}>
              <Button title="Allow" onPress={() => void allow()} disabled={busy !== null} />
              <Button title="Not now" variant="ghost" onPress={() => finish(false)} />
            </Row>
          </Card>
        </View>
      </Modal>
    </AskContext>
  );
}
