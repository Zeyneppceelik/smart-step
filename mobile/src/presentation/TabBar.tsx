import type { Tabs } from 'expo-router';
import { LogOut, Settings, type LucideIcon } from 'lucide-react-native';
import type { ComponentProps } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Path, Pattern, Rect } from 'react-native-svg';

import { useAssistant } from '../application/AssistantProvider';
import { summarize } from '../domain/today';
import { initial } from './Hero';
import { sections, type Section } from './icons';
import { Logo } from './Logo';
import { Reveal } from './motion';
import { colors, radius, shadow, tones, useLayout, type Tone } from './theme';
import { Badge, Icon, IconButton, Press, Tile, Txt } from './ui';
import { fx, lift, type Fx } from './web';

type Props = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

export const sectionOf = (route: string) => (route === 'index' ? 'today' : route) as Section;

/** Geniş ekranda yan menü, dar ekranda alt menü. */
export function TabBar({ state, emitter, navigateToTab, insets }: Props) {
  const { sidebar } = useLayout();
  const { data, signOut } = useAssistant();
  const day = data && summarize(data, new Date());
  const pending: Partial<Record<Section, number>> = day
    ? {
        tasks: day.tasks.length - day.doneTasks,
        items: day.items.filter((h) => !h.done_today).length,
        routines: day.routines.filter((h) => !h.done_today).length,
        products: day.products.length,
      }
    : {};

  const open = (key: string, focused: boolean) => {
    const event = emitter.emit({ type: 'tabPress', target: key, canPreventDefault: true });
    if (!focused && !event.defaultPrevented) navigateToTab(key);
  };
  const focusedKey = state.routes[state.index].key;
  const settings = state.routes.find((route) => route.name === 'settings');
  const routes = state.routes.filter((route) => route !== settings);

  if (!sidebar) {
    return (
      <View accessibilityRole="tablist" style={[styles.bottom, { paddingBottom: insets.bottom }]}>
        {routes.map((route) => {
          const focused = route.key === focusedKey;
          const section = sections[sectionOf(route.name)];
          return (
            <BottomTab
              key={route.key}
              {...section}
              count={pending[sectionOf(route.name)]}
              focused={focused}
              onPress={() => open(route.key, focused)}
            />
          );
        })}
      </View>
    );
  }
  return (
    <View style={[styles.side, { paddingTop: insets.top + 24 }]}>
      <Decor />
      <View style={styles.sideTop}>
        <Logo />
        <View accessibilityRole="tablist" style={styles.sideTabs}>
          {routes.map((route, i) => {
            const focused = route.key === focusedKey;
            const section = sectionOf(route.name);
            return (
              <Reveal key={route.key} x={-10} ms={420} delay={50 + i * 60}>
                <SideTab
                  role="tab"
                  {...sections[section]}
                  count={pending[section]}
                  focused={focused}
                  onPress={() => open(route.key, focused)}
                />
              </Reveal>
            );
          })}
        </View>
      </View>
      <View style={styles.sideFooter}>
        {settings && (
          <SideTab
            role="button"
            title="Ayarlar"
            icon={Settings}
            tone="sky"
            fx="spin"
            focused={settings.key === focusedKey}
            onPress={() => open(settings.key, settings.key === focusedKey)}
          />
        )}
        {data && (
          <View {...lift('button')} style={styles.profile}>
            <View style={styles.avatar}>
              <Txt size={14} weight="semibold" color={tones.blush.fg}>
                {initial(data.user.name)}
              </Txt>
              <View {...fx('pulse')} style={styles.online} />
            </View>
            <View style={styles.profileText}>
              <Txt size={14} weight="semibold" numberOfLines={1}>
                {data.user.name}
              </Txt>
              <Txt size={13} color={colors.muted} numberOfLines={1}>
                {data.user.email}
              </Txt>
            </View>
            <IconButton icon={LogOut} label="Çıkış" onPress={signOut} />
          </View>
        )}
      </View>
    </View>
  );
}

