import { router, useLocalSearchParams } from 'expo-router';
import Mail from 'lucide-react-native/icons/mail';
import { useState } from 'react';
import { View } from 'react-native';

import { AuthPage } from '@/components/Shell';
import { Button, Col, ErrorText, Link, T } from '@/components/ui';
import { ApiError, getSupabase, SITE_URL } from '@/lib/api';
import { useColors } from '@/lib/theme';
import { useTask } from '@/lib/useTask';

export default function VerifyEmail() {
  const c = useColors();
  const { email } = useLocalSearchParams<{ email: string }>();
  const [resent, setResent] = useState(false);
  const { busy, error, run } = useTask<'resend'>();

  const resend = () =>
    run('resend', async () => {
      const supabase = await getSupabase();
      const { error: failed } = await supabase.auth.resend({
        type: 'signup',
        email,
        options: { emailRedirectTo: `${SITE_URL}/email-confirmed` },
      });
      if (failed) throw new ApiError(failed.message, 400);
      setResent(true);
    });

  return (
    <AuthPage>
      <View
        style={{
          alignSelf: 'center',
          width: 56,
          height: 56,
          borderRadius: 28,
          backgroundColor: c.soft,
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        <Mail size={26} color={c.brand} />
      </View>
      <Col gap={8}>
        <T kind="title" style={{ textAlign: 'center' }}>
          Check Your Inbox
        </T>
        <T color="muted" style={{ textAlign: 'center' }}>
          We sent a verification link to <T weight="bold">{email}</T>. Tap it to activate your account, then come back
          here and log in.
        </T>
      </Col>
      <Col gap={4} style={{ borderRadius: 14, backgroundColor: c.sunken, padding: 16 }}>
        <T weight="medium" style={{ textAlign: 'center' }}>
          Didn’t get it?
        </T>
        <T color="muted" style={{ textAlign: 'center' }}>
          Check your spam folder, or resend the link below.
        </T>
      </Col>
      {resent ? (
        <T weight="medium" color="success" style={{ textAlign: 'center' }}>
          Link resent — check your inbox again.
        </T>
      ) : (
        <Button
          title={busy ? 'Resending…' : 'Resend verification email'}
          variant="secondary"
          onPress={() => void resend()}
          disabled={busy !== null}
        />
      )}
      <ErrorText>{error}</ErrorText>
      <View style={{ alignItems: 'center' }}>
        <Link weight="semibold" onPress={() => router.dismissTo('/login')}>
          Back to log in
        </Link>
      </View>
    </AuthPage>
  );
}
