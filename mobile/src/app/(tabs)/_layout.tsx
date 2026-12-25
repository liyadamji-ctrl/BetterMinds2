import { NativeTabs } from 'expo-router/native-tabs';

import { Button, Screen, T } from '@/components/ui';
import { useSession } from '@/lib/session';
import { useColors } from '@/lib/theme';

export default function TabsLayout() {
  const c = useColors();
  const session = useSession();

  if (session.status === 'signedIn' && session.me.role === 'COMPANY') {
    return (
      <Screen>
        <T kind="title">Employer tools are on the website</T>
        <T>Log in at prepped.live to post jobs and review applicants.</T>
        <Button title="Log out" variant="secondary" onPress={() => void session.signOut()} />
      </Screen>
    );
  }

  return (
    <NativeTabs backgroundColor={c.page} tintColor={c.brand}>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Resumes</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'doc.text', selected: 'doc.text.fill' }} />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="analyze">
        <NativeTabs.Trigger.Label>Analyze</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="sparkles" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="practice">
        <NativeTabs.Trigger.Label>Practice</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'mic', selected: 'mic.fill' }} />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="jobs">
        <NativeTabs.Trigger.Label>Jobs</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'briefcase', selected: 'briefcase.fill' }} />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="account">
        <NativeTabs.Trigger.Label>Account</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'person', selected: 'person.fill' }} />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
