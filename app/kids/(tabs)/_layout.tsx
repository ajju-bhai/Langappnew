import React from 'react';
import { View } from 'react-native';
import { Tabs, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TabLabel } from '@/components';
import { useTheme } from '@/design/theme';
import { Icon, type IconName } from '@/icons/Icon';
import { kidsCopy as copy } from '@/features/kids/copy';

/** The active tab sits on a sunny pill so a child can see where they are at a glance. */
function KidsTabIcon({ name, color, focused }: { name: IconName; color: string; focused: boolean }) {
  const theme = useTheme();
  return (
    <View
      style={{
        width: 68,
        height: 42,
        borderRadius: 21,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: focused ? theme.colors.primaryContainer : 'transparent',
        borderWidth: focused ? 2 : 0,
        borderColor: theme.colors.primary,
      }}
    >
      <Icon name={name} size={30} color={focused ? theme.colors.onPrimaryContainer : color} />
    </View>
  );
}

/** Four big icon tabs (at least 64dp tall), sitting above the system navigation bar. Labels are one short word that always fits. */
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
        tabBarLabel: ({ color, children }) => <TabLabel label={children} color={color} kids />,
        tabBarStyle: {
          height: 88 + insets.bottom,
          paddingBottom: insets.bottom + 8,
          paddingTop: 8,
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
          borderTopWidth: 2,
          borderTopLeftRadius: theme.radius.lg,
          borderTopRightRadius: theme.radius.lg,
          ...theme.elevation.e2,
        },
        tabBarItemStyle: { minHeight: 64 },
        sceneStyle: { backgroundColor: theme.colors.bg },
      }}
    >
      <Tabs.Screen name="index" options={{ title: copy.tabMap, tabBarAccessibilityLabel: copy.tabMap, tabBarIcon: ({ color, focused }) => <KidsTabIcon name="map" color={color} focused={focused} /> }} />
      <Tabs.Screen name="sounds" options={{ title: copy.tabSounds, tabBarAccessibilityLabel: copy.tabSounds, tabBarIcon: ({ color, focused }) => <KidsTabIcon name="phonics" color={color} focused={focused} /> }} />
      <Tabs.Screen name="rewards" options={{ title: copy.tabRewards, tabBarAccessibilityLabel: copy.tabRewards, tabBarIcon: ({ color, focused }) => <KidsTabIcon name="trophy" color={color} focused={focused} /> }} />
      <Tabs.Screen
        name="grownups"
        options={{ title: copy.tabGrownups, tabBarAccessibilityLabel: copy.tabGrownups, tabBarIcon: ({ color, focused }) => <KidsTabIcon name="parent" color={color} focused={focused} /> }}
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
