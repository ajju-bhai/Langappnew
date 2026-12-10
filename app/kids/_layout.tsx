import React from 'react';
import { Stack } from 'expo-router';
import { ThemeProvider, kidsTheme } from '@/ui/theme';

/** Kids area: plain Stack, always the playful kids theme. Swipe-back is off so tracing never triggers navigation. */
export default function KidsLayout() {
  return (
    <ThemeProvider theme={kidsTheme}>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: kidsTheme.colors.bg } }}>
        <Stack.Screen name="lesson/[lessonId]" options={{ gestureEnabled: false, animation: 'slide_from_bottom' }} />
        <Stack.Screen name="complete" options={{ gestureEnabled: false, animation: 'fade' }} />
      </Stack>
    </ThemeProvider>
  );
}
