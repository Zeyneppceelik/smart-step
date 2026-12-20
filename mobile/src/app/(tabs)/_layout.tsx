import { Tabs } from 'expo-router';
import { useState } from 'react';

import { sections } from '../../presentation/icons';
import { PhonePreview } from '../../presentation/PhonePreview';
import { TabBar, sectionOf } from '../../presentation/TabBar';
import { colors, useLayout } from '../../presentation/theme';
import { TopBar } from '../../presentation/TopBar';

const ROUTES = ['index', 'tasks', 'items', 'routines', 'products'];

export default function TabLayout() {
  const { sidebar } = useLayout();
  const [phone, setPhone] = useState(false);
  if (phone) return <PhonePreview />;
  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{
        header: () => <TopBar onPreviewPhone={() => setPhone(true)} />,
        tabBarPosition: sidebar ? 'left' : 'bottom',
        sceneStyle: { backgroundColor: colors.background },
      }}
    >
      {ROUTES.map((name) => (
        <Tabs.Screen key={name} name={name} options={{ title: sections[sectionOf(name)].title }} />
      ))}
      <Tabs.Screen name="settings" options={{ title: 'Ayarlar' }} />
    </Tabs>
  );
}
