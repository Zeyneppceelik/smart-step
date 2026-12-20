import type { Tabs } from 'expo-router';
import { LogOut } from 'lucide-react-native';
import type { ComponentProps } from 'react';
import { StyleSheet, View } from 'react-native';

import { useAssistant } from '../application/AssistantProvider';
import { summarize } from '../domain/today';
import { sections, type Section } from './icons';
import { Logo } from './Logo';
import { colors, radius, useLayout } from './theme';
import { IconButton, Press, Txt } from './ui';

type Props = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

export const sectionOf = (route: string) => (route === 'index' ? 'today' : route) as Section;

/** Geniş ekranda yan menü, dar ekranda alt menü. */
export function TabBar({ state, emitter, navigateToTab, insets }: Props) {
  const { sidebar } = useLayout();
  const { data } = useAssistant();
  const day = data && summarize(data, new Date());
  const pending: Partial<Record<Section, number>> = day
    ? {
        tasks: day.tasks.length - day.doneTasks,
        items: day.items.filter((h) => !h.done_today).length,
        routines: day.routines.filter((h) => !h.done_today).length,
        products: day.products.length,
      }
    : {};

  const tabs = state.routes.map((route, i) => {
    const focused = state.index === i;
    const section = sectionOf(route.name);
    const { title, icon: Icon } = sections[section];
    const count = pending[section] ?? 0;
    const press = () => {
      const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
      if (!focused && !event.defaultPrevented) navigateToTab(route.key);
    };
    return (
      <Press
        key={route.key}
        accessibilityRole="tab"
        accessibilityLabel={count ? `${title}, ${count} bekleyen` : title}
        accessibilityState={{ selected: focused }}
        aria-selected={focused}
        onPress={press}
        activeColor={sidebar ? (focused ? colors.primarySoft : '#EAEDEA') : 'transparent'}
        style={sidebar ? [styles.sideTab, focused && styles.sideTabActive] : styles.bottomTab}
      >
        <Icon size={sidebar ? 18 : 21} color={focused ? colors.primary : colors.muted} />
        <Txt
          size={sidebar ? 14 : 11}
          weight={focused ? 'semibold' : 'medium'}
          color={focused ? colors.primary : sidebar ? colors.ink : colors.muted}
          numberOfLines={1}
          style={sidebar && styles.grow}
        >
          {title}
        </Txt>
        {sidebar && count > 0 && (
          <Txt size={13} color={focused ? colors.primary : colors.muted}>
            {count}
          </Txt>
        )}
      </Press>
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
    <View style={[styles.side, { paddingTop: 24 + insets.top }]}>
      <View style={styles.logo}>
        <Logo />
      </View>
      <View accessibilityRole="tablist" style={styles.sideTabs}>
        {tabs}
      </View>
      {data && <Account name={data.user.name} email={data.user.email} />}
    </View>
  );
}

function Account({ name, email }: { name: string; email: string }) {
  const { signOut } = useAssistant();
  return (
    <View style={styles.account}>
      <View style={styles.grow}>
        <Txt size={14} weight="medium" numberOfLines={1}>
          {name}
        </Txt>
        <Txt size={12} color={colors.muted} numberOfLines={1}>
          {email}
        </Txt>
      </View>
      <IconButton icon={LogOut} label="Çıkış yap" onPress={signOut} />
    </View>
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
    width: 224,
    paddingHorizontal: 12,
    paddingBottom: 12,
    backgroundColor: colors.background,
    borderRightWidth: 1,
    borderRightColor: colors.line,
  },
  logo: { paddingHorizontal: 10, marginBottom: 22 },
  sideTabs: { flex: 1, gap: 2 },
  sideTab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 38,
    borderRadius: radius.control,
    paddingHorizontal: 10,
  },
  sideTabActive: { backgroundColor: colors.primarySoft },
  account: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 12,
    paddingLeft: 10,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
});
