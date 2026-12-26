import { resumeFormats } from '@features/resume-builder/formats';
import { sampleAnswers } from '@features/resume-builder/formats/sample';
import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { DocumentPreview } from '@/components/DocumentEditor';
import { Page } from '@/components/Shell';
import { Col, PageTitle, Panel, PressCard, T } from '@/components/ui';
import { shadows, useColors } from '@/lib/theme';

export default function ChooseFormat() {
  const c = useColors();
  return (
    <Page>
      <PageTitle
        title="Choose a Format"
        description="Every format asks the same questions — pick the look you want."
        size="base"
      />
      <Pressable accessibilityRole="button" onPress={() => router.push('/resume-builder/from-cv')}>
        <Panel bg="soft" border="sky" gap={4}>
          <T kind="base" weight="semibold">
            Already have a CV? Turn it into a resume
          </T>
          <T color="muted">Upload it and we’ll pick out what to keep, what to cut, and fill a template for you.</T>
        </Panel>
      </Pressable>
      <Col gap={16}>
        {resumeFormats.map((format) => (
          <PressCard key={format.id} label={format.name} padding={24} onPress={() => router.push(`/resume-builder/${format.id}`)}>
            <View
              style={{
                alignSelf: 'center',
                width: 272,
                maxWidth: '100%',
                height: 300,
                overflow: 'hidden',
                borderRadius: 14,
                borderWidth: 1,
                borderColor: c.line,
                backgroundColor: '#ffffff',
                boxShadow: shadows.card,
              }}>
              <DocumentPreview html={format.render(sampleAnswers)} pageWidth={816} scale={1 / 3} padding={40} />
            </View>
            <Col gap={4}>
              <T kind="base" weight="semibold">
                {format.name}
              </T>
              <T color="muted">{format.description}</T>
            </Col>
          </PressCard>
        ))}
      </Col>
    </Page>
  );
}
