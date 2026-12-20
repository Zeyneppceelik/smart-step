import type { Tabs } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Footprints, LogOut } from 'lucide-react-native';
import type { ComponentProps } from 'react';
import { StyleSheet, View } from 'react-native';

import { useAssistant } from '../application/AssistantProvider';
import { summarize } from '../domain/today';
import { sections, type Section } from './icons';
import { Touch } from './motion';
import { colors, shadow, tones, useLayout } from './theme';
import { IconButton, Txt } from './ui';

type Props = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

export const sectionOf = (route: string) => (route === 'index' ? 'today' : route) as Section;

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
    const { title, tone, icon: Icon } = sections[section];
    const { main, soft } = tones[tone];
    const count = pending[section] ?? 0;
    const color = focused ? main : colors.muted;
    const press = () => {
      const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
      if (!focused && !event.defaultPrevented) navigateToTab(route.key);
    };
    return (
      <View key={route.key} style={!sidebar && styles.grow}>
        <Touch
          accessibilityRole="tab"
          accessibilityLabel={count ? `${title}, ${count} bekleyen` : title}
          accessibilityState={{ selected: focused }}
          aria-selected={focused}
          onPress={press}
          style={[
            sidebar ? styles.sideTab : styles.bottomTab,
            sidebar && focused && { backgroundColor: soft },
          ]}
        >
          <View style={[!sidebar && styles.pill, !sidebar && focused && { backgroundColor: soft }]}>
            <Icon size={22} color={color} strokeWidth={focused ? 2.5 : 2} />
            {!sidebar && count > 0 && <View style={[styles.dot, { backgroundColor: main }]} />}
          </View>
          <Txt
            size={sidebar ? 15 : 11}
            weight={focused ? 'semibold' : 'medium'}
            color={color}
            numberOfLines={1}
            style={sidebar && styles.grow}
          >
            {title}
          </Txt>
          {sidebar && count > 0 && (
            <View style={[styles.count, { backgroundColor: focused ? main : soft }]}>
              <Txt size={12} weight="semibold" color={focused ? '#FFFFFF' : main}>
                {count}
              </Txt>
            </View>
          )}
        </Touch>
      </View>
    );
  });

  if (!sidebar) {
    return (
      <View style={styles.bottomArea}>
        <View accessibilityRole="tablist" style={[styles.bottom, { paddingBottom: 8 + insets.bottom }]}>
          {tabs}
        </View>
      </View>
    );
  }
  return (
    <View style={[styles.side, { paddingTop: 28 + insets.top }]}>
      <Brand />
      <View accessibilityRole="tablist" style={styles.sideTabs}>
        {tabs}
      </View>
      {data && <Account name={data.user.name} email={data.user.email} />}
    </View>
  );
}

export function Brand({ light = false }: { light?: boolean }) {
  return (
    <View style={styles.brand}>
      <LinearGradient
        colors={light ? ['rgba(255,255,255,0.25)', 'rgba(255,255,255,0.15)'] : tones.violet.gradient}
        style={styles.logo}
      >
        <Footprints size={22} color="#FFFFFF" />
      </LinearGradient>
      <Txt size={20} weight="bold" color={light ? '#FFFFFF' : colors.ink}>
        Smart Step
      </Txt>
    </View>
  );
}

function Account({ name, email }: { name: string; email: string }) {
  const { signOut } = useAssistant();
  return (
    <View style={styles.account}>
      <View style={styles.grow}>
        <Txt size={14} weight="semibold" numberOfLines={1}>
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
  bottomArea: { backgroundColor: colors.background },
  bottom: {
    flexDirection: 'row',
    paddingTop: 8,
    paddingHorizontal: 8,
    backgroundColor: colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    boxShadow: '0px -6px 24px rgba(52, 46, 120, 0.10)',
  },
  bottomTab: { alignItems: 'center', gap: 2, minHeight: 50 },
  pill: { borderRadius: 14, paddingHorizontal: 16, paddingVertical: 5 },
  dot: {
    position: 'absolute',
    top: 3,
    right: 10,
    width: 9,
    height: 9,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: colors.surface,
  },
  side: {
    width: 248,
    paddingHorizontal: 16,
    paddingBottom: 20,
    gap: 28,
    backgroundColor: colors.surface,
    boxShadow: shadow.card,
  },
  sideTabs: { flex: 1, gap: 6 },
  sideTab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 48,
    borderRadius: 16,
    paddingHorizontal: 14,
  },
  count: { minWidth: 26, borderRadius: 10, paddingHorizontal: 7, paddingVertical: 3, alignItems: 'center' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 6 },
  logo: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  account: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 18,
    padding: 8,
    paddingLeft: 14,
    backgroundColor: colors.background,
  },
});
