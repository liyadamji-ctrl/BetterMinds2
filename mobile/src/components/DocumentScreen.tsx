import { File, Paths } from 'expo-file-system';
import * as Print from 'expo-print';
import { router, Stack } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ActionSheetIOS, Alert, Modal, Share, View } from 'react-native';

import { api, authHeader, messageOf, SITE_URL } from '@/lib/api';
import { useSession } from '@/lib/session';
import { htmlToText } from '@/lib/text';
import { useColors } from '@/lib/theme';
import { AiPermission } from './AiPermission';
import { DocumentEditor, documentPage, type DocumentEditorHandle } from './DocumentEditor';
import { Button, ErrorText, Pending, Screen } from './ui';

export type Doc = { title: string; html: string };

export type AiSheet = {
  /** The text the person tapped or selected. Empty when the tool works on the whole document. */
  picked: string;
  /** The document as it is on screen, unsaved edits included. */
  html: () => string;
  /** Swaps the picked text. */
  replacePicked: (text: string) => void;
  /** Shows a new version that is already saved. */
  showSaved: (html: string) => void;
  close: () => void;
};

type Props = {
  /** Where the document lives on the server. */
  path: string;
  load: () => Promise<Doc>;
  /** Shown when sharing, if the Word version differs from what's on screen. */
  wordNote?: string;
  deleteTitle: string;
  deleteMessage: string;
  aiLabel: string;
  /** True when the AI tool changes one piece of text, so the person must tap it first. */
  aiNeedsText: boolean;
  renderAi: (sheet: AiSheet) => ReactNode;
};

/** View, edit, share and delete one resume or cover letter. */
export function DocumentScreen(props: Props) {
  const { path, wordNote, deleteTitle, deleteMessage, aiLabel, aiNeedsText, renderAi } = props;
  const c = useColors();
  const { aiAllowed } = useSession();
  const [doc, setDoc] = useState<Doc | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<'save' | 'share' | null>(null);
  const [edited, setEdited] = useState(false);
  const [picked, setPicked] = useState<string | null>(null); // the AI sheet is open unless null
  const editor = useRef<DocumentEditorHandle>(null);
  // Kept out of state: re-rendering the page on each keystroke would move the cursor.
  const html = useRef('');

  async function load() {
    setError(null);
    try {
      const loaded = await props.load();
      html.current = loaded.html;
      setDoc(loaded);
    } catch (e) {
      setError(messageOf(e));
    }
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path]);

  async function saveChanges() {
    const saving = html.current;
    await api(path, { method: 'PATCH', body: { htmlContent: saving } });
    setEdited(html.current !== saving);
  }

  async function run(kind: 'save' | 'share', work: () => Promise<unknown>) {
    setBusy(kind);
    setError(null);
    try {
      await work();
    } catch (e) {
      setError(messageOf(e));
    } finally {
      setBusy(null);
    }
  }

  async function shareFile(kind: 'pdf' | 'docx') {
    const name = doc?.title.replace(/[^a-z0-9-_ ]/gi, '').trim() || 'document';
    const target = new File(Paths.cache, `${name}.${kind}`);
    if (kind === 'pdf') {
      const { uri } = await Print.printToFileAsync({ html: documentPage(html.current) });
      if (target.exists) target.delete();
      await new File(uri).move(target);
    } else {
      // The server makes the Word file from the saved copy.
      if (edited) await saveChanges();
      await File.downloadFileAsync(`${SITE_URL}${path}/export?type=docx`, target, {
        headers: await authHeader(),
        idempotent: true,
      });
    }
    await Sharing.shareAsync(target.uri);
  }

  function chooseShare() {
    ActionSheetIOS.showActionSheetWithOptions(
      { options: ['PDF', 'Word document', 'Plain text', 'Cancel'], cancelButtonIndex: 3, message: wordNote },
      (i) => {
        if (i === 0) void run('share', () => shareFile('pdf'));
        if (i === 1) void run('share', () => shareFile('docx'));
        if (i === 2) void run('share', () => Share.share({ message: htmlToText(html.current) }));
      },
    );
  }

  function remove() {
    Alert.alert(deleteTitle, deleteMessage, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () =>
          void api(path, { method: 'DELETE' })
            .then(() => router.back())
            .catch((e: unknown) => setError(messageOf(e))),
      },
    ]);
  }

  function openAi() {
    setError(null);
    if (aiNeedsText) editor.current?.pick();
    else setPicked('');
  }

  if (!doc) {
    return (
      <Screen>
        <Pending error={error} onRetry={() => void load()} />
      </Screen>
    );
  }
  const close = () => setPicked(null);
  return (
    <View style={{ flex: 1, backgroundColor: c.page }}>
      <Stack.Screen options={{ title: doc.title }} />
      <DocumentEditor
        ref={editor}
        html={doc.html}
        onEdit={(next) => {
          html.current = next;
          setEdited(true);
        }}
        onPick={(text) => {
          if (text) setPicked(text);
          else setError('Tap a line first, or select the text you want to change.');
        }}
      />
      <View style={{ padding: 16, paddingBottom: 32, gap: 10 }}>
        <ErrorText>{error}</ErrorText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          <Button
            title={edited ? 'Save' : 'Saved'}
            onPress={() => void run('save', saveChanges)}
            busy={busy === 'save'}
            disabled={!edited}
          />
          <Button title={aiLabel} variant="secondary" onPress={openAi} />
          <Button title="Share" variant="secondary" onPress={chooseShare} busy={busy === 'share'} />
          <Button title="Delete" variant="danger" onPress={remove} />
        </View>
      </View>
      <Modal visible={picked !== null} animationType="slide" presentationStyle="pageSheet" onRequestClose={close}>
        <Screen>
          {!aiAllowed ? (
            <AiPermission />
          ) : (
            picked !== null &&
            renderAi({
              picked,
              html: () => html.current,
              replacePicked: (text) => editor.current?.replace(text),
              showSaved: (next) => {
                html.current = next;
                setDoc({ ...doc, html: next });
                setEdited(false);
              },
              close,
            })
          )}
          <Button title="Cancel" variant="secondary" onPress={close} />
        </Screen>
      </Modal>
    </View>
  );
}
