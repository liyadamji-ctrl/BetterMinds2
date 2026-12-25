import { router } from 'expo-router';

import { AuthPage } from '@/components/Shell';
import { Button, Col, T } from '@/components/ui';
import { SITE_URL } from '@/lib/api';
import { openLink } from '@/lib/links';
import { useSession } from '@/lib/session';

/** Stands in for the employer pages until they are in the app. */
export default function Company() {
  const { signOut } = useSession();
  return (
    <AuthPage>
      <Col gap={8}>
        <T kind="title">Employers, use the website for now</T>
        <T kind="md" color="muted">
          Posting jobs and reviewing applicants isn’t in the app yet. Your account works on the website.
        </T>
      </Col>
      <Button title="Open prepped.live" onPress={() => openLink(`${SITE_URL}/login`)} />
      <Button title="Account" variant="secondary" onPress={() => router.push('/account')} />
      <Button title="Log out" variant="ghost" onPress={() => void signOut()} />
    </AuthPage>
  );
}
