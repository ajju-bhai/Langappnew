import React from 'react';
import { Redirect, Stack } from 'expo-router';
import { useTheme } from '@/design/theme';
import { useActiveProfile, useProfiles } from '@/state/hooks';

/** Learn area for teen and adult learners: tabs live in (tabs); unit, review and settings are stack routes on top. */
export default function LearnLayout() {
  const theme = useTheme();
  const { ready } = useProfiles();
  const profile = useActiveProfile();
  if (ready && !profile) return <Redirect href="/" />;
  if (ready && profile?.track === 'kids') return <Redirect href="/kids" />;
  return (
    <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right', contentStyle: { backgroundColor: theme.colors.bg } }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="unit/[unitId]" />
      <Stack.Screen name="review" />
      <Stack.Screen name="words" />
      <Stack.Screen name="settings" />
    </Stack>
  );
}
