import { resumeFormats } from '@formats';
import { router } from 'expo-router';

import { Card, Screen, T } from '@/components/ui';

export default function ChooseFormat() {
  return (
    <Screen>
      <Card label="Start from my CV" onPress={() => router.push('/resume/from-cv')}>
        <T kind="heading">Start from my CV</T>
        <T kind="small">Upload a CV you already have and we&apos;ll shorten it into a resume.</T>
      </Card>
      <T>Or answer a few questions. Every format asks the same ones, so pick the look you like.</T>
      {resumeFormats.map((f) => (
        <Card key={f.id} label={f.name} onPress={() => router.push(`/resume/build/${f.id}`)}>
          <T kind="heading">{f.name}</T>
          <T kind="small">{f.description}</T>
        </Card>
      ))}
    </Screen>
  );
}
