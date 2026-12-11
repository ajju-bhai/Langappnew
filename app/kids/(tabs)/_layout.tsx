import React from 'react';
import { Tabs, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/design/theme';
import { Icon } from '@/icons/Icon';
import { kidsCopy as copy } from '@/features/kids/copy';

/** Three big icon tabs (at least 64dp tall), sitting above the system navigation bar. */
export default function KidsTabs() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primaryText,
        tabBarInactiveTintColor: theme.colors.textMuted,
        tabBarLabelStyle: { ...theme.type.label, fontSize: Math.min(theme.type.label.fontSize, 20) },
        tabBarStyle: {
          height: 88 + insets.bottom,
          paddingBottom: insets.bottom + 8,
          paddingTop: 8,
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
          borderTopWidth: 2,
        },
        tabBarItemStyle: { minHeight: 64 },
        sceneStyle: { backgroundColor: theme.colors.bg },
      }}
    >
      <Tabs.Screen name="index" options={{ title: copy.tabMap, tabBarAccessibilityLabel: copy.tabMap, tabBarIcon: ({ color }) => <Icon name="map" size={34} color={color} /> }} />
      <Tabs.Screen name="sounds" options={{ title: copy.tabSounds, tabBarAccessibilityLabel: copy.tabSounds, tabBarIcon: ({ color }) => <Icon name="phonics" size={34} color={color} /> }} />
      <Tabs.Screen name="rewards" options={{ title: copy.tabRewards, tabBarAccessibilityLabel: copy.tabRewards, tabBarIcon: ({ color }) => <Icon name="trophy" size={34} color={color} /> }} />
      <Tabs.Screen
        name="grownups"
        options={{ title: copy.tabGrownups, tabBarAccessibilityLabel: copy.tabGrownups, tabBarIcon: ({ color }) => <Icon name="parent" size={34} color={color} /> }}
        listeners={{
          tabPress: (e) => {
            e.preventDefault();
            router.push('/kids/parent/gate');
          },
        }}
      />
    </Tabs>
  );
}
