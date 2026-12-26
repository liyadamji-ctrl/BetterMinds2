import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { View } from 'react-native';

import { api } from '@/lib/api';
import { shareWord } from '@/lib/exportFiles';
import { useTask } from '@/lib/useTask';
import { DocumentEditor, type DocumentEditorHandle } from './DocumentEditor';
import { Page } from './Shell';
import { Button, Col, ErrorText, Pending, T } from './ui';

export type Doc = { title: string; html: string };

export type OpenDocument = {
  title: string;
  /** The document as it is on screen, unsaved edits included. */
  html: () => string;
  editor: RefObject<DocumentEditorHandle | null>;
  /** Replaces what's on screen with a version that is already saved. */
  showSaved: (html: string) => void;
  /** Runs work for one of the buttons, showing its error under them. */
  run: (kind: string, work: () => Promise<unknown>) => Promise<void>;
  busy: string | null;
};

type Props = {
  /** Where the document lives on the server. */
  path: string;
  load: () => Promise<Doc>;
  hint: string;
  wordLabel: string;
  /** Buttons between Save and the Word download. */
  actions: (doc: OpenDocument) => ReactNode;
  /** Buttons after the Word download. */
  moreActions?: ReactNode;
  /** Shown between the buttons and the document. */
  panel: (doc: OpenDocument) => ReactNode;
};

/** The editor page shared by resumes and cover letters. */
export function DocumentScreen({ path, load, hint, wordLabel, actions, moreActions, panel }: Props) {
  const [doc, setDoc] = useState<Doc | null>(null);
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const { busy, error, run } = useTask<string>();
  const editor = useRef<DocumentEditorHandle>(null);
  // Kept out of state: re-rendering the page on each keystroke would move the cursor.
  const html = useRef('');
  const edited = useRef(false);

  const open = () =>
    run('load', async () => {
      const loaded = await load();
      html.current = loaded.html;
      setDoc(loaded);
    });

  useEffect(() => {
    void open();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path]);

  async function save() {
    const saving = html.current;
    await api(path, { method: 'PATCH', body: { htmlContent: saving } });
    edited.current = html.current !== saving;
    setSavedAt(new Date());
  }

  if (!doc) {
    return (
      <Page>
        <Pending error={error} onRetry={() => void open()} />
      </Page>
    );
  }

  const current: OpenDocument = {
    title: doc.title,
    html: () => html.current,
    editor,
    showSaved: (next) => {
      html.current = next;
      edited.current = false;
      setDoc({ ...doc, html: next });
      setSavedAt(new Date());
    },
    run,
    busy,
  };

  return (
    <Page gap={16}>
      <Col gap={12}>
        <View>
          <T kind="xl" weight="bold" header>
            {doc.title}
          </T>
          <T kind="xs" color="muted">
            {hint}
            {savedAt && (
              <T kind="xs" color="success">
                {` Saved ${savedAt.toLocaleTimeString()}`}
              </T>
            )}
          </T>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          <Button
            title={busy === 'save' ? 'Saving…' : 'Save'}
            variant="secondary"
            onPress={() => void run('save', save)}
            disabled={busy === 'save'}
          />
          {actions(current)}
          <Button
            title={busy === 'word' ? 'Preparing…' : wordLabel}
            variant="secondary"
            onPress={() =>
              void run('word', async () => {
                if (edited.current) await save(); // the server makes it from the saved copy
                await shareWord(doc.title, path);
              })
            }
            disabled={busy === 'word'}
          />
          {moreActions}
        </View>
      </Col>
      <ErrorText>{error}</ErrorText>
      {panel(current)}
      <DocumentEditor
        ref={editor}
        html={doc.html}
        onEdit={(next) => {
          html.current = next;
          edited.current = true;
        }}
      />
    </Page>
  );
}
