import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/tabs';

import { useApp } from '@/lib/store';
import type { Role } from '@/lib/types';
import { colors, fonts } from '@/theme/tokens';
import { Icon, type IconName } from './Icon';

// Shared bottom tab bar for the student, teacher and admin areas.
// Also keeps people in their own area: signed out → welcome, wrong role → their role.
export function RoleTabs({ role, tabs }: { role: Role; tabs: { name: string; title: string; icon: IconName }[] }) {
  const { ready, data } = useApp();
  if (!ready) return null;
  if (!data) return <Redirect href="/" />;
  if (data.profile.role !== role) return <Redirect href={`/${data.profile.role}`} />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.ink300,
        tabBarLabelStyle: { fontFamily: fonts.bodyBold, fontSize: 11 },
        tabBarStyle: {
          backgroundColor: colors.white,
          borderTopWidth: 0,
          height: 88,
          paddingTop: 8,
          boxShadow: '0px -8px 30px rgba(31, 69, 140, 0.10)',
        },
        sceneStyle: { backgroundColor: colors.bg },
      }}>
      {tabs.map((t) => (
        <Tabs.Screen
          key={t.name}
          name={t.name}
          options={{ title: t.title, tabBarIcon: ({ color }) => <Icon name={t.icon} size={24} color={color} /> }}
        />
      ))}
    </Tabs>
  );
}