/** Yan menünün arkasındaki pastel lekeler ve noktalı yaprak deseni (yalnızca web). */
function Decor() {
  if (Platform.OS !== 'web') return null;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill} aria-hidden>
      <View {...fx('drift')} style={styles.pattern}>
        <Svg width="100%" height="100%">
          <Defs>
            <Pattern id="leaves" width={56} height={56} patternUnits="userSpaceOnUse">
              <Circle cx={11} cy={12} r={2.2} fill={colors.secondary} opacity={0.6} />
              <Circle cx={40} cy={30} r={1.6} fill={colors.secondary} opacity={0.5} />
              <Circle cx={24} cy={46} r={1.4} fill={colors.secondary} opacity={0.45} />
              <Path d="M26 7 C31 13, 31 20, 26 26 C21 20, 21 13, 26 7 Z" fill={colors.secondary} opacity={0.22} />
              <Path
                d="M26 7 C31 13, 31 20, 26 26 C21 20, 21 13, 26 7 Z"
                fill="none"
                stroke={colors.secondary}
                strokeWidth={1.2}
                opacity={0.6}
              />
              <Path d="M7 42 Q18 33 29 42" fill="none" stroke={colors.secondary} strokeWidth={1.2} strokeLinecap="round" opacity={0.5} />
              <Circle cx={47} cy={10} r={3.4} fill="none" stroke={colors.secondary} strokeWidth={1.1} opacity={0.45} />
            </Pattern>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#leaves)" />
        </Svg>
      </View>
      <View {...fx('float')} style={[styles.blob, styles.blobA]} />
      <View {...fx('float', 2)} style={[styles.blob, styles.blobB]} />
      <View {...fx('float', 3)} style={[styles.blob, styles.blobC]} />
    </View>
  );
}

type TabProps = {
  role: 'tab' | 'button';
  title: string;
  icon: LucideIcon;
  tone: Tone;
  fx: Fx;
  count?: number;
  focused: boolean;
  onPress: () => void;
};

const a11y = ({ role, title, count, focused }: Pick<TabProps, 'role' | 'title' | 'count' | 'focused'>) => ({
  accessibilityRole: role,
  accessibilityLabel: count ? `${title}, ${count} bekleyen` : title,
  accessibilityState: { selected: focused },
  ...(role === 'tab' && { 'aria-selected': focused }),
});

function SideTab(props: TabProps) {
  const { title, count = 0, focused, onPress } = props;
  return (
    <Press
      {...a11y(props)}
      lift="nav"
      onPress={onPress}
      activeColor={focused ? colors.primarySoft : colors.tint}
      style={[styles.sideTab, focused && styles.sideTabActive]}
    >
      <Tile icon={props.icon} tone={props.tone} size={32} fx={props.fx} plain={focused} />
      <Txt size={14} weight="semibold" color={focused ? colors.onPrimarySoft : colors.muted} style={styles.grow}>
        {title}
      </Txt>
      {count > 0 ? (
        <Badge text={`${count}`} tone={props.tone} mono />
      ) : (
        focused && <View {...fx('pulse')} style={styles.activeDot} />
      )}
    </Press>
  );
}

function BottomTab(props: Omit<TabProps, 'role'>) {
  const { focused } = props;
  return (
    <Press
      {...a11y({ ...props, role: 'tab' })}
      onPress={props.onPress}
      activeColor="transparent"
      style={styles.bottomTab}
    >
      <View style={[styles.bottomIcon, focused && { backgroundColor: tones[props.tone].bg }]}>
        <Icon as={props.icon} size={20} color={focused ? tones[props.tone].fg : colors.faint} />
      </View>
      <Txt size={11} weight="semibold" color={focused ? colors.ink : colors.faint} numberOfLines={1}>
        {props.title}
      </Txt>
    </Press>
  );
}

const styles = StyleSheet.create({
  grow: { flex: 1 },
  bottom: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  bottomTab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2, height: 62 },
  bottomIcon: { width: 52, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  side: {
    width: 288,
    justifyContent: 'space-between',
    gap: 24,
    paddingHorizontal: 24,
    paddingBottom: 24,
    backgroundColor: colors.surface,
    borderRightWidth: 1,
    borderRightColor: colors.line,
    overflow: 'hidden',
  },
  sideTop: { gap: 24 },
  pattern: { position: 'absolute', top: -16, left: -16, right: -16, bottom: -16, opacity: 0.65 },
  blob: { position: 'absolute', borderRadius: 999, filter: 'blur(40px)' },
  blobA: { top: -40, right: -48, width: 160, height: 160, backgroundColor: tones.mint.bg, opacity: 0.55 },
  blobB: { top: '50%', left: -56, width: 144, height: 144, backgroundColor: tones.blush.bg, opacity: 0.45 },
  blobC: { bottom: -40, right: 8, width: 176, height: 176, backgroundColor: tones.peach.bg, opacity: 0.4 },
  sideTabs: { gap: 8 },
  sideFooter: { gap: 12 },
  sideTab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 8,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: 'rgba(200, 213, 206, 0.6)',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
  },
  sideTabActive: {
    backgroundColor: colors.primarySoft,
    borderColor: 'rgba(39, 107, 91, 0.2)',
    boxShadow: shadow.soft,
  },
  activeDot: { width: 10, height: 10, borderRadius: 5, marginRight: 6, backgroundColor: colors.primary },
  profile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 8,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: 'rgba(237, 242, 238, 0.95)',
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: tones.blush.bg,
  },
  online: {
    position: 'absolute',
    right: -1,
    bottom: -1,
    width: 11,
    height: 11,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.tint,
    backgroundColor: colors.primary,
  },
  profileText: { flex: 1, minWidth: 0 },
});
