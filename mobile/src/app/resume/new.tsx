import { resumeFormats } from '@formats';
import { router } from 'expo-router';

import { Card, Screen, T } from '@/components/ui';

export default function ChooseFormat() {
  return (
    <Screen>
      <T>Every format asks the same questions, so pick the look you like.</T>
      {resumeFormats.map((f) => (
        <Card key={f.id} label={f.name} onPress={() => router.push(`/resume/build/${f.id}`)}>
          <T kind="heading">{f.name}</T>
          <T kind="small">{f.description}</T>
        </Card>
      ))}
    </Screen>
  );
}
