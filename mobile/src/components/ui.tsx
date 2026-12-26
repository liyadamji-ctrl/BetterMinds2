import ChevronDown from 'lucide-react-native/icons/chevron-down';
import Check from 'lucide-react-native/icons/check';
import { Children, useState, type ReactNode } from 'react';
import {
  ActionSheetIOS,
  ActivityIndicator,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
  type TextProps,
  type ViewProps,
} from 'react-native';

import { fonts, shadows, useColors, type Colors } from '@/lib/theme';

/*
 * The website's building blocks, rebuilt for phones. Sizes, colors and corners
 * match components/ui and components/meadow on the website at phone width.
 */

/* ---------- Text ---------- */
const kinds = StyleSheet.create({
  hero: { fontFamily: fonts.serif, fontSize: 44, lineHeight: 48, letterSpacing: -0.88 },
  title: { fontFamily: fonts.serif, fontSize: 32, lineHeight: 38, letterSpacing: -0.32 },
  heading: { fontFamily: fonts.serif, fontSize: 28, lineHeight: 34 },
  subheading: { fontFamily: fonts.serif, fontSize: 24, lineHeight: 32 },
  xl: { fontFamily: fonts.semibold, fontSize: 20, lineHeight: 28 },
  lead: { fontFamily: fonts.regular, fontSize: 17, lineHeight: 26 },
  lg: { fontFamily: fonts.semibold, fontSize: 18, lineHeight: 24 },
  base: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 24 },
  md: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 22 },
  sm: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 20 },
  xs: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 16 },
});
const HEADERS = ['hero', 'title', 'heading', 'subheading'];

export type TextKind = keyof typeof kinds;
type TProps = TextProps & {
  kind?: TextKind;
  color?: keyof Colors;
  weight?: 'regular' | 'medium' | 'semibold' | 'bold';
  /** Marks it as a heading for VoiceOver. Serif kinds already are. */
  header?: boolean;
};

export function T({ kind = 'sm', color, weight, header, style, ...props }: TProps) {
  const c = useColors();
  const serif = HEADERS.includes(kind);
  return (
    <Text
      accessibilityRole={serif || header ? 'header' : undefined}
      {...props}
      style={[
        kinds[kind],
        styles.text,
        { color: c[color ?? (serif ? 'brand' : 'ink')] },
        weight && { fontFamily: fonts[weight] },
        style,
      ]}
    />
  );
}

/** Small capitals above a value or a question. */
export function Eyebrow({ children, color = 'muted' }: { children: string; color?: keyof Colors }) {
  return (
    <T kind="xs" weight="medium" color={color} style={{ textTransform: 'uppercase' }}>
      {children}
    </T>
  );
}

export function Link({ children, onPress, kind = 'sm', weight, color = 'brand' }: { children: ReactNode; onPress: () => void } & Pick<TProps, 'kind' | 'weight' | 'color'>) {
  return (
    <T kind={kind} weight={weight} color={color} accessibilityRole="link" onPress={onPress} suppressHighlighting>
      {children}
    </T>
  );
}

/* ---------- Layout ---------- */
export type StackProps = ViewProps & { gap?: number };
export const Col = ({ gap = 0, style, ...props }: StackProps) => <View {...props} style={[{ gap }, style]} />;
export const Row = ({ gap = 0, style, ...props }: StackProps) => (
  <View {...props} style={[{ flexDirection: 'row', alignItems: 'center', gap }, style]} />
);

export function Card({ padding = 24, gap = 0, style, ...props }: StackProps & { padding?: number }) {
  const c = useColors();
  return <View {...props} style={[styles.card, { backgroundColor: c.card, padding, gap }, style]} />;
}

export function PressCard({ label, onPress, children, padding = 20 }: { label: string; onPress: () => void; children: ReactNode; padding?: number }) {
  const c = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: c.card, padding, gap: 16, boxShadow: pressed ? shadows.float : shadows.card },
      ]}>
      {children}
    </Pressable>
  );
}

