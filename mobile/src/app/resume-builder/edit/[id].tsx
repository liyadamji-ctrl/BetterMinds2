import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { TextInput, View } from 'react-native';

import { useAskAi } from '@/components/AiPermission';
import { documentPage } from '@/components/DocumentEditor';
import { DocumentScreen, type OpenDocument } from '@/components/DocumentScreen';
import { Button, Chip, Col, ErrorText, Eyebrow, Panel, Row, T } from '@/components/ui';
import { api } from '@/lib/api';
import { sharePdf } from '@/lib/exportFiles';
import { fonts, useColors } from '@/lib/theme';
import type { Resume } from '@/lib/types';
import { useTask } from '@/lib/useTask';

export default function EditResume() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const path = `/api/resumes/${id}`;
  return (
    <DocumentScreen
      path={path}
      load={async () => {
        const { resume } = await api<{ resume: Resume }>(path);
        return { title: resume.title, html: resume.htmlContent };
      }}
      hint="Tap directly into the resume below to edit it."
      wordLabel="Download Word"
      actions={(doc) => (
        <Button
          title="Download PDF"
          variant="secondary"
          onPress={() => void doc.run('pdf', () => sharePdf(doc.title, documentPage(doc.html())))}
          disabled={doc.busy === 'pdf'}
        />
      )}
      panel={(doc) => <EditWithAi doc={doc} />}
    />
  );
}

const PRESETS = ['Make it shorter', 'Make it stronger', 'Use action verbs', 'Fix grammar'];

function EditWithAi({ doc }: { doc: OpenDocument }) {
  const c = useColors();
  const askAi = useAskAi();
  const [instruction, setInstruction] = useState('');
  const [suggestion, setSuggestion] = useState<{ before: string; after: string } | null>(null);
  const { busy, error, setError, run } = useTask<'rewrite'>();

  async function rewrite() {
    setSuggestion(null);
    const before = await doc.editor.current?.pick();
    if (!before) return setError('Tap a line in the resume, or select some text, first.');
    if (!(await askAi())) return;
    await run('rewrite', async () => {
      const { text } = await api<{ text: string }>('/api/cv-to-resume/rewrite', {
        method: 'POST',
        body: { text: before, instruction: instruction.trim() },
      });
      setSuggestion({ before, after: text });
    });
  }

  const box = { borderRadius: 14, borderWidth: 1, backgroundColor: c.card, padding: 12, gap: 4 };
  return (
    <Panel bg="soft" border="sky" padding={16} gap={12}>
      <View>
        <T weight="semibold" header>
          Edit with AI
        </T>
        <T kind="xs" color="muted">
          Select text in the resume (or tap one line), say what to change, and review the result before it is applied.
        </T>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {PRESETS.map((preset) => (
          <Chip key={preset} quiet label={preset} onPress={() => setInstruction(preset)} />
        ))}
      </View>
      <Row gap={8}>
        <TextInput
          accessibilityLabel="What to change"
          placeholder="e.g. rewrite for a marketing internship"
          placeholderTextColor={c.placeholder}
          value={instruction}
          onChangeText={setInstruction}
          maxLength={300}
          style={{
            flex: 1,
            borderWidth: 1,
            borderColor: c.lineStrong,
            borderRadius: 14,
            paddingHorizontal: 12,
            minHeight: 38,
            fontFamily: fonts.regular,
            fontSize: 14,
            color: c.ink,
          }}
        />
        <Button
          title={busy ? 'Thinking…' : 'Rewrite'}
          onPress={() => void rewrite()}
          disabled={busy !== null || instruction.trim().length < 3}
        />
      </Row>
      <ErrorText>{error}</ErrorText>
      {suggestion && (
        <Col gap={12}>
          <View style={[box, { borderColor: c.line }]}>
            <Eyebrow>Before</Eyebrow>
            <T>{suggestion.before}</T>
          </View>
          <View style={[box, { borderColor: c.successSoft }]}>
            <Eyebrow color="success">After</Eyebrow>
            <T>{suggestion.after}</T>
          </View>
          <Row gap={8}>
            <Button
              title="Use This"
              onPress={() => {
                doc.editor.current?.replace(suggestion.after);
                setSuggestion(null);
                setInstruction('');
              }}
            />
            <Button title="Discard" variant="ghost" onPress={() => setSuggestion(null)} />
          </Row>
        </Col>
      )}
    </Panel>
  );
}
