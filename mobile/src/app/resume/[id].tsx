import { File, Paths } from 'expo-file-system';
import * as Print from 'expo-print';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { useEffect, useRef, useState } from 'react';
import { ActionSheetIOS, Alert, View } from 'react-native';

import { ResumeDocument, resumePage } from '@/components/ResumeDocument';
import { Button, ErrorText, Pending, Screen } from '@/components/ui';
import { api, authHeader, messageOf, SITE_URL } from '@/lib/api';
import type { Resume } from '@/lib/types';
import { useColors } from '@/lib/theme';

export default function ResumeScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const c = useColors();
  const [resume, setResume] = useState<Resume | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<'save' | 'share' | null>(null);
  const [edited, setEdited] = useState(false);
  // Kept out of state: re-rendering the page on each keystroke would move the cursor.
  const html = useRef('');

  async function load() {
    setError(null);
    try {
      const { resume: loaded } = await api<{ resume: Resume }>(`/api/resumes/${id}`);
      html.current = loaded.htmlContent;
      setResume(loaded);
    } catch (e) {
      setError(messageOf(e));
    }
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function save() {
    setBusy('save');
    setError(null);
    const saving = html.current;
    try {
      await api(`/api/resumes/${id}`, { method: 'PATCH', body: { htmlContent: saving } });
      setEdited(html.current !== saving);
    } catch (e) {
      setError(messageOf(e));
    } finally {
      setBusy(null);
    }
  }

  async function share(kind: 'pdf' | 'docx') {
    setBusy('share');
    setError(null);
    try {
      const name = resume?.title.replace(/[^a-z0-9-_ ]/gi, '').trim() || 'resume';
      const target = new File(Paths.cache, `${name}.${kind}`);
      if (kind === 'pdf') {
        const { uri } = await Print.printToFileAsync({ html: resumePage(html.current) });
        if (target.exists) target.delete();
        await new File(uri).move(target);
      } else {
        await File.downloadFileAsync(`${SITE_URL}/api/resumes/${id}/export?type=docx`, target, {
          headers: await authHeader(),
          idempotent: true,
        });
      }
      await Sharing.shareAsync(target.uri);
    } catch (e) {
      setError(messageOf(e));
    } finally {
      setBusy(null);
    }
  }

  function chooseShare() {
    ActionSheetIOS.showActionSheetWithOptions(
      {
        options: ['PDF', 'Word document', 'Cancel'],
        cancelButtonIndex: 2,
        message: "The Word version uses your original answers, so it won't include edits you made on this page.",
      },
      (i) => {
        if (i === 0) void share('pdf');
        if (i === 1) void share('docx');
      },
    );
  }

  function remove() {
    Alert.alert('Delete this resume?', "Applications you sent with it are deleted too. This can't be undone.", [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () =>
          void api(`/api/resumes/${id}`, { method: 'DELETE' })
            .then(() => router.back())
            .catch((e: unknown) => setError(messageOf(e))),
      },
    ]);
  }

  if (!resume) {
    return (
      <Screen>
        <Pending error={error} onRetry={() => void load()} />
      </Screen>
    );
  }
  return (
    <View style={{ flex: 1, backgroundColor: c.page }}>
      <Stack.Screen options={{ title: resume.title }} />
      <ResumeDocument
        html={resume.htmlContent}
        onEdit={(next) => {
          html.current = next;
          setEdited(true);
        }}
      />
      <View style={{ padding: 16, paddingBottom: 32, gap: 10 }}>
        <ErrorText>{error}</ErrorText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          <Button title={edited ? 'Save' : 'Saved'} onPress={() => void save()} busy={busy === 'save'} disabled={!edited} />
          <Button title="Share" variant="secondary" onPress={chooseShare} busy={busy === 'share'} />
          <Button title="Delete" variant="danger" onPress={remove} />
        </View>
      </View>
    </View>
  );
}
