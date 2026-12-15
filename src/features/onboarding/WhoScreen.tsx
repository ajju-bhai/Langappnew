import React from 'react';
import { View } from 'react-native';
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { Button, PressableScale, Screen, Text } from '@/components';
import { Icon } from '@/icons/Icon';
import { useTheme } from '@/design/theme';
import { heroGradients, learnerColors } from '@/design/tokens';
import { GradientPanel } from '@/features/profiles/parts';
import { useProfiles } from '@/state/hooks';
import { useOnboarding } from './OnboardingContext';
import { StepHeader } from './StepHeader';
import { WHO_OPTIONS, type WhoOption } from './logic/options';

/** One track as a card: a picture on the track's own gradient, the name, an age pill and what it offers. */
function TrackChoiceCard({ option: o, selected, onPress }: { option: WhoOption; selected: boolean; onPress: () => void }) {
  const theme = useTheme();
  const { colors } = theme;
  const hero = heroGradients[o.track][theme.scheme];
  const lc = learnerColors[o.track][theme.scheme];
  const title = `${o.title}, ${o.range.toLowerCase()}`;
  return (
    <PressableScale
      onPress={onPress}
      testID={`who-${o.track}`}
      accessibilityRole="radio"
      accessibilityLabel={`${title}. ${o.blurb}`}
      accessibilityState={{ selected, checked: selected }}
      style={{
        flexDirection: 'row',
        minHeight: 120,
        borderRadius: theme.radius.xl,
        borderWidth: selected ? 3 : 1.5,
        borderColor: selected ? lc.accent : colors.borderStrong,
        backgroundColor: selected ? lc.container : colors.surface,
        overflow: 'hidden',
        ...(selected ? theme.elevation.e2 : null),
      }}
    >
      <GradientPanel stops={hero.stops} style={{ width: 100 }}>
        <Text allowFontScaling={false} style={{ fontSize: 46, lineHeight: 58 }}>
          {o.glyph}
        </Text>
      </GradientPanel>
      <View style={{ flex: 1, padding: theme.spacing.base, gap: 6, justifyContent: 'center' }}>
        <Text variant="title">{o.title}</Text>
        <View style={{ alignSelf: 'flex-start', paddingHorizontal: 10, minHeight: 24, justifyContent: 'center', borderRadius: 999, backgroundColor: selected ? colors.surface : lc.container }}>
          <Text variant="caption" style={{ color: lc.accent, fontWeight: '700' }}>
            {o.range}
          </Text>
        </View>
        <Text variant="bodySm" color={selected ? 'text' : 'textMuted'}>
          {o.blurb}
        </Text>
      </View>
      <View style={{ justifyContent: 'center', paddingRight: theme.spacing.base }}>
        <View
          style={{
            width: 28,
            height: 28,
            borderRadius: 14,
            borderWidth: 2,
            borderColor: selected ? lc.accent : colors.borderStrong,
            backgroundColor: selected ? lc.accent : 'transparent',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {selected ? <Icon name="check" size={18} color={colors.surface} /> : null}
        </View>
      </View>
    </PressableScale>
  );
}

export function WhoScreen() {
  const theme = useTheme();
  const router = useRouter();
  const reduce = useReducedMotion();
  const { draft, set } = useOnboarding();
  const { profiles } = useProfiles();

  return (
    <Screen
      appBar={<StepHeader step={1} total={5} onBack={() => router.back()} />}
      gap={theme.spacing.base}
      footer={<Button label="Continue" size="lg" fullWidth disabled={!draft.track} onPress={() => router.push('/onboarding/language')} testID="who-continue" />}
    >
      <View style={{ gap: theme.spacing.xs }}>
        <Text variant="h1" accessibilityRole="header">
          Who is learning?
        </Text>
        <Text variant="body" color="textMuted">
          Pick one. You can add more people later.
        </Text>
      </View>
      {profiles.length > 0 ? (
        <View
          testID="who-language-hint"
          style={{ flexDirection: 'row', gap: theme.spacing.sm, alignItems: 'center', padding: theme.spacing.base, borderRadius: theme.radius.lg, backgroundColor: theme.colors.surfaceAlt, borderWidth: 1, borderColor: theme.colors.border }}
        >
          <Icon name="info" size={20} color={theme.colors.textMuted} />
          <Text variant="bodySm" style={{ flex: 1 }}>
            Learning another language? You don't need a new learner. Open the learners page and tap + Language on their card.
          </Text>
        </View>
      ) : null}
      <View accessibilityRole="radiogroup" style={{ gap: theme.spacing.base }}>
        {WHO_OPTIONS.map((o, i) => (
          <Animated.View key={o.track} entering={reduce ? undefined : FadeInDown.delay(80 * i).duration(260)}>
            <TrackChoiceCard option={o} selected={draft.track === o.track} onPress={() => set({ track: o.track })} />
          </Animated.View>
        ))}
      </View>
    </Screen>
  );
}
