import { useColorScheme } from 'react-native';

/** Prepped's Calm Coast colors. Keep in step with src/app/globals.css on the website. */
const light = {
  page: '#f5efeb',
  card: '#fbf9f7',
  sunken: '#ebe4de',
  soft: '#e3ecf3',
  line: '#e2dad3',
  lineStrong: '#7d8794',
  ink: '#1c2733',
  muted: '#5a6572',
  brand: '#2f4156',
  onBrand: '#ffffff',
  success: '#2f6b4a',
  successSoft: '#e1eee6',
  warning: '#8a6420',
  warningSoft: '#f4ead3',
  danger: '#a4483b',
  dangerSoft: '#f6e0db',
};

const dark: typeof light = {
  page: '#161c23',
  card: '#1b222b',
  sunken: '#0f1318',
  soft: '#24303c',
  line: '#2f3a46',
  lineStrong: '#7a8796',
  ink: '#edf1f5',
  muted: '#a6b1bd',
  brand: '#a9c6db',
  onBrand: '#13202c',
  success: '#8fd0a8',
  successSoft: '#1a2e24',
  warning: '#e0b45e',
  warningSoft: '#33290f',
  danger: '#e58e80',
  dangerSoft: '#3a201b',
};

export type Colors = typeof light;

export function useColors(): Colors {
  return useColorScheme() === 'dark' ? dark : light;
}

export const fonts = {
  serif: 'Newsreader_500Medium',
  body: 'Inter_400Regular',
  bold: 'Inter_600SemiBold',
};
