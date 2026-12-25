import { EMAIL_TEMPLATES } from '@features/cover-letters/lib/emailTemplates';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Clipboard from 'expo-clipboard';
import ChevronDown from 'lucide-react-native/icons/chevron-down';
import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';

import { Page } from '@/components/Shell';
import { Button, Card, Col, Field, PageTitle, Row, T } from '@/components/ui';
import { useColors } from '@/lib/theme';

type Draft = { subject: string; body: string };

export default function EmailTemplates() {
  return (
    <Page>
      <PageTitle
        title="Email Templates"
        description="Open a template to edit it right here, then copy it and fill in the bracketed details. Use them alongside your cover letters."
        size="base"
      />
      <Col gap={16}>
        {EMAIL_TEMPLATES.map(({ title, subject, body }, i) => (
          <Template key={title} storageKey={`prepped-email-template:template-${i}`} title={title} original={{ subject, body }} />
        ))}
      </Col>
    </Page>
  );
}

/** One email that can be edited in place. Edits are kept on this phone. */
function Template({ storageKey, title, original }: { storageKey: string; title: string; original: Draft }) {
  const c = useColors();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(original);
  const [copied, setCopied] = useState(false);
  const edited = draft.subject !== original.subject || draft.body !== original.body;

  useEffect(() => {
    void AsyncStorage.getItem(storageKey).then((saved) => {
      if (saved) setDraft(JSON.parse(saved) as Draft);
    });
  }, [storageKey]);

  function save(next: Draft) {
    setDraft(next);
    void AsyncStorage.setItem(storageKey, JSON.stringify(next));
  }

  function reset() {
    setDraft(original);
    void AsyncStorage.removeItem(storageKey);
  }

  async function copy() {
    await Clipboard.setStringAsync(`Subject: ${draft.subject}\n\n${draft.body}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <Card gap={16}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 16 }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={title}
          accessibilityState={{ expanded: open }}
          onPress={() => setOpen(!open)}
          style={{ flex: 1, flexDirection: 'row', gap: 12 }}>
          <View style={{ marginTop: 4, height: 18, transform: [{ rotate: open ? '180deg' : '0deg' }] }}>
            <ChevronDown size={18} strokeWidth={1.6} color={c.muted} />
          </View>
          <Col gap={4} style={{ flex: 1 }}>
            <T kind="base" weight="semibold">
              {title}
              {edited && (
                <T kind="xs" weight="medium" color="muted">
                  {'  Edited'}
                </T>
              )}
            </T>
            <T kind="xs" color="muted" style={{ textTransform: 'uppercase', letterSpacing: 0.3 }}>
              Subject: {draft.subject}
            </T>
          </Col>
        </Pressable>
        <Button title={copied ? 'Copied!' : 'Copy'} variant="secondary" onPress={() => void copy()} />
      </View>
      {open ? (
        <Col gap={16}>
          <Field label="Subject" value={draft.subject} onChangeText={(subject) => save({ ...draft, subject })} />
          <Field label="Email" value={draft.body} onChangeText={(body) => save({ ...draft, body })} multiline />
          <Row gap={12} style={{ flexWrap: 'wrap' }}>
            <T kind="xs" color="muted">
              Fill in the [bracketed] details. Your edits are saved on this phone.
            </T>
            {edited && <Button title="Reset to Original" variant="ghost" onPress={reset} />}
          </Row>
        </Col>
      ) : (
        <T numberOfLines={4}>{draft.body}</T>
      )}
    </Card>
  );
}
