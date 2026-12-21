import { Tabs } from 'expo-router';
import { useState } from 'react';

import { MobileBar } from '../../presentation/Hero';
import { sections } from '../../presentation/icons';
import { PhonePreview, PreviewContext, canPreviewPhone } from '../../presentation/PhonePreview';
import { TabBar, sectionOf } from '../../presentation/TabBar';
import { colors, useLayout } from '../../presentation/theme';

const ROUTES = ['index', 'tasks', 'items', 'routines', 'products'];

export default function TabLayout() {
  const { sidebar } = useLayout();
  const [phone, setPhone] = useState(false);
  if (phone) return <PhonePreview />;
  return (
    <PreviewContext value={canPreviewPhone ? () => setPhone(true) : null}>
      <Tabs
        tabBar={(props) => <TabBar {...props} />}
        screenOptions={{
          // Geniş ekranda marka yan menüde, tarih ve profil sayfa başlığında durur.
          headerShown: !sidebar,
          header: () => <MobileBar />,
          tabBarPosition: sidebar ? 'left' : 'bottom',
          sceneStyle: { backgroundColor: colors.background },
        }}
      >
        {ROUTES.map((name) => (
          <Tabs.Screen key={name} name={name} options={{ title: sections[sectionOf(name)].title }} />
        ))}
        <Tabs.Screen name="settings" options={{ title: 'Ayarlar' }} />
      </Tabs>
    </PreviewContext>
  );
}
