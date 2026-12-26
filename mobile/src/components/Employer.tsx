import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { fonts, shadows, useColors } from '@/lib/theme';
import { Col, T, type StackProps } from './ui';

/*
 * Building blocks for the employer pages, which look a little different from the
 * student ones. They match components/teamstead on the website at phone width.
 */

export function EmployerHeader({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  const c = useColors();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16 }}>
      <Col gap={4} style={{ flexShrink: 1 }}>
        <Text
          accessibilityRole="header"
          style={{ fontFamily: fonts.serifBold, fontSize: 28, lineHeight: 36, letterSpacing: -0.42, color: c.brand }}>
          {title}
        </Text>
        {description && <T color="muted">{description}</T>}
      </Col>
      {action}
    </View>
  );
}

export function EmployerCard({ padding = 20, gap = 0, style, ...props }: StackProps & { padding?: number }) {
  const c = useColors();
  return <View {...props} style={[styles.card, { borderColor: c.line, backgroundColor: c.card, padding, gap }, style]} />;
}

/** The bold serif used for numbers and small headings. */
export function Display({ children, size, lineHeight }: { children: string; size: number; lineHeight: number }) {
  const c = useColors();
  return <Text style={{ fontFamily: fonts.serifBold, fontSize: size, lineHeight, color: c.brand }}>{children}</Text>;
}

export function StatCard({ label, value, onPress }: { label: string; value: number; onPress?: () => void }) {
  const card = (
    <EmployerCard gap={8} style={{ paddingVertical: 16 }}>
      <T color="muted" weight="medium" style={{ fontSize: 13 }}>
        {label}
      </T>
      <Display size={32} lineHeight={36}>
        {String(value)}
      </Display>
    </EmployerCard>
  );
  if (!onPress) return card;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${label}: ${value}`} onPress={onPress}>
      {card}
    </Pressable>
  );
}

export function EmployerEmpty({ title, description, children }: { title: string; description: string; children?: ReactNode }) {
  const c = useColors();
  return (
    <View
      style={{
        borderRadius: 22,
        borderWidth: 1,
        borderStyle: 'dashed',
        borderColor: c.lineStrong,
        backgroundColor: c.card,
        padding: 40,
        alignItems: 'center',
      }}>
      <Display size={22} lineHeight={28}>
        {title}
      </Display>
      <T color="muted" style={{ marginTop: 4, textAlign: 'center' }}>
        {description}
      </T>
      {children && <View style={{ marginTop: 16 }}>{children}</View>}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 22, borderWidth: 1, boxShadow: shadows.card },
});
