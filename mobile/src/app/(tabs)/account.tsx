import { useState } from 'react';
import { Alert, Switch, View } from 'react-native';

import { Button, Card, ErrorText, Screen, T } from '@/components/ui';
import { api, messageOf } from '@/lib/api';
import { useSession } from '@/lib/session';

const AI_LABEL = 'Share my text with our AI provider';

export default function Account() {
  const session = useSession();
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [savingAi, setSavingAi] = useState(false);

  if (session.status !== 'signedIn') return null;
  const { me, aiAllowed } = session;

  async function setAi(on: boolean) {
    setSavingAi(true);
    setError(null);
    try {
      await session.savePermissions({ aiAllowedAt: on ? new Date().toISOString() : null });
    } catch (e) {
      setError(messageOf(e));
    } finally {
      setSavingAi(false);
    }
  }

  async function deleteAccount() {
    setDeleting(true);
    setError(null);
    try {
      await api('/api/account', { method: 'DELETE' });
      await session.signOut();
    } catch (e) {
      setError(messageOf(e));
      setDeleting(false);
    }
  }

  function confirmDelete() {
    Alert.alert(
      'Delete your account?',
      "This permanently deletes your resumes, results, cover letters, interviews and applications, here and on the website. If you pay for Pro, it ends right away. This can't be undone.",
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete account', style: 'destructive', onPress: () => void deleteAccount() },
      ],
    );
  }

  return (
    <Screen>
      <T kind="title">Account</T>
      <Card>
        {me.name && <T kind="bold">{me.name}</T>}
        <T>{me.email}</T>
      </Card>
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
          <T kind="bold" style={{ flex: 1 }}>
            {AI_LABEL}
          </T>
          <Switch
            value={aiAllowed}
            onValueChange={(on) => void setAi(on)}
            disabled={savingAi}
            accessibilityLabel={AI_LABEL}
          />
        </View>
        <T kind="small">
          Resume analysis, cover letters, interview practice and AI editing send your text to Groq. If you turn this off, the app stops sending anything new.
        </T>
      </Card>
      <ErrorText>{error}</ErrorText>
      <Button title="Log out" variant="secondary" onPress={() => void session.signOut()} />
      <Button title="Delete account" variant="danger" onPress={confirmDelete} busy={deleting} />
    </Screen>
  );
}
