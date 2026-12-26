import { router, usePathname, type Href } from 'expo-router';
import Briefcase from 'lucide-react-native/icons/briefcase';
import LayoutGrid from 'lucide-react-native/icons/layout-grid';
import LogOut from 'lucide-react-native/icons/log-out';
import Menu from 'lucide-react-native/icons/menu';
import MessageSquare from 'lucide-react-native/icons/message-square';
import Moon from 'lucide-react-native/icons/moon';
import Sun from 'lucide-react-native/icons/sun';
import User from 'lucide-react-native/icons/user';
import X from 'lucide-react-native/icons/x';
import { createContext, use, useId, useRef, useState, type ReactNode, type Ref } from 'react';
import { Keyboard, KeyboardAvoidingView, Modal, Platform, Pressable, RefreshControl, ScrollView, Text, useWindowDimensions, View, type ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';

import { openLink, useFeedbackUrl } from '@/lib/links';
import { useSession } from '@/lib/session';
import { fonts, shadows, useColors, useTheme } from '@/lib/theme';
import { Col, Row, T } from './ui';

const HEADER_HEIGHT = 64;

/* ---------- Header pieces ---------- */
export function Wordmark({ size = 24, onPress }: { size?: number; onPress?: () => void }) {
  const c = useColors();
  const gradient = useId();
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel="Prepped"
      onPress={onPress}
      disabled={!onPress}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <Svg viewBox="14.5 11.5 71 81" width={size * 0.61} height={size * 0.7}>
        <Defs>
          <LinearGradient id={gradient} gradientUnits="userSpaceOnUse" x1="21" y1="96" x2="75" y2="8">
            <Stop offset="0" stopColor={c.brand} />
            <Stop offset="0.5" stopColor={c.markMid} />
            <Stop offset="1" stopColor={c.brand} />
          </LinearGradient>
        </Defs>
        <Path
          d="M20 62 L33 87 L48 17 H60 A20 20 0 0 1 60 57 H41"
          fill="none"
          stroke={`url(#${gradient})`}
          strokeWidth="11"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
      <Text style={{ fontFamily: fonts.serifBold, fontSize: size, letterSpacing: -size / 100, color: c.brand }}>Prepped</Text>
    </Pressable>
  );
}

function IconButton({ label, onPress, children, boxed = false }: { label: string; onPress: () => void; children: ReactNode; boxed?: boolean }) {
  const c = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={2}
      style={({ pressed }) => ({
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: pressed ? c.sunken : boxed ? c.card : 'transparent',
        ...(boxed && { borderRadius: 14, borderWidth: 1, borderColor: c.line }),
      })}>
      {children}
    </Pressable>
  );
}

export function ThemeToggle({ boxed = false }: { boxed?: boolean }) {
  const c = useColors();
  const { mode, toggle } = useTheme();
  const Icon = mode === 'dark' ? Sun : Moon;
  return (
    <IconButton label={mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} onPress={toggle} boxed={boxed}>
      <Icon size={18} color={boxed ? c.ink : c.muted} />
    </IconButton>
  );
}

function Header({ children, line, onLogo }: { children: ReactNode; line: boolean; onLogo?: () => void }) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ paddingTop: insets.top, backgroundColor: c.page, borderBottomWidth: line ? 1 : 0, borderBottomColor: c.line }}>
      <Row style={{ height: HEADER_HEIGHT, paddingHorizontal: 16, justifyContent: 'space-between' }}>
        <Wordmark onPress={onLogo} />
        <Row gap={4}>{children}</Row>
      </Row>
    </View>
  );
}

/** The website's employer pages put the menu on the left and leave the logo inside it. */
function EmployerHeader({ onMenu }: { onMenu: () => void }) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ paddingTop: insets.top, backgroundColor: c.page, borderBottomWidth: 1, borderBottomColor: c.line }}>
      <Row style={{ height: 56, paddingHorizontal: 16, justifyContent: 'space-between' }}>
        <IconButton label="Open menu" onPress={onMenu} boxed>
          <Menu size={20} color={c.ink} />
        </IconButton>
        <ThemeToggle boxed />
      </Row>
    </View>
  );
}

