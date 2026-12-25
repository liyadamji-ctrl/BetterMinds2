import { router } from 'expo-router';
import { useState } from 'react';
import { Image, View } from 'react-native';

import { Button, ErrorText, Field, Screen, T } from '@/components/ui';
import { ApiError, getSupabase, messageOf, SITE_URL } from '@/lib/api';
import { useSession } from '@/lib/session';

export default function SignIn() {
  const { reload } = useSession();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function signIn() {
    setBusy(true);
    setError(null);
    try {
      const supabase = await getSupabase();
      const { error: failed } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (failed) throw new ApiError(failed.message, 400);
      await reload();
    } catch (e) {
      setError(messageOf(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <View style={{ alignItems: 'center', gap: 14, paddingTop: 48, paddingBottom: 12 }}>
        <Image
          source={require('../../assets/icon.png')}
          style={{ width: 76, height: 76, borderRadius: 18 }}
          accessibilityIgnoresInvertColors
        />
        <T kind="title">Prepped</T>
        <T style={{ textAlign: 'center' }}>Your resume, interviews and jobs, all in one place.</T>
      </View>
      <Field
        label="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="email-address"
        textContentType="username"
      />
      <Field
        label="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        textContentType="password"
        onSubmitEditing={() => void signIn()}
      />
      <ErrorText>{error}</ErrorText>
      <Button title="Log in" onPress={() => void signIn()} busy={busy} disabled={!email.trim() || !password} />
      <Button title="Create an account" variant="secondary" onPress={() => router.push('/sign-up')} />
      <T kind="small" style={{ textAlign: 'center' }}>
        Use the same email and password as {SITE_URL.replace(/^https?:\/\/(www\.)?/, '')}.
      </T>
    </Screen>
  );
}
