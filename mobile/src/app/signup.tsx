import { router } from 'expo-router';
import Building2 from 'lucide-react-native/icons/building-2';
import GraduationCap from 'lucide-react-native/icons/graduation-cap';
import { useState } from 'react';

import { AGE_LABEL, MIN_AGE, RolePicker } from '@/components/AccountParts';
import { AuthPage } from '@/components/Shell';
import { Button, Checkbox, Col, ErrorText, Field, Link, T } from '@/components/ui';
import { ApiError, getSupabase, SITE_URL } from '@/lib/api';
import { useSession } from '@/lib/session';
import { useColors } from '@/lib/theme';
import { useTask } from '@/lib/useTask';

const MIN_PASSWORD = 6;

export default function SignUp() {
  const c = useColors();
  const { reload } = useSession();
  const [accountType, setAccountType] = useState<'seeker' | 'employer'>('seeker');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [oldEnough, setOldEnough] = useState(false);
  const { busy, error, setError, run } = useTask<'signup'>();

  function submit() {
    if (!name.trim() || !email.trim()) return setError('Please fill in every box.');
    if (password.length < MIN_PASSWORD) return setError(`Your password needs at least ${MIN_PASSWORD} characters.`);
    if (!oldEnough) return setError(`You have to be at least ${MIN_AGE} to use Prepped.`);
    void run('signup', async () => {
      const supabase = await getSupabase();
      const address = email.trim();
      const { data, error: failed } = await supabase.auth.signUp({
        email: address,
        password,
        options: {
          emailRedirectTo: `${SITE_URL}/email-confirmed`,
          data: { name: name.trim(), account_type: accountType, ageConfirmedAt: new Date().toISOString() },
        },
      });
      if (failed) throw new ApiError(failed.message, 400);
      if (data.session) await reload();
      else router.push({ pathname: '/verify-email', params: { email: address } });
    });
  }

  return (
    <AuthPage>
      <Col gap={8}>
        <T kind="title">Create Your Account</T>
        <T kind="md" color="muted">
          Already have one?{' '}
          <Link kind="md" weight="semibold" onPress={() => router.replace('/login')}>
            Log in
          </Link>
        </T>
      </Col>
      <RolePicker
        value={accountType}
        onChange={setAccountType}
        choices={[
          {
            value: 'seeker',
            label: 'Job Seeker',
            icon: <GraduationCap size={26} color={c.brand} />,
            description: 'Build your resume, find internships, and prep for interviews',
          },
          {
            value: 'employer',
            label: 'Employer',
            icon: <Building2 size={26} color={c.brand} />,
            description: 'Post jobs, find candidates, and review resumes with AI',
          },
        ]}
      />
      <Col gap={16}>
        <Field
          label={accountType === 'employer' ? 'Company name' : 'Full name'}
          value={name}
          onChangeText={setName}
          textContentType={accountType === 'employer' ? 'organizationName' : 'name'}
        />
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
        <Field label="Password" value={password} onChangeText={setPassword} secureTextEntry textContentType="newPassword" autoComplete="new-password" />
        <Checkbox label={AGE_LABEL} value={oldEnough} onChange={setOldEnough} />
        <ErrorText>{error}</ErrorText>
        <Button title={busy ? 'Creating account…' : 'Create account'} onPress={submit} disabled={busy !== null} />
      </Col>
      <T kind="xs" color="muted" style={{ textAlign: 'center' }}>
        Signing up as {accountType === 'employer' ? 'an Employer' : 'a Job Seeker'}
      </T>
    </AuthPage>
  );
}