/* ---------- Side menu ---------- */
function useHome() {
  const session = useSession();
  const isEmployer = session.status === 'signedIn' && session.me.role === 'COMPANY';
  return { isEmployer, home: isEmployer ? ('/company' as const) : ('/dashboard' as const) };
}

type NavLink = { href: Href & string; label: string };
const NAV: { label?: string; items: NavLink[] }[] = [
  { items: [{ href: '/dashboard', label: 'Dashboard' }] },
  {
    label: 'Find Work',
    items: [
      { href: '/jobs', label: 'Jobs' },
      { href: '/internships', label: 'Internships' },
      { href: '/programs', label: 'Programs' },
      { href: '/jobs/applications', label: 'My Applications' },
    ],
  },
  {
    label: 'Build',
    items: [
      { href: '/resume-builder', label: 'New Resume' },
      { href: '/resume-analyzer', label: 'Analyze Resume' },
      { href: '/cover-letters', label: 'Cover Letters' },
    ],
  },
  { items: [{ href: '/interview', label: 'Interview' }] },
];

const EMPLOYER_NAV = [
  { href: '/company', label: 'Overview', Icon: LayoutGrid },
  { href: '/company/jobs', label: 'Job Postings', Icon: Briefcase },
] as const;

/** The longest matching address wins, so My Applications does not also light up Jobs. */
function activeHref(pathname: string): string | undefined {
  return [...NAV.flatMap((g) => g.items), ...EMPLOYER_NAV]
    .map((i) => i.href as string)
    .filter((href) => pathname === href || pathname.startsWith(`${href}/`))
    .sort((a, b) => b.length - a.length)[0];
}

function MenuItem({ label, onPress, active = false, icon }: { label: string; onPress: () => void; active?: boolean; icon?: ReactNode }) {
  const c = useColors();
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityState={{ selected: active }}
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => ({
        height: 44,
        borderRadius: 14,
        paddingHorizontal: 12,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: active ? c.soft : pressed ? c.sunken : 'transparent',
      })}>
      {icon}
      <T kind="md" weight="medium" color={active ? 'brand' : icon ? 'muted' : 'ink'}>
        {label}
      </T>
    </Pressable>
  );
}

function SideMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { signOut } = useSession();
  const { isEmployer } = useHome();
  const feedbackUrl = useFeedbackUrl();
  const active = activeHref(usePathname());

  const go = (href: Href) => {
    onClose();
    router.navigate(href);
  };

  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable
        accessible={false}
        onPress={onClose}
        style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(28, 39, 51, 0.4)' }}
      />
      <ScrollView
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          ...(isEmployer ? { left: 0 } : { right: 0 }),
          width: isEmployer ? Math.min(288, width * 0.85) : Math.min(320, width * 0.88),
          backgroundColor: isEmployer ? c.card : c.page,
          boxShadow: shadows.float,
        }}
        contentContainerStyle={{
          flexGrow: 1,
          gap: 24,
          padding: 24,
          paddingTop: Math.max(24, insets.top),
          paddingBottom: Math.max(24, insets.bottom),
        }}>
        <Row style={{ justifyContent: 'space-between' }}>
          {isEmployer ? (
            <Wordmark size={22} onPress={() => go('/company')} />
          ) : (
            <Text style={{ fontFamily: fonts.serif, fontSize: 22, color: c.brand }}>Menu</Text>
          )}
          <IconButton label="Close menu" onPress={onClose}>
            <X size={22} color={c.ink} />
          </IconButton>
        </Row>
        {isEmployer ? (
          <Col gap={4}>
            {EMPLOYER_NAV.map(({ href, label, Icon }) => (
              <MenuItem
                key={href}
                label={label}
                active={href === active}
                icon={<Icon size={18} strokeWidth={1.75} color={href === active ? c.brand : c.muted} />}
                onPress={() => go(href)}
              />
            ))}
          </Col>
        ) : (
          <Col gap={20}>
            {NAV.map((group) => (
              <Col key={group.items[0].href} gap={4}>
                {group.label && (
                  <T kind="xs" weight="semibold" color="muted" style={{ paddingHorizontal: 12 }}>
                    {group.label}
                  </T>
                )}
                {group.items.map((item) => (
                  <MenuItem key={item.href} label={item.label} active={item.href === active} onPress={() => go(item.href)} />
                ))}
              </Col>
            ))}
          </Col>
        )}
        <View style={isEmployer && { marginTop: 'auto' }}>
          {feedbackUrl && (
            <MenuItem
              label="Give Feedback"
              icon={<MessageSquare size={18} color={c.muted} />}
              onPress={() => {
                onClose();
                openLink(feedbackUrl);
              }}
            />
          )}
          <MenuItem label="Account" icon={<User size={18} color={c.muted} />} onPress={() => go('/account')} />
          <MenuItem label="Log out" icon={<LogOut size={18} color={c.muted} />} onPress={() => void signOut()} />
        </View>
      </ScrollView>
    </Modal>
  );
}

