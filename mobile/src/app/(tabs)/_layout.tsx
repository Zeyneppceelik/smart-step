import { Tabs } from 'expo-router';

import { sections } from '../../presentation/icons';
import { TabBar, sectionOf } from '../../presentation/TabBar';
import { colors, useLayout } from '../../presentation/theme';

const ROUTES = ['index', 'tasks', 'items', 'routines', 'products'];

export default function TabLayout() {
  const { sidebar } = useLayout();
  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{
        headerShown: false,
        animation: 'fade',
        tabBarPosition: sidebar ? 'left' : 'bottom',
        sceneStyle: { backgroundColor: colors.background },
      }}
    >
      {ROUTES.map((name) => (
        <Tabs.Screen key={name} name={name} options={{ title: sections[sectionOf(name)].title }} />
      ))}
    </Tabs>
  );
}
