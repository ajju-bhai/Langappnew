import React from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, Screen, SegmentedControl, Text } from '@/components';
import { useTheme } from '@/design/theme';
import { Icon, type IconName } from '@/icons/Icon';
import type { GoalTag } from '@/core';
import { ChoiceCard } from './ChoiceCard';
import { useOnboarding } from './OnboardingContext';
import { StepHeader } from './StepHeader';
import { GOAL_OPTIONS, languageName, MINUTE_OPTIONS } from './logic/options';

const GOAL_ICON: Record<GoalTag, IconName> = { everyday: 'home', work: 'users', travel: 'map', exam: 'school' };

/** Teen and adult: what the language is for, and how long to practise each day. */
export function GoalScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { draft, set, commit } = useOnboarding();
  const teen = draft.track === 'teen';

  const next = () => {
    commit();
    router.push('/onboarding/start');
  };

  return (
    <Screen
      appBar={<StepHeader step={4} total={5} onBack={() => router.back()} />}
      gap={theme.spacing.xl}
      footer={<Button label="Continue" size="lg" fullWidth onPress={next} testID="goal-continue" />}
    >
      <View style={{ gap: theme.spacing.md }}>
        <Text variant="h1" accessibilityRole="header">
          {`What do you want ${languageName(draft.lang)} for?`}
        </Text>
        <View accessibilityRole="radiogroup" style={{ gap: theme.spacing.md }}>
          {GOAL_OPTIONS.map((g) => (
            <ChoiceCard
              key={g.id}
              title={g.label}
              subtitle={teen ? g.teenHint : g.adultHint}
              leading={<Icon name={GOAL_ICON[g.id]} size={28} color={draft.goal === g.id ? 'onPrimaryContainer' : 'primaryText'} />}
              selected={draft.goal === g.id}
              onPress={() => set({ goal: g.id })}
              testID={`goal-${g.id}`}
            />
          ))}
        </View>
      </View>

      <View style={{ gap: theme.spacing.md }}>
        <Text variant="h2" accessibilityRole="header">
          How much time each day?
        </Text>
        <SegmentedControl
          label="Minutes per day"
          options={MINUTE_OPTIONS.map((m) => ({ value: String(m.minutes), label: m.label }))}
          value={String(draft.minutes)}
          onChange={(v) => set({ minutes: Number(v) })}
        />
        <Text variant="bodySm" color="textMuted">
          {MINUTE_OPTIONS.find((m) => m.minutes === draft.minutes)?.hint}. You can change this later.
        </Text>
      </View>
    </Screen>
  );
}
