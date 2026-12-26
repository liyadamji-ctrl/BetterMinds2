import { useState } from 'react';

import { AGE_LABEL, RolePicker } from '@/components/AccountParts';
import { AuthPage } from '@/components/Shell';
import { Button, Checkbox, Col, ErrorText, Field, Row, T } from '@/components/ui';
import { api } from '@/lib/api';
import { useSession } from '@/lib/session';
import { useTask } from '@/lib/useTask';

const FIELDS = {
  CUSTOMER: [
    {
      name: 'targetField',
      label: 'What field are you targeting?',
      placeholder: 'e.g. Software Engineering, Data Science, Marketing…',
    },
    {
      name: 'currentStatus',
      label: 'Current Status',
      placeholder: 'e.g. Undergraduate Student, Recent Graduate, Career Changer',
    },
    { name: 'location', label: 'Location', placeholder: 'e.g. San Francisco, CA' },
    { name: 'linkedin', label: 'LinkedIn URL (optional)', placeholder: 'https://linkedin.com/in/yourprofile' },
  ],
  COMPANY: [
    { name: 'industry', label: 'Industry', placeholder: 'e.g. Technology, Finance, Healthcare, Retail…' },
    { name: 'size', label: 'Company Size', placeholder: 'e.g. 1–10, 11–50, 51–200, 500+' },
    { name: 'website', label: 'Website (optional)', placeholder: 'https://yourcompany.com' },
    { name: 'location', label: 'Headquarters', placeholder: 'e.g. New York, NY' },
  ],
} as const;

type Role = keyof typeof FIELDS;

/**
 * The website's profile questions after sign-up. People who made their account
 * on the website only see the age check, which the website doesn't have yet.
 */
export default function Onboarding() {
  const session = useSession();
  const me = session.status === 'signedIn' ? session.me : null;
  const [role, setRole] = useState<Role>(me?.role === 'COMPANY' ? 'COMPANY' : 'CUSTOMER');
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [oldEnough, setOldEnough] = useState(false);
  const { busy, error, run } = useTask<'save'>();

  if (!me) return null;
  const { ageConfirmed } = session;
  const blocked = busy !== null || (!ageConfirmed && !oldEnough);

  const submit = (skip: boolean) =>
    run('save', async () => {
      if (!ageConfirmed) await session.savePermissions({ ageConfirmedAt: new Date().toISOString() });
      if (me.needsOnboarding) {
        const profileData = Object.fromEntries(FIELDS[role].map((f) => [f.name, answers[f.name] ?? '']));
        await api('/api/profile', {
          method: 'POST',
          body: { role, needsOnboarding: false, profileData: skip ? undefined : profileData },
        });
      }
      await session.reload();
    });

  const ageCheck = !ageConfirmed && <Checkbox label={AGE_LABEL} value={oldEnough} onChange={setOldEnough} />;

  if (!me.needsOnboarding) {
    return (
      <AuthPage>
        <T kind="title">One quick check</T>
        {ageCheck}
        <ErrorText>{error}</ErrorText>
        <Row gap={12}>
          <Button title={busy ? 'Saving…' : 'Continue'} onPress={() => void submit(true)} disabled={blocked} grow />
          <Button title="Log out" variant="ghost" onPress={() => void session.signOut()} />
        </Row>
      </AuthPage>
    );
  }

  return (
    <AuthPage>
      <Col gap={8}>
        <T kind="title">Welcome. Let’s set up your profile</T>
        <T kind="md" color="muted">
          This helps us personalize your experience. You can update it later.
        </T>
      </Col>
      <RolePicker
        value={role}
        onChange={setRole}
        choices={[
          { value: 'CUSTOMER', label: '🎓 Job Seeker' },
          { value: 'COMPANY', label: '🏢 Employer' },
        ]}
      />
      <Col gap={16}>
        <T weight="medium">
          {role === 'COMPANY'
            ? 'Tell us about your company (optional — you can fill this in later)'
            : 'Tell us about yourself (optional — you can fill this in later)'}
        </T>
        {FIELDS[role].map((f) => (
          <Field
            key={f.name}
            label={f.label}
            placeholder={f.placeholder}
            value={answers[f.name] ?? ''}
            onChangeText={(value) => setAnswers((a) => ({ ...a, [f.name]: value }))}
            {...((f.name === 'linkedin' || f.name === 'website') && {
              autoCapitalize: 'none',
              autoCorrect: false,
              keyboardType: 'url',
            })}
          />
        ))}
        {ageCheck}
        <ErrorText>{error}</ErrorText>
        <Row gap={12} style={{ paddingTop: 8 }}>
          <Button title={busy ? 'Saving…' : 'Save and continue'} onPress={() => void submit(false)} disabled={blocked} grow />
          <Button title="Skip for now" variant="ghost" onPress={() => void submit(true)} disabled={blocked} />
        </Row>
      </Col>
    </AuthPage>
  );
}
