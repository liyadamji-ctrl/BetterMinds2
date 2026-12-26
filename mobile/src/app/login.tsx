import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { AuthPage } from '@/components/Shell';
import { Button, Col, ErrorText, Field, Link, T } from '@/components/ui';
import { ApiError, getSupabase } from '@/lib/api';
import { useSession } from '@/lib/session';
import { useTask } from '@/lib/useTask';

export default function Login() {
  const { reload } = useSession();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { busy, error, setError, run } = useTask<'login'>();

  function logIn() {
    if (!email.trim() || !password) return setError('Enter your email and password.');
    void run('login', async () => {
      const supabase = await getSupabase();
      const { error: failed } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (failed) throw new ApiError(failed.message, 400);
      await reload();
    });
  }

  return (
    <AuthPage>
      <Col gap={8}>
        <T kind="title">Welcome Back</T>
        <T kind="md" color="muted">
          New here?{' '}
          <Link kind="md" weight="semibold" onPress={() => router.replace('/signup')}>
            Create a free account
          </Link>
        </T>
      </Col>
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
        <Field label="Password" value={password} onChangeText={setPassword} secureTextEntry textContentType="password" autoComplete="current-password" />
        <View style={{ alignItems: 'flex-end', marginTop: -8 }}>
          <Link weight="semibold" onPress={() => router.push('/forgot-password')}>
            Forgot password?
          </Link>
        </View>
        <ErrorText>{error}</ErrorText>
        <Button
          title={busy ? 'Logging In…' : 'Log In'}
          onPress={logIn}
          disabled={busy !== null}
        />
      </Col>
    </AuthPage>
  );
}
