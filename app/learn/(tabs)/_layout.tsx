import React from 'react';
import { View } from 'react-native';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TabLabel } from '@/components';
import { useTheme } from '@/design/theme';
import { Icon, type IconName } from '@/icons/Icon';
import { useCourseSrs } from '@/state/hooks';
import { copy } from '@/features/learn/copy';

/** Material 3 style: the active tab sits on a soft pill so the current place is clear at a glance. */
function TabIcon({ name, color, size, focused }: { name: IconName; color: string; size: number; focused: boolean }) {
  const theme = useTheme();
  return (
    <View style={{ width: 60, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: focused ? theme.colors.primaryContainer : 'transparent' }}>
      <Icon name={name} size={size - 2} color={focused ? theme.colors.onPrimaryContainer : color} />
    </View>
  );
}

export default function LearnTabs() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  // Only this course's cards: a learner's other languages keep their own reviews.
  const { getDue } = useCourseSrs();
  const due = getDue(Date.now()).length;
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primaryText,
        tabBarInactiveTintColor: theme.colors.textMuted,
        tabBarLabel: ({ color, children }) => <TabLabel label={children} color={color} />,
        tabBarStyle: {
          // icon + label + padding, plus the system navigation bar inset so labels are never clipped
          height: 74 + insets.bottom,
          paddingTop: 8,
          paddingBottom: insets.bottom + 8,
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
          ...theme.elevation.e2,
        },
        sceneStyle: { backgroundColor: theme.colors.bg },
      }}
    >
      <Tabs.Screen name="index" options={{ title: copy.tabs.home, tabBarIcon: ({ color, size, focused }) => <TabIcon focused={focused} name="home" color={color} size={size} /> }} />
      <Tabs.Screen name="course" options={{ title: copy.tabs.course, tabBarIcon: ({ color, size, focused }) => <TabIcon focused={focused} name="map" color={color} size={size} /> }} />
      <Tabs.Screen
        name="practice"
        options={{
          title: copy.tabs.practice,
          tabBarBadge: due > 0 ? Math.min(due, 99) : undefined,
          tabBarBadgeStyle: { backgroundColor: theme.colors.danger, color: theme.colors.onDanger },
          tabBarAccessibilityLabel: due > 0 ? `${copy.tabs.practice}, ${due} words to review` : copy.tabs.practice,
          tabBarIcon: ({ color, size, focused }) => <TabIcon focused={focused} name="target" color={color} size={size} />,
        }}
      />
      <Tabs.Screen name="profile" options={{ title: copy.tabs.profile, tabBarIcon: ({ color, size, focused }) => <TabIcon focused={focused} name="user" color={color} size={size} /> }} />
    </Tabs>
  );
}
