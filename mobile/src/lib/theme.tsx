import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, use, useEffect, useState, type ReactNode } from 'react';
import { Appearance, useColorScheme } from 'react-native';

/** Prepped's Calm Coast colors. Keep in step with src/app/globals.css on the website. */
const light = {
  page: '#f5efeb',
  card: '#fbf9f7',
  sunken: '#ebe4de',
  /** The website's sunken color at 60% over the page. */
  band: '#efe9e3',
  soft: '#e3ecf3',
  line: '#e2dad3',
  lineStrong: '#7d8794',
  ink: '#1c2733',
  muted: '#5a6572',
  placeholder: '#8d949c',
  brand: '#2f4156',
  onBrand: '#ffffff',
  teal: '#567c8d',
  seafoam: '#8fb8b3',
  onSeafoam: '#1c2733',
  sky: '#c8d9e6',
  success: '#2f6b4a',
  successSoft: '#e1eee6',
  warning: '#8a6420',
  warningSoft: '#f4ead3',
  danger: '#a4483b',
  dangerSoft: '#f6e0db',
  markMid: '#8fa9c2',
  // Interview report colors
  well: '#ecfdf5',
  fair: '#e17100',
  poor: '#ec003f',
};

export type Colors = typeof light;

const dark: Colors = {
  page: '#161c23',
  card: '#1b222b',
  sunken: '#0f1318',
  band: '#12171c',
  soft: '#24303c',
  line: '#2f3a46',
  lineStrong: '#7a8796',
  ink: '#edf1f5',
  muted: '#a6b1bd',
  placeholder: '#75808b',
  brand: '#a9c6db',
  onBrand: '#13202c',
  teal: '#7fa6b8',
  seafoam: '#6f9c97',
  onSeafoam: '#0f1318',
  sky: '#22303d',
  success: '#8fd0a8',
  successSoft: '#1a2e24',
  warning: '#e0b45e',
  warningSoft: '#33290f',
  danger: '#e58e80',
  dangerSoft: '#3a201b',
  markMid: '#f5efeb',
  well: '#1a2e24',
  fair: '#e0b45e',
  poor: '#e58e80',
};

export const shadows = {
  card: '0 1px 2px rgba(28, 39, 51, 0.04), 0 8px 24px rgba(28, 39, 51, 0.06)',
  float: '0 12px 32px rgba(28, 39, 51, 0.12)',
};

export const fonts = {
  serifRegular: 'Newsreader_400Regular',
  serif: 'Newsreader_500Medium',
  serifBold: 'Newsreader_700Bold',
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
};

const KEY = 'prepped.theme';
type Mode = 'light' | 'dark';
const ThemeContext = createContext<{ mode: Mode; toggle: () => void }>({ mode: 'light', toggle: () => {} });

/** Follows the phone's setting until the person picks light or dark with the toggle. */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const phone = useColorScheme() === 'dark' ? 'dark' : 'light';
  const [choice, setChoice] = useState<Mode | null>(null);
  const mode = choice ?? phone;

  function apply(next: Mode) {
    setChoice(next);
    Appearance.setColorScheme?.(next); // so the keyboard and menus match too
  }

  useEffect(() => {
    void AsyncStorage.getItem(KEY).then((saved) => {
      if (saved === 'light' || saved === 'dark') apply(saved);
    });
  }, []);

  function toggle() {
    const next = mode === 'dark' ? 'light' : 'dark';
    apply(next);
    void AsyncStorage.setItem(KEY, next);
  }

  return <ThemeContext value={{ mode, toggle }}>{children}</ThemeContext>;
}

export const useTheme = () => use(ThemeContext);
export const useColors = (): Colors => (useTheme().mode === 'dark' ? dark : light);