/** A tinted box with an outline, for tips and results that need to stand out. */
export function Panel({ bg, border, padding = 20, gap = 0, style, ...props }: StackProps & { bg: keyof Colors; border?: keyof Colors; padding?: number }) {
  const c = useColors();
  return (
    <View
      {...props}
      style={[{ borderRadius: 22, borderWidth: 1, borderColor: c[border ?? bg], backgroundColor: c[bg], padding, gap }, style]}
    />
  );
}

/** One card with a line between each row. */
export function ListCard({ children }: { children: ReactNode }) {
  const c = useColors();
  return (
    <Card padding={0}>
      {Children.map(children, (child, i) => (
        <View style={i > 0 && { borderTopWidth: 1, borderTopColor: c.line }}>{child}</View>
      ))}
    </Card>
  );
}

export function PageTitle({ title, description, size = 'md' }: { title: string; description?: string; size?: 'sm' | 'md' | 'base' }) {
  return (
    <Col gap={size === 'md' ? 8 : 4}>
      <T kind="title">{title}</T>
      {description && (
        <T kind={size} color="muted">
          {description}
        </T>
      )}
    </Col>
  );
}

export function Empty({ title, description, children }: { title: string; description?: string; children?: ReactNode }) {
  return (
    <Card padding={32} style={{ alignItems: 'center' }}>
      <T kind="subheading">{title}</T>
      {description && (
        <T kind="md" color="muted" style={{ marginTop: 8, textAlign: 'center' }}>
          {description}
        </T>
      )}
      {children && <View style={{ marginTop: 20 }}>{children}</View>}
    </Card>
  );
}

export function Monogram({ name }: { name: string }) {
  const c = useColors();
  return (
    <View
      accessible={false}
      style={{ width: 48, height: 48, borderRadius: 14, backgroundColor: c.soft, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontFamily: fonts.serif, fontSize: 20, color: c.brand }}>{(name.trim()[0] ?? '?').toUpperCase()}</Text>
    </View>
  );
}

export function Bullets({ items, kind = 'sm', color, gap = 4 }: { items: string[]; kind?: TextKind; color?: keyof Colors; gap?: number }) {
  return (
    <Col gap={gap}>
      {items.map((item, i) => (
        <View key={i} style={{ flexDirection: 'row' }}>
          <T kind={kind} color={color} accessible={false} style={{ minWidth: 20, paddingLeft: 4 }}>
            •
          </T>
          <T kind={kind} color={color} style={{ flex: 1 }}>
            {item}
          </T>
        </View>
      ))}
    </Col>
  );
}

/* ---------- Buttons ---------- */
type ButtonProps = {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  /** "md" is most buttons. "lg", "xl" and "sm" are the website's call-to-action sizes. */
  size?: 'sm' | 'md' | 'employer' | 'lg' | 'xl' | 'hero';
  disabled?: boolean;
  /** Fills the space left in a row. */
  grow?: boolean;
  icon?: ReactNode;
  /** Softly rounded instead of a pill. */
  square?: boolean;
};

const sizes = {
  sm: { minHeight: 36, paddingHorizontal: 16, fontSize: 13, font: fonts.semibold },
  md: { minHeight: 36, paddingHorizontal: 16, fontSize: 14, font: fonts.medium },
  employer: { minHeight: 40, paddingHorizontal: 16, fontSize: 14, font: fonts.semibold },
  lg: { minHeight: 44, paddingHorizontal: 24, fontSize: 14, font: fonts.semibold },
  xl: { minHeight: 52, paddingHorizontal: 32, fontSize: 15, font: fonts.semibold },
  hero: { minHeight: 56, paddingHorizontal: 32, fontSize: 17, font: fonts.semibold },
};

