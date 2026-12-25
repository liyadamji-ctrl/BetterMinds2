import type { ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
  type TextProps,
} from 'react-native';

import { fonts, useColors } from '@/lib/theme';

/* ---------- Text ---------- */
type Kind = 'title' | 'heading' | 'body' | 'bold' | 'small';
const textStyles = StyleSheet.create({
  title: { fontFamily: fonts.serif, fontSize: 34, lineHeight: 40 },
  heading: { fontFamily: fonts.serif, fontSize: 23, lineHeight: 29 },
  body: { fontFamily: fonts.body, fontSize: 16, lineHeight: 23 },
  bold: { fontFamily: fonts.bold, fontSize: 16, lineHeight: 22 },
  small: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20 },
});

export function T({ kind = 'body', color, style, ...props }: TextProps & { kind?: Kind; color?: string }) {
  const c = useColors();
  const fallback = kind === 'title' || kind === 'heading' ? c.brand : kind === 'small' ? c.muted : c.ink;
  return (
    <Text
      accessibilityRole={kind === 'title' || kind === 'heading' ? 'header' : undefined}
      {...props}
      style={[textStyles[kind], { color: color ?? fallback }, style]}
    />
  );
}

/* ---------- Layout ---------- */
export function Screen({ children, onRefresh }: { children: ReactNode; onRefresh?: () => Promise<void> }) {
  const c = useColors();
  return (
    <ScrollView
      style={{ backgroundColor: c.page }}
      contentContainerStyle={styles.screen}
      contentInsetAdjustmentBehavior="automatic"
      automaticallyAdjustKeyboardInsets
      keyboardShouldPersistTaps="handled"
      refreshControl={onRefresh && <RefreshControl refreshing={false} onRefresh={() => void onRefresh()} />}>
      {children}
    </ScrollView>
  );
}

export function Card({ children, onPress, label }: { children: ReactNode; onPress?: () => void; label?: string }) {
  const c = useColors();
  const box = [styles.card, { backgroundColor: c.card, borderColor: c.line }];
  if (!onPress) return <View style={box}>{children}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [box, pressed && { opacity: 0.7 }]}>
      {children}
    </Pressable>
  );
}

/** A titled list. Shows nothing when there are no items. */
export function BulletCard({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <Card>
      <T kind="heading">{title}</T>
      {items.map((item, i) => (
        <View key={i} style={{ flexDirection: 'row', gap: 8 }}>
          <T accessible={false}>•</T>
          <T style={{ flex: 1 }}>{item}</T>
        </View>
      ))}
    </Card>
  );
}

/* ---------- Controls ---------- */
type ButtonProps = {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  busy?: boolean;
  disabled?: boolean;
};

export function Button({ title, onPress, variant = 'primary', busy = false, disabled = false }: ButtonProps) {
  const c = useColors();
  const look = {
    primary: { bg: c.brand, border: c.brand, text: c.onBrand },
    secondary: { bg: c.card, border: c.lineStrong, text: c.ink },
    danger: { bg: c.dangerSoft, border: c.dangerSoft, text: c.danger },
  }[variant];
  const off = disabled || busy;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: off, busy }}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: look.bg, borderColor: look.border, opacity: off ? 0.5 : pressed ? 0.8 : 1 },
      ]}>
      {busy && <ActivityIndicator color={look.text} />}
      <T kind="bold" color={look.text}>
        {title}
      </T>
    </Pressable>
  );
}

export function Field({ label, hint, style, ...props }: TextInputProps & { label: string; hint?: string }) {
  const c = useColors();
  return (
    <View style={styles.field}>
      <T kind="bold">{label}</T>
      {hint && <T kind="small">{hint}</T>}
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={c.muted}
        {...props}
        style={[
          styles.input,
          { backgroundColor: c.card, borderColor: c.lineStrong, color: c.ink },
          props.multiline && styles.multiline,
          style,
        ]}
      />
    </View>
  );
}

/** A row of pills where one is picked. */
export function Choice<V extends string>({
  options,
  value,
  onChange,
}: {
  options: readonly { value: V; label: string }[];
  value: V;
  onChange: (value: V) => void;
}) {
  const c = useColors();
  return (
    <View style={styles.row} accessibilityRole="radiogroup">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            onPress={() => onChange(o.value)}
            style={[styles.pill, { backgroundColor: on ? c.brand : c.card, borderColor: on ? c.brand : c.line }]}>
            <T kind="small" color={on ? c.onBrand : c.ink}>
              {o.label}
            </T>
          </Pressable>
        );
      })}
    </View>
  );
}

/* ---------- Status ---------- */
export type Tone = 'neutral' | 'brand' | 'success' | 'warning' | 'danger';

export function Badge({ children, tone = 'neutral' }: { children: string; tone?: Tone }) {
  const c = useColors();
  const [bg, text] = {
    neutral: [c.sunken, c.ink],
    brand: [c.soft, c.brand],
    success: [c.successSoft, c.success],
    warning: [c.warningSoft, c.warning],
    danger: [c.dangerSoft, c.danger],
  }[tone];
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={{ fontFamily: fonts.bold, fontSize: 13, color: text }}>{children}</Text>
    </View>
  );
}

export function ErrorText({ children }: { children: string | null }) {
  const c = useColors();
  if (!children) return null;
  return (
    <T kind="small" color={c.danger} accessibilityRole="alert">
      {children}
    </T>
  );
}

/** What to show in place of content that isn't there yet. */
export function Pending({ error, onRetry }: { error: string | null; onRetry: () => void }) {
  if (!error) return <ActivityIndicator style={{ marginTop: 40 }} accessibilityLabel="Loading" />;
  return (
    <Card>
      <ErrorText>{error}</ErrorText>
      <Button title="Try again" variant="secondary" onPress={onRetry} />
    </Card>
  );
}

const styles = StyleSheet.create({
  screen: { padding: 20, gap: 18, paddingBottom: 48 },
  card: { borderRadius: 22, borderWidth: StyleSheet.hairlineWidth, padding: 18, gap: 10 },
  button: {
    minHeight: 50,
    borderRadius: 25,
    borderWidth: 1,
    paddingHorizontal: 22,
    paddingVertical: 12,
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  field: { gap: 6 },
  input: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: fonts.body,
    fontSize: 16,
  },
  multiline: { minHeight: 110, textAlignVertical: 'top' },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  pill: { borderRadius: 22, borderWidth: 1, paddingHorizontal: 16, minHeight: 44, justifyContent: 'center' },
  badge: { alignSelf: 'flex-start', borderRadius: 13, paddingHorizontal: 11, paddingVertical: 4 },
});
