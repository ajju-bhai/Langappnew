import React from 'react';
import { View } from 'react-native';
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { Button, Picture, Screen, Text } from '@/components';
import { useTheme } from '@/design/theme';
import { ChoiceCard } from './ChoiceCard';
import { useOnboarding } from './OnboardingContext';
import { StepHeader } from './StepHeader';
import { WHO_OPTIONS } from './logic/options';

export function WhoScreen() {
  const theme = useTheme();
  const router = useRouter();
  const reduce = useReducedMotion();
  const { draft, set } = useOnboarding();

  return (
    <Screen
      appBar={<StepHeader step={1} total={4} onBack={() => router.back()} />}
      gap={theme.spacing.base}
      footer={<Button label="Continue" size="lg" fullWidth disabled={!draft.track} onPress={() => router.push('/onboarding/profile')} testID="who-continue" />}
    >
      <View style={{ gap: theme.spacing.xs }}>
        <Text variant="h1" accessibilityRole="header">
          Who is learning?
        </Text>
        <Text variant="body" color="textMuted">
          Pick one. You can add more people later.
        </Text>
      </View>
      <View accessibilityRole="radiogroup" style={{ gap: theme.spacing.base }}>
        {WHO_OPTIONS.map((o, i) => (
          <Animated.View key={o.track} entering={reduce ? undefined : FadeInDown.delay(80 * i).duration(260)}>
            <ChoiceCard
              title={`${o.title}, ${o.range.toLowerCase()}`}
              subtitle={o.blurb}
              leading={<Picture source={{ kind: 'emoji', glyph: o.glyph, tint: o.track === 'kids' ? 'sun' : o.track === 'teen' ? 'teal' : 'violet' }} size={64} />}
              selected={draft.track === o.track}
              onPress={() => set({ track: o.track })}
              testID={`who-${o.track}`}
              style={{ minHeight: 104 }}
            />
          </Animated.View>
        ))}
      </View>
    </Screen>
  );
}
