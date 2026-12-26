import * as WebBrowser from 'expo-web-browser';
import { useEffect, useState } from 'react';
import { Alert, Linking } from 'react-native';

import { getConfig } from './api';

/** Opens a website on top of the app, so closing it comes straight back. */
export function openLink(url: string) {
  void WebBrowser.openBrowserAsync(url).catch(() => {});
}

/** The same feedback form the website links to, or null if there isn't one. */
export function useFeedbackUrl(): string | null {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    getConfig()
      .then((config) => setUrl(config.feedbackUrl ?? null))
      .catch(() => {});
  }, []);
  return url;
}

export const SUPPORT_EMAIL = 'hello.preppedai@gmail.com';

/** Opens a new email to Prepped, or shows the address if no mail app is set up. */
export function emailUs(subject: string) {
  void Linking.openURL(`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}`).catch(() =>
    Alert.alert('Email us', `Write to ${SUPPORT_EMAIL} and we'll help.`),
  );
}