/* ---------- Pages ---------- */
/** iPhones make room for the keyboard inside each scroll view. Android needs the page to shrink. */
function KeyboardRoom({ children }: { children: ReactNode }) {
  const c = useColors();
  return (
    <KeyboardAvoidingView
      behavior="padding"
      enabled={Platform.OS === 'android'}
      style={{ flex: 1, backgroundColor: c.page }}>
      {children}
    </KeyboardAvoidingView>
  );
}

/** Scrolls so that a point on the screen isn't hidden by the header or keyboard. */
const RevealContext = createContext<(screenY: number) => void>(() => {});
export const useReveal = () => use(RevealContext);

/** A page for someone who is signed in: the website's header and menu, then content. */
export function Page({ children, gap = 24, onRefresh }: { children: ReactNode; gap?: number; onRefresh?: () => Promise<void> }) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const [menuOpen, setMenuOpen] = useState(false);
  const { home, isEmployer } = useHome();
  const scroll = useRef<ScrollViewInstance>(null);
  const offset = useRef(0);

  function reveal(screenY: number) {
    const top = insets.top + HEADER_HEIGHT + 20;
    const bottom = (Keyboard.metrics()?.screenY ?? height) - 50;
    if (screenY > top && screenY < bottom) return;
    scroll.current?.scrollTo({ y: Math.max(0, offset.current + screenY - (top + bottom) / 2) });
  }

  return (
    <KeyboardRoom>
      {isEmployer ? (
        <EmployerHeader onMenu={() => setMenuOpen(true)} />
      ) : (
        <Header line onLogo={() => router.dismissTo(home)}>
          <ThemeToggle />
          <IconButton label="Open menu" onPress={() => setMenuOpen(true)}>
            <Menu size={22} color={c.ink} />
          </IconButton>
        </Header>
      )}
      <ScrollView
        ref={scroll}
        onScroll={(e) => {
          offset.current = e.nativeEvent.contentOffset.y;
        }}
        scrollEventThrottle={32}
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: isEmployer ? 24 : 32, paddingBottom: 32 + insets.bottom, gap }}
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        refreshControl={onRefresh && <RefreshControl refreshing={false} onRefresh={() => void onRefresh()} />}>
        <RevealContext value={reveal}>{children}</RevealContext>
      </ScrollView>
      <SideMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
    </KeyboardRoom>
  );
}

/** Log in, sign up and setup: one card in the middle of the page. */
export function AuthPage({ children }: { children: ReactNode }) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  return (
    <KeyboardRoom>
      <Header line={false} onLogo={() => router.dismissTo('/')}>
        <ThemeToggle />
      </Header>
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', paddingHorizontal: 16, paddingTop: 32, paddingBottom: 32 + insets.bottom }}
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled">
        <View style={{ borderRadius: 28, backgroundColor: c.card, padding: 24, gap: 24, boxShadow: shadows.card }}>{children}</View>
      </ScrollView>
    </KeyboardRoom>
  );
}

/** The public home page: its own header buttons, and content that runs edge to edge. */
export function LandingPage({ children, actions, scrollRef }: { children: ReactNode; actions: ReactNode; scrollRef: Ref<ScrollViewInstance> }) {
  const c = useColors();
  return (
    <View style={{ flex: 1, backgroundColor: c.page }}>
      <Header line>
        <ThemeToggle />
        {actions}
      </Header>
      <ScrollView ref={scrollRef}>{children}</ScrollView>
    </View>
  );
}
