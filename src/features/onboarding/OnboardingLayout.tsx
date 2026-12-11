import React from 'react';
import { Stack } from 'expo-router';
import { useTheme } from '@/design/theme';
import { OnboardingProvider } from './OnboardingContext';

function OnboardingStack() {
  const theme = useTheme();
  return <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right', contentStyle: { backgroundColor: theme.colors.bg } }} />;
}

export function OnboardingLayout() {
  return (
    <OnboardingProvider>
      <OnboardingStack />
    </OnboardingProvider>
  );
}
