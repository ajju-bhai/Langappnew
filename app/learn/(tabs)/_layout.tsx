import React from 'react';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/design/theme';
import { Icon, type IconName } from '@/icons/Icon';
import { useSrs } from '@/state/hooks';
import { copy } from '@/features/learn/copy';

function TabIcon({ name, color, size }: { name: IconName; color: string; size: number }) {
  return <Icon name={name} size={size} color={color} />;
}

export default function LearnTabs() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { getDue } = useSrs();
  const due = getDue(Date.now()).length;
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primaryText,
        tabBarInactiveTintColor: theme.colors.textMuted,
        tabBarLabelStyle: { fontFamily: theme.fonts.bodyMedium, fontSize: 12 },
        tabBarStyle: {
          // icon + label + padding, plus the system navigation bar inset so labels are never clipped
          height: 64 + Math.round(12 * theme.textScale) + insets.bottom,
          paddingTop: 8,
          paddingBottom: insets.bottom + 8,
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
        },
        sceneStyle: { backgroundColor: theme.colors.bg },
      }}
    >
      <Tabs.Screen name="index" options={{ title: copy.tabs.home, tabBarIcon: ({ color, size }) => <TabIcon name="home" color={color} size={size} /> }} />
      <Tabs.Screen name="course" options={{ title: copy.tabs.course, tabBarIcon: ({ color, size }) => <TabIcon name="map" color={color} size={size} /> }} />
      <Tabs.Screen
        name="practice"
        options={{
          title: copy.tabs.practice,
          tabBarBadge: due > 0 ? Math.min(due, 99) : undefined,
          tabBarBadgeStyle: { backgroundColor: theme.colors.danger, color: theme.colors.onDanger },
          tabBarAccessibilityLabel: due > 0 ? `${copy.tabs.practice}, ${due} words to review` : copy.tabs.practice,
          tabBarIcon: ({ color, size }) => <TabIcon name="target" color={color} size={size} />,
        }}
      />
      <Tabs.Screen name="profile" options={{ title: copy.tabs.profile, tabBarIcon: ({ color, size }) => <TabIcon name="user" color={color} size={size} /> }} />
    </Tabs>
  );
}
