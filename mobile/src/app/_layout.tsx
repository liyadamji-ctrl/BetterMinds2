import { Inter_400Regular, Inter_600SemiBold } from '@expo-google-fonts/inter';
import { Newsreader_500Medium, useFonts } from '@expo-google-fonts/newsreader';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';

import { Button, ErrorText, Screen, T } from '@/components/ui';
import { SessionProvider, useSession } from '@/lib/session';
import { useColors } from '@/lib/theme';

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsReady, fontError] = useFonts({ Newsreader_500Medium, Inter_400Regular, Inter_600SemiBold });
  const c = useColors();
  const base = useColorScheme() === 'dark' ? DarkTheme : DefaultTheme;
  if (!fontsReady && !fontError) return null;
  return (
    <ThemeProvider
      value={{
        ...base,
        colors: { ...base.colors, background: c.page, card: c.page, text: c.ink, border: c.line, primary: c.brand },
      }}>
      <SessionProvider>
        <Screens />
      </SessionProvider>
    </ThemeProvider>
  );
}

/** Decides which screens exist for this person: sign-in, setup, or the app. */
function Screens() {
  const session = useSession();
  const loading = session.status === 'loading';

  useEffect(() => {
    if (!loading) void SplashScreen.hideAsync();
  }, [loading]);

  if (loading) return null;
  if (session.status === 'error') {
    return (
      <Screen>
        <T kind="title">Can&apos;t open Prepped</T>
        <ErrorText>{session.message}</ErrorText>
        <Button title="Try again" onPress={() => void session.reload()} />
      </Screen>
    );
  }

  const signedIn = session.status === 'signedIn';
  const ready = signedIn && session.ageConfirmed && !session.me.needsOnboarding;
  return (
    <Stack screenOptions={{ headerBackButtonDisplayMode: 'minimal', headerShadowVisible: false }}>
      <Stack.Protected guard={!signedIn}>
        <Stack.Screen name="sign-in" options={{ headerShown: false }} />
        <Stack.Screen name="sign-up" options={{ title: '' }} />
      </Stack.Protected>
      <Stack.Protected guard={signedIn && !ready}>
        <Stack.Screen name="setup" options={{ title: '' }} />
      </Stack.Protected>
      <Stack.Protected guard={ready}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="resume/new" options={{ title: 'New resume' }} />
        <Stack.Screen name="resume/build/[format]" options={{ title: '' }} />
        <Stack.Screen name="resume/[id]" options={{ title: '' }} />
        <Stack.Screen name="resume/from-cv" options={{ title: 'Start from my CV' }} />
        <Stack.Screen name="cover-letters/index" options={{ title: 'Cover letters' }} />
        <Stack.Screen name="cover-letters/new" options={{ title: 'New cover letter' }} />
        <Stack.Screen name="cover-letters/[id]" options={{ title: '' }} />
        <Stack.Screen name="interview/new" options={{ title: 'New interview' }} />
        <Stack.Screen name="interview/[id]" options={{ title: '' }} />
        <Stack.Screen name="analysis/[id]" options={{ title: 'Your results' }} />
        <Stack.Screen name="jobs/[id]" options={{ title: '' }} />
        <Stack.Screen name="applications" options={{ title: 'My applications' }} />
      </Stack.Protected>
    </Stack>
  );
}