export function Button({ title, onPress, variant = 'primary', size = 'md', disabled = false, grow = false, icon, square = false }: ButtonProps) {
  const c = useColors();
  const look = {
    primary: { bg: c.brand, border: c.brand, text: c.onBrand },
    secondary: { bg: c.card, border: c.lineStrong, text: c.ink },
    ghost: { bg: 'transparent', border: 'transparent', text: size === 'md' ? c.muted : c.brand },
    danger: { bg: c.danger, border: c.danger, text: c.card },
  }[variant];
  if (size === 'hero' && variant === 'secondary') Object.assign(look, { border: c.line, text: c.brand });
  const { font, fontSize, ...box } = sizes[size];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      // The buttons are as slim as the website's, so accept taps just outside them.
      hitSlop={6}
      style={({ pressed }) => [
        styles.button,
        box,
        { backgroundColor: look.bg, borderColor: look.border, opacity: disabled ? 0.5 : pressed ? 0.8 : 1 },
        square && { borderRadius: 14 },
        grow && { flex: 1 },
      ]}>
      <Text style={{ fontFamily: font, fontSize, lineHeight: 20, color: look.text, textAlign: 'center' }}>{title}</Text>
      {icon}
    </Pressable>
  );
}

/** A small rounded choice, like the AI presets. */
type ChipProps = {
  label: string;
  onPress: () => void;
  selected?: boolean;
  disabled?: boolean;
  role?: 'button' | 'radio';
  size?: 'xs' | 'sm';
  /** A lighter outline, for suggestions. */
  quiet?: boolean;
  /** Read out by VoiceOver when the label doesn't say what a tap does. */
  hint?: string;
};

export function Chip({ label, onPress, selected = false, disabled = false, role = 'button', size = 'xs', quiet = false, hint }: ChipProps) {
  const c = useColors();
  return (
    <Pressable
      accessibilityRole={role}
      accessibilityState={role === 'radio' ? { checked: selected, disabled } : { selected, disabled }}
      accessibilityHint={hint}
      onPress={onPress}
      disabled={disabled}
      hitSlop={6}
      style={{
        borderRadius: 999,
        borderWidth: 1,
        borderColor: selected ? c.brand : quiet ? c.sky : c.lineStrong,
        backgroundColor: selected ? c.brand : c.card,
        paddingHorizontal: 12,
        paddingVertical: 5,
      }}>
      <T kind={size} weight={role === 'radio' ? 'medium' : 'regular'} color={selected ? 'onBrand' : 'ink'}>
        {label}
      </T>
    </Pressable>
  );
}

/* ---------- Form fields ---------- */
export function Field({ label, style, ...props }: TextInputProps & { label: string }) {
  const c = useColors();
  return (
    <Col gap={6}>
      <T weight="medium">{label}</T>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={c.placeholder}
        {...props}
        style={[
          styles.input,
          { borderColor: c.lineStrong, color: c.ink },
          props.multiline && { minHeight: 96, lineHeight: 20, textAlignVertical: 'top' },
          props.editable === false && { opacity: 0.6 },
          style,
        ]}
      />
    </Col>
  );
}

type Option = { value: string; label: string };

/** A drop-down. Opens the iPhone's own menu of choices, or a matching list on Android. */
export function SelectField({ label, value, options, onChange }: { label: string; value: string; options: readonly Option[]; onChange: (value: string) => void }) {
  const c = useColors();
  const [open, setOpen] = useState(false);
  const current = options.find((o) => o.value === value)?.label ?? '';

  function choose() {
    if (Platform.OS !== 'ios') return setOpen(true);
    ActionSheetIOS.showActionSheetWithOptions(
      { title: label, options: [...options.map((o) => o.label), 'Cancel'], cancelButtonIndex: options.length },
      (i) => {
        if (i < options.length) onChange(options[i].value);
      },
    );
  }

  return (
    <Col gap={6}>
      <T weight="medium">{label}</T>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityValue={{ text: current }}
        onPress={choose}
        style={[styles.input, { borderColor: c.lineStrong, backgroundColor: c.card, flexDirection: 'row', alignItems: 'center', gap: 8 }]}>
        <T numberOfLines={1} style={{ flex: 1 }}>
          {current}
        </T>
        <ChevronDown size={16} color={c.ink} />
      </Pressable>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <View style={{ flex: 1, justifyContent: 'center', padding: 24 }}>
          <Pressable
            accessible={false}
            onPress={() => setOpen(false)}
            style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(28, 39, 51, 0.4)' }}
          />
          <Card padding={0} style={{ maxHeight: '80%', overflow: 'hidden' }}>
            <ScrollView contentContainerStyle={{ paddingVertical: 12 }}>
              <T weight="semibold" color="muted" header style={{ paddingHorizontal: 20, paddingVertical: 8 }}>
                {label}
              </T>
              {options.map((option) => (
                <Pressable
                  key={option.value}
                  accessibilityRole="radio"
                  accessibilityLabel={option.label}
                  accessibilityState={{ checked: option.value === value }}
                  onPress={() => {
                    setOpen(false);
                    onChange(option.value);
                  }}
                  style={({ pressed }) => ({
                    minHeight: 48,
                    paddingHorizontal: 20,
                    paddingVertical: 12,
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 12,
                    backgroundColor: option.value === value ? c.soft : pressed ? c.sunken : 'transparent',
                  })}>
                  <T kind="base" style={{ flex: 1 }}>
                    {option.label}
                  </T>
                  {option.value === value && <Check size={18} color={c.brand} />}
                </Pressable>
              ))}
            </ScrollView>
          </Card>
        </View>
      </Modal>
    </Col>
  );
}

