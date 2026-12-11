import React from 'react';
import { Stack } from 'expo-router';
import { useTheme } from '@/design/theme';
import { ParentTheme } from './ParentTheme';

function ParentStack() {
  const theme = useTheme();
  return <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right', contentStyle: { backgroundColor: theme.colors.bg } }} />;
}

/** Wraps /kids/parent/* in the grown-up look (see ParentTheme). */
export function ParentLayout() {
  return (
    <ParentTheme>
      <ParentStack />
    </ParentTheme>
  );
}
