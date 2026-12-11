import React from 'react';
import { Stack } from 'expo-router';
import { useTheme } from '@/design/theme';
import { ensureKidsIllustrations } from '@/features/kids/KidsPicture';
import { DailyLimitGuard } from '@/features/parent/DailyLimitGuard';

/** Kids area: a plain Stack around the three tabs (Map, Sounds, Rewards). Lessons play on the shared /lesson routes. */
export default function KidsLayout() {
  const theme = useTheme();
  ensureKidsIllustrations();
  return (
    <DailyLimitGuard>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: theme.colors.bg } }} />
    </DailyLimitGuard>
  );
}