type CheckboxProps = { label: string; value: boolean; onChange: (value: boolean) => void; style?: ViewProps['style'] };

export function Checkbox({ label, value, onChange, style }: CheckboxProps) {
  const c = useColors();
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={label}
      accessibilityState={{ checked: value }}
      onPress={() => onChange(!value)}
      hitSlop={10}
      style={[{ flexDirection: 'row', alignItems: 'center', gap: 8 }, style]}>
      <View
        style={{
          width: 16,
          height: 16,
          borderRadius: 4,
          borderWidth: 1,
          borderColor: value ? '#0a7aff' : c.lineStrong,
          backgroundColor: value ? '#0a7aff' : c.card,
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        {value && <Check size={12} strokeWidth={3} color="#ffffff" />}
      </View>
      <T style={{ flexShrink: 1 }}>{label}</T>
    </Pressable>
  );
}

/* ---------- Status ---------- */
const tones = {
  neutral: ['sunken', 'ink'],
  quiet: ['sunken', 'muted'],
  line: ['line', 'ink'],
  brand: ['soft', 'brand'],
  success: ['successSoft', 'success'],
  warning: ['warningSoft', 'warning'],
  danger: ['dangerSoft', 'danger'],
  seafoam: ['seafoam', 'onSeafoam'],
} as const;
export type Tone = keyof typeof tones;

export function Badge({ children, tone = 'neutral', small = false, dot = false }: { children: string; tone?: Tone; small?: boolean; dot?: boolean }) {
  const c = useColors();
  const [bg, text] = tones[tone];
  return (
    <View
      style={{
        alignSelf: small ? 'center' : 'flex-start',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        justifyContent: 'center',
        height: small ? 20 : 26,
        paddingHorizontal: small ? 10 : 12,
        borderRadius: 13,
        backgroundColor: c[bg],
      }}>
      {dot && <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: c[text] }} />}
      <T kind="xs" weight="semibold" color={text}>
        {children}
      </T>
    </View>
  );
}

export function ErrorText({ children }: { children: string | null }) {
  if (!children) return null;
  return (
    <T color="danger" accessibilityRole="alert">
      {children}
    </T>
  );
}

/** What to show in place of content that isn't there yet. */
export function Pending({ error, onRetry }: { error: string | null; onRetry: () => void }) {
  if (!error) return <ActivityIndicator style={{ marginTop: 40 }} accessibilityLabel="Loading" />;
  return (
    <Card gap={16}>
      <ErrorText>{error}</ErrorText>
      <Button title="Try again" variant="secondary" onPress={onRetry} />
    </Card>
  );
}

const styles = StyleSheet.create({
  // Android adds space above and below text that the website doesn't have.
  text: { includeFontPadding: false },
  card: { borderRadius: 22, boxShadow: shadows.card },
  button: {
    flexShrink: 1,
    borderRadius: 999,
    borderWidth: 1,
    paddingVertical: 7,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 8,
    minHeight: 38,
    fontFamily: fonts.regular,
    fontSize: 14,
  },
});
