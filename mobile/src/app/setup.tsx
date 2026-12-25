import { useState } from 'react';

import { AgeCheck } from '@/components/AgeCheck';
import { Button, ErrorText, Field, Screen, T } from '@/components/ui';
import { api, messageOf } from '@/lib/api';
import { useSession } from '@/lib/session';

/** After sign-up: the same optional profile questions as the website, plus the age check. */
export default function Setup() {
  const session = useSession();
  const [oldEnough, setOldEnough] = useState(false);
  const [answers, setAnswers] = useState({ targetField: '', currentStatus: '', location: '', linkedin: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (session.status !== 'signedIn') return null;
  const { me, ageConfirmed } = session;
  // Employers' details have their own questions, on the website.
  const askProfile = me.needsOnboarding && me.role === 'CUSTOMER';
  const set = (key: keyof typeof answers) => (value: string) => setAnswers((a) => ({ ...a, [key]: value }));

  async function save() {
    setBusy(true);
    setError(null);
    try {
      if (!ageConfirmed) await session.savePermissions({ ageConfirmedAt: new Date().toISOString() });
      if (me.needsOnboarding) {
        const filled = Object.values(answers).some((v) => v.trim());
        await api('/api/profile', {
          method: 'POST',
          body: { needsOnboarding: false, ...(askProfile && filled ? { profileData: answers } : {}) },
        });
      }
      await session.reload();
    } catch (e) {
      setError(messageOf(e));
      setBusy(false);
    }
  }

  return (
    <Screen>
      <T kind="title">{askProfile ? 'Tell us about you' : 'One quick check'}</T>
      {!ageConfirmed && <AgeCheck value={oldEnough} onChange={setOldEnough} />}
      {askProfile && (
        <>
          <T>All of these are optional.</T>
          <Field
            label="What field are you interested in?"
            placeholder="Marketing, software, healthcare…"
            value={answers.targetField}
            onChangeText={set('targetField')}
          />
          <Field
            label="Where are you now?"
            placeholder="High school junior, college freshman…"
            value={answers.currentStatus}
            onChangeText={set('currentStatus')}
          />
          <Field
            label="Location"
            placeholder="Atlanta, GA"
            value={answers.location}
            onChangeText={set('location')}
          />
          <Field
            label="LinkedIn link"
            placeholder="linkedin.com/in/yourname"
            value={answers.linkedin}
            onChangeText={set('linkedin')}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
          />
        </>
      )}
      <ErrorText>{error}</ErrorText>
      <Button title="Continue" onPress={() => void save()} busy={busy} disabled={!ageConfirmed && !oldEnough} />
      <Button title="Log out" variant="secondary" onPress={() => void session.signOut()} />
    </Screen>
  );
}
