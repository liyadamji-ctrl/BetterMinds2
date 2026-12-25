import { router } from 'expo-router';
import { useState } from 'react';

import { AgeCheck } from '@/components/AgeCheck';
import { Button, ErrorText, Field, Screen, T } from '@/components/ui';
import { ApiError, getSupabase, messageOf, SITE_URL } from '@/lib/api';
import { useSession } from '@/lib/session';

const MIN_PASSWORD = 6;

export default function SignUp() {
  const { reload } = useSession();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [oldEnough, setOldEnough] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  async function signUp() {
    setBusy(true);
    setError(null);
    try {
      const supabase = await getSupabase();
      const address = email.trim();
      const { data, error: failed } = await supabase.auth.signUp({
        email: address,
        password,
        options: {
          emailRedirectTo: `${SITE_URL}/email-confirmed`,
          data: { name: name.trim(), account_type: 'seeker', ageConfirmedAt: new Date().toISOString() },
        },
      });
      if (failed) throw new ApiError(failed.message, 400);
      if (data.session) await reload();
      else setSentTo(address);
    } catch (e) {
      setError(messageOf(e));
    } finally {
      setBusy(false);
    }
  }

  if (sentTo) {
    return (
      <Screen>
        <T kind="title">Check your email</T>
        <T>We sent a link to {sentTo}. Tap it, then come back here and log in.</T>
        <Button title="Back to log in" onPress={() => router.back()} />
      </Screen>
    );
  }

  const ready = name.trim() && email.trim() && password.length >= MIN_PASSWORD && oldEnough;
  return (
    <Screen>
      <T kind="title">Create your account</T>
      <Field label="Full name" value={name} onChangeText={setName} textContentType="name" autoComplete="name" />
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
        hint={`At least ${MIN_PASSWORD} characters`}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        textContentType="newPassword"
      />
      <AgeCheck value={oldEnough} onChange={setOldEnough} />
      <ErrorText>{error}</ErrorText>
      <Button title="Create account" onPress={() => void signUp()} busy={busy} disabled={!ready} />
    </Screen>
  );
}
