import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '../../presentation/theme';

const TABS = [
  { name: 'index', title: 'Bugün', icon: 'today-outline' },
  { name: 'tasks', title: 'Görevler', icon: 'checkbox-outline' },
  { name: 'items', title: 'Eşyalar', icon: 'key-outline' },
  { name: 'routines', title: 'Rutinler', icon: 'repeat-outline' },
  { name: 'products', title: 'Ürünler', icon: 'nutrition-outline' },
] as const;

export default function TabLayout() {
  const { bottom } = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.line,
          height: 60 + bottom,
        },
        tabBarLabelStyle: { fontSize: 11, lineHeight: 14 },
      }}
    >
      {TABS.map(({ name, title, icon }) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title,
            tabBarIcon: ({ focused }) => (
              <Ionicons name={icon} color={focused ? colors.primary : colors.muted} size={22} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
