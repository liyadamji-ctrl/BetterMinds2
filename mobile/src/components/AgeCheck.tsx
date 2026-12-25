import { Switch, View } from 'react-native';

import { T } from './ui';

export const MIN_AGE = 13;

export function AgeCheck({ value, onChange }: { value: boolean; onChange: (value: boolean) => void }) {
  const label = `I'm ${MIN_AGE} or older`;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
      <View style={{ flex: 1 }}>
        <T kind="bold">{label}</T>
        <T kind="small">You have to be at least {MIN_AGE} to use Prepped.</T>
      </View>
      <Switch value={value} onValueChange={onChange} accessibilityLabel={label} />
    </View>
  );
}
