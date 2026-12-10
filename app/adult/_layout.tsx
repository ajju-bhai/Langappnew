import React from 'react';
import { Tabs } from 'expo-router';
import { useTheme } from '@/ui/theme';
import { LearnIcon, ProgressIcon, ReviewIcon, SpeakIcon } from '@/ui/adult/icons';

const HIDDEN = { href: null, tabBarStyle: { display: 'none' as const } };

export default function AdultLayout() {
  const t = useTheme();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: t.colors.primary,
        tabBarInactiveTintColor: t.colors.inkMuted,
        tabBarLabelStyle: { fontFamily: t.fonts.bodyMedium, fontSize: 12 },
        tabBarStyle: { backgroundColor: t.colors.surface, borderTopColor: t.colors.border, minHeight: 60 },
        tabBarItemStyle: { minHeight: 48 },
        sceneStyle: { backgroundColor: t.colors.bg },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Learn', tabBarIcon: ({ color, focused }) => <LearnIcon color={color} filled={focused} /> }} />
      <Tabs.Screen name="review" options={{ title: 'Review', tabBarIcon: ({ color, focused }) => <ReviewIcon color={color} filled={focused} /> }} />
      <Tabs.Screen name="speak" options={{ title: 'Speak', tabBarIcon: ({ color, focused }) => <SpeakIcon color={color} filled={focused} /> }} />
      <Tabs.Screen name="progress" options={{ title: 'Progress', tabBarIcon: ({ color, focused }) => <ProgressIcon color={color} filled={focused} /> }} />
      <Tabs.Screen name="lesson/[lessonId]" options={HIDDEN} />
      <Tabs.Screen name="complete" options={HIDDEN} />
    </Tabs>
  );
}
