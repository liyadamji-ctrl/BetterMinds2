import { router } from 'expo-router';
import { useState } from 'react';

import { AuthPage } from '@/components/Shell';
import { Button, Col, ErrorText, Field, Link, T } from '@/components/ui';
import { ApiError, getSupabase, SITE_URL } from '@/lib/api';
import { useTask } from '@/lib/useTask';

/** Sends the reset email. The new password is set on the website, from the link in it. */
export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [sentTo, setSentTo] = useState<string | null>(null);
  const { busy, error, setError, run } = useTask<'send'>();

  function send() {
    const address = email.trim();
    if (!address) return setError('Enter your email.');
    void run('send', async () => {
      const supabase = await getSupabase();
      const { error: failed } = await supabase.auth.resetPasswordForEmail(address, {
        redirectTo: `${SITE_URL}/reset-password`,
      });
      if (failed) throw new ApiError(failed.message, 400);
      setSentTo(address);
    });
  }

  return (
    <AuthPage>
      <Col gap={8}>
        <T kind="title">Reset Your Password</T>
        <T kind="md" color="muted">
          Remember it?{' '}
          <Link kind="md" weight="semibold" onPress={() => router.dismissTo('/login')}>
            Log in
          </Link>
        </T>
      </Col>
      {sentTo ? (
        <Col gap={16}>
          <T color="muted">
            If <T weight="bold">{sentTo}</T> has a Prepped account, a link to set a new password is on its way. Check
            your spam folder if you don’t see it.
          </T>
          <Button title="Send it again" variant="secondary" onPress={() => setSentTo(null)} />
        </Col>
      ) : (
        <Col gap={16}>
          <Field
            label="Email"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            textContentType="username"
            autoComplete="email"
          />
          <ErrorText>{error}</ErrorText>
          <Button title={busy ? 'Sending…' : 'Send reset link'} onPress={send} disabled={busy !== null} />
        </Col>
      )}
    </AuthPage>
  );
}
