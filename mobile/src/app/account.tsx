import { useState } from 'react';
import { Alert, Switch } from 'react-native';

import { Page } from '@/components/Shell';
import { Button, Card, ErrorText, Link, PageTitle, Row, T } from '@/components/ui';
import { api, SITE_URL } from '@/lib/api';
import { emailUs, openLink } from '@/lib/links';
import { useSession } from '@/lib/session';
import { useTask } from '@/lib/useTask';

const AI_LABEL = 'Share my text with our AI provider';

/** App only: Apple and Google require that people can delete their account here. */
export default function Account() {
  const session = useSession();
  const { busy, error, run } = useTask<'ai' | 'delete'>();
  const [ai, setAi] = useState(session.aiAllowed);

  if (session.status !== 'signedIn') return null;
  const { me } = session;
  const isEmployer = me.role === 'COMPANY';

  function changeAi(on: boolean) {
    setAi(on);
    void run('ai', async () => {
      try {
        await session.savePermissions({ aiAllowedAt: on ? new Date().toISOString() : null });
      } catch (e) {
        setAi(!on);
        throw e;
      }
    });
  }

  const deleteAccount = () =>
    run('delete', async () => {
      await api('/api/account', { method: 'DELETE' });
      await session.signOut();
    });

  function confirmDelete() {
    Alert.alert(
      'Delete your account?',
      isEmployer
        ? "This permanently deletes your job postings and every application to them, here and on the website. This can't be undone."
        : "This permanently deletes your resumes, results, cover letters, interviews and applications, here and on the website. If you pay for Pro, it ends right away. This can't be undone.",
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete account', style: 'destructive', onPress: () => void deleteAccount() },
      ],
    );
  }

  return (
    <Page>
      <PageTitle title="Account" />
      <Card gap={4}>
        {me.name && (
          <T kind="base" weight="semibold">
            {me.name}
          </T>
        )}
        <T color="muted">{me.email}</T>
      </Card>
      <Card gap={8}>
        <Row gap={16}>
          <T kind="base" weight="semibold" style={{ flex: 1 }}>
            {AI_LABEL}
          </T>
          <Switch value={ai} onValueChange={changeAi} disabled={busy === 'ai'} accessibilityLabel={AI_LABEL} />
        </Row>
        <T color="muted">
          {isEmployer
            ? 'Screening applicants with AI sends your job posting and their resumes, without contact details, to Groq.'
            : 'Resume analysis, cover letters, interview practice, AI editing and AI search suggestions send your text to Groq.'}{' '}
          If you turn this off, the app stops sending anything new.
        </T>
      </Card>
      <Row gap={20}>
        <Link onPress={() => openLink(`${SITE_URL}/privacy`)}>Privacy policy</Link>
        <Link onPress={() => emailUs('Help with Prepped')}>Contact us</Link>
      </Row>
      <ErrorText>{error}</ErrorText>
      <Row>
        <Button
          title={busy === 'delete' ? 'Deleting…' : 'Delete account'}
          variant="danger"
          onPress={confirmDelete}
          disabled={busy === 'delete'}
        />
      </Row>
    </Page>
  );
}
