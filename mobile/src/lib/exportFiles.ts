import { File, Paths } from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

import { authHeader, SITE_URL } from './api';

function newFile(title: string, extension: string): File {
  const name = title.replace(/[^a-z0-9-_ ]/gi, '').trim() || 'document';
  return new File(Paths.cache, `${name}.${extension}`);
}

/** Makes a PDF on the phone and opens the share sheet, where it can be saved or sent. */
export async function sharePdf(title: string, page: string) {
  const target = newFile(title, 'pdf');
  const { uri } = await Print.printToFileAsync({ html: page });
  if (target.exists) target.delete();
  await new File(uri).move(target);
  await Sharing.shareAsync(target.uri);
}

/** Downloads the server's Word version of a saved document and opens the share sheet. */
export async function shareWord(title: string, path: string) {
  const target = newFile(title, 'docx');
  await File.downloadFileAsync(`${SITE_URL}${path}/export?type=docx`, target, {
    headers: await authHeader(),
    idempotent: true,
  });
  await Sharing.shareAsync(target.uri);
}
