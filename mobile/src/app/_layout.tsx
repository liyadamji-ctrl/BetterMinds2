import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from '@expo-google-fonts/inter';
import { Newsreader_400Regular, Newsreader_500Medium, Newsreader_700Bold, useFonts } from '@expo-google-fonts/newsreader';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider as NavigationTheme } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { AiPermissionProvider } from '@/components/AiPermission';
import { AuthPage } from '@/components/Shell';
import { Button, ErrorText, T } from '@/components/ui';
import { SessionProvider, useSession } from '@/lib/session';
import { ThemeProvider, useColors, useTheme } from '@/lib/theme';

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsReady, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    Newsreader_400Regular,
    Newsreader_500Medium,
    Newsreader_700Bold,
  });
  if (!fontsReady && !fontError) return null;
  return (
    <ThemeProvider>
      <SessionProvider>
        <AiPermissionProvider>
          <Screens />
        </AiPermissionProvider>
      </SessionProvider>
    </ThemeProvider>
  );
}

/** Decides which pages exist for this person. Addresses match the website's. */
function Screens() {
  const session = useSession();
  const { mode } = useTheme();
  const c = useColors();
  const base = mode === 'dark' ? DarkTheme : DefaultTheme;
  const loading = session.status === 'loading';

  useEffect(() => {
    if (!loading) void SplashScreen.hideAsync();
  }, [loading]);

  if (loading) return null;
  if (session.status === 'error') {
    return (
      <AuthPage>
        <T kind="title">Can&apos;t open Prepped</T>
        <ErrorText>{session.message}</ErrorText>
        <Button title="Try again" onPress={() => void session.reload()} />
      </AuthPage>
    );
  }

  const signedIn = session.status === 'signedIn';
  const ready = signedIn && session.ageConfirmed && !session.me.needsOnboarding;
  const student = ready && session.me.role !== 'COMPANY';
  // Where to go when the current page stops being available, such as after logging in.
  const home = { name: !signedIn ? 'index' : !ready ? 'onboarding' : student ? 'dashboard' : 'company/index' };
  return (
    <NavigationTheme
      value={{
        ...base,
        colors: { ...base.colors, background: c.page, card: c.page, text: c.ink, border: c.line, primary: c.brand },
      }}>
      <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Protected guard={!signedIn} redirectTo={home}>
          <Stack.Screen name="index" />
          <Stack.Screen name="login" />
          <Stack.Screen name="signup" />
          <Stack.Screen name="forgot-password" />
          <Stack.Screen name="verify-email" />
        </Stack.Protected>
        <Stack.Protected guard={signedIn && !ready} redirectTo={home}>
          <Stack.Screen name="onboarding" />
        </Stack.Protected>
        <Stack.Protected guard={ready && !student} redirectTo={home}>
          <Stack.Screen name="company/index" />
          <Stack.Screen name="company/jobs/index" />
          <Stack.Screen name="company/jobs/new" />
          <Stack.Screen name="company/jobs/[id]/edit" />
          <Stack.Screen name="company/jobs/[id]/applicants" />
        </Stack.Protected>
        <Stack.Protected guard={student} redirectTo={home}>
          <Stack.Screen name="dashboard" />
          <Stack.Screen name="resume-builder/index" />
          <Stack.Screen name="resume-builder/[format]" />
          <Stack.Screen name="resume-builder/from-cv" />
          <Stack.Screen name="resume-builder/edit/[id]" />
          <Stack.Screen name="resume-analyzer" />
          <Stack.Screen name="jobs/index" />
          <Stack.Screen name="jobs/[id]" />
          <Stack.Screen name="jobs/applications" />
          <Stack.Screen name="cover-letters/index" />
          <Stack.Screen name="cover-letters/new" />
          <Stack.Screen name="cover-letters/[id]" />
          <Stack.Screen name="email-templates" />
          <Stack.Screen name="internships" />
          <Stack.Screen name="programs" />
          <Stack.Screen name="interview/index" />
          <Stack.Screen name="interview/new" />
          <Stack.Screen name="interview/[id]" />
        </Stack.Protected>
        <Stack.Protected guard={ready} redirectTo={home}>
          <Stack.Screen name="account" />
        </Stack.Protected>
      </Stack>
    </NavigationTheme>
  );
}
