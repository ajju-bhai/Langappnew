import React from 'react';
import { View } from 'react-native';
import { Tabs, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TabLabel } from '@/components';
import { useTheme } from '@/design/theme';
import { Icon, type IconName } from '@/icons/Icon';
import { kidsCopy as copy } from '@/features/kids/copy';
import { playCopy } from '@/features/play/copy';
import { useDailyQuests } from '@/state/hooks';

/** The active tab sits on a sunny pill so a child can see where they are at a glance. */
function KidsTabIcon({ name, color, focused, dot = false }: { name: IconName; color: string; focused: boolean; dot?: boolean }) {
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
        // The darker orange edge keeps the pill's outline clear on the pale bar (the bright orange is too light there).
        borderColor: theme.isDark ? theme.colors.primary : theme.colors.primaryPressed,
      }}
    >
      <Icon name={name} size={30} color={focused ? theme.colors.onPrimaryContainer : color} />
      {dot ? (
        <View
          testID="kids-tab-dot"
          style={{ position: 'absolute', top: -2, right: 8, width: 14, height: 14, borderRadius: 7, backgroundColor: theme.colors.danger, borderWidth: 2, borderColor: theme.colors.surface }}
        />
      ) : null}
    </View>
  );
}

/** Four big icon tabs (at least 64dp tall), sitting above the system navigation bar. Labels are one short word that always fits. */
export default function KidsTabs() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  // A dot on Prizes while today's quest chest waits to be opened.
  const chestReady = useDailyQuests().chest === 'ready';
  const prizesLabel = chestReady ? `${copy.tabRewards}, ${playCopy.kids.tabChestReady}` : copy.tabRewards;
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
          backgroundColor: theme.colors.bar,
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
      <Tabs.Screen name="rewards" options={{ title: copy.tabRewards, tabBarAccessibilityLabel: prizesLabel, tabBarIcon: ({ color, focused }) => <KidsTabIcon name="trophy" color={color} focused={focused} dot={chestReady} /> }} />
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
