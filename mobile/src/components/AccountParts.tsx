import { type ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { useColors } from '@/lib/theme';
import { Col, T } from './ui';

export const MIN_AGE = 13;
export const AGE_LABEL = `I'm ${MIN_AGE} or older`;

type Choice<V extends string> = { value: V; label: string; icon?: ReactNode; description?: string };

/** "I am a…": two boxes side by side, one picked. */
export function RolePicker<V extends string>({
  choices,
  value,
  onChange,
}: {
  choices: readonly Choice<V>[];
  value: V;
  onChange: (value: V) => void;
}) {
  const c = useColors();
  return (
    <Col gap={8}>
      <T weight="medium">I am a…</T>
      <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', gap: 12 }}>
        {choices.map(({ value: v, label, icon, description }) => {
          const on = v === value;
          return (
            <Pressable
              key={v}
              accessibilityRole="radio"
              accessibilityLabel={label}
              accessibilityState={{ checked: on }}
              onPress={() => onChange(v)}
              style={{
                flex: 1,
                gap: 8,
                borderRadius: 22,
                borderWidth: 2,
                borderColor: on ? c.brand : c.line,
                backgroundColor: on ? c.soft : c.card,
                paddingHorizontal: 16,
                paddingVertical: description ? 16 : 12,
                alignItems: description ? 'flex-start' : 'center',
              }}>
              {icon}
              <T
                kind={description ? 'base' : 'sm'}
                weight={description ? 'semibold' : 'medium'}
                color={description ? 'ink' : on ? 'brand' : 'muted'}>
                {label}
              </T>
              {description && (
                <T kind="xs" color="muted">
                  {description}
                </T>
              )}
            </Pressable>
          );
        })}
      </View>
    </Col>
  );
}
