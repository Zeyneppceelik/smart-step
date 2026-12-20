import type { Tabs } from 'expo-router';
import { LogOut, Settings, type LucideIcon } from 'lucide-react-native';
import type { ComponentProps } from 'react';
import { StyleSheet, View } from 'react-native';

import { useAssistant } from '../application/AssistantProvider';
import { summarize } from '../domain/today';
import { sections, type Section } from './icons';
import { Logo } from './Logo';
import { colors, radius, useLayout } from './theme';
import { Icon, Press, Txt } from './ui';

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

  const tabs = state.routes
    .filter((route) => route !== settings)
    .map((route) => {
      const focused = route.key === focusedKey;
      const section = sectionOf(route.name);
      const Tab = sidebar ? SideTab : BottomTab;
      return (
        <Tab
          key={route.key}
          role="tab"
          {...sections[section]}
          count={pending[section]}
          focused={focused}
          onPress={() => open(route.key, focused)}
        />
      );
    });

  if (!sidebar) {
    return (
      <View accessibilityRole="tablist" style={[styles.bottom, { paddingBottom: insets.bottom }]}>
        {tabs}
      </View>
    );
  }
  return (
    <View style={[styles.side, { paddingTop: insets.top }]}>
      <View style={styles.logo}>
        <Logo />
      </View>
      <View accessibilityRole="tablist" style={styles.sideTabs}>
        {tabs}
      </View>
      <View style={styles.sideFooter}>
        {settings && (
          <SideTab
            role="button"
            title="Ayarlar"
            icon={Settings}
            focused={settings.key === focusedKey}
            onPress={() => open(settings.key, settings.key === focusedKey)}
          />
        )}
        <SideTab role="button" title="Çıkış" icon={LogOut} focused={false} onPress={signOut} />
      </View>
    </View>
  );
}

type TabProps = {
  role: 'tab' | 'button';
  title: string;
  icon: LucideIcon;
  count?: number;
  focused: boolean;
  onPress: () => void;
};

const a11y = ({ role, title, count, focused }: TabProps) => ({
  accessibilityRole: role,
  accessibilityLabel: count ? `${title}, ${count} bekleyen` : title,
  accessibilityState: { selected: focused },
  ...(role === 'tab' && { 'aria-selected': focused }),
});

function SideTab(props: TabProps) {
  const { title, icon, count = 0, focused, onPress } = props;
  const color = focused ? colors.primary : colors.ink;
  return (
    <Press
      {...a11y(props)}
      onPress={onPress}
      activeColor={focused ? colors.primarySoft : colors.hover}
      style={[styles.sideTab, focused && styles.sideTabActive]}
    >
      <Icon as={icon} color={focused ? colors.primary : colors.muted} />
      <Txt size={14} weight={focused ? 'medium' : 'regular'} color={color} style={styles.grow}>
        {title}
      </Txt>
      {count > 0 && (
        <Txt size={13} color={focused ? colors.primary : colors.muted}>
          {count}
        </Txt>
      )}
    </Press>
  );
}

function BottomTab(props: TabProps) {
  const color = props.focused ? colors.primary : colors.muted;
  return (
    <Press {...a11y(props)} onPress={props.onPress} activeColor="transparent" style={styles.bottomTab}>
      <Icon as={props.icon} size={21} color={color} />
      <Txt size={11} weight="medium" color={color} numberOfLines={1}>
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
  bottomTab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3, height: 56 },
  side: {
    width: 212,
    backgroundColor: colors.surface,
    borderRightWidth: 1,
    borderRightColor: colors.line,
  },
  logo: {
    height: 52,
    justifyContent: 'center',
    paddingHorizontal: 18,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  sideTabs: { flex: 1, gap: 2, padding: 10 },
  sideFooter: { gap: 2, padding: 10, borderTopWidth: 1, borderTopColor: colors.line },
  sideTab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 36,
    borderRadius: radius.control,
    paddingHorizontal: 10,
  },
  sideTabActive: { backgroundColor: colors.primarySoft },
});
