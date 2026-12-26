import * as DocumentPicker from 'expo-document-picker';
import { File } from 'expo-file-system';

import { api } from './api';

const FILE_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
];

export type PickedDocument = { name: string; text: string };

/** Lets the person choose a file and returns its text, or null if they cancel. */
export async function pickDocument(onReading: () => void): Promise<PickedDocument | null> {
  const choice = await DocumentPicker.getDocumentAsync({ type: FILE_TYPES });
  if (choice.canceled) return null;
  onReading();
  const { uri, name } = choice.assets[0];
  const form = new FormData();
  form.append('file', new File(uri), name);
  const { text } = await api<{ text: string }>('/api/extract-text', { method: 'POST', form });
  return { name, text };
}
