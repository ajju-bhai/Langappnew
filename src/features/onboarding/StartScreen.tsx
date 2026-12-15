import React, { useState } from 'react';
import { View } from 'react-native';
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { Button, Chip, Picture, Screen, Text } from '@/components';
import { Illustration } from '@/ui/illustrations';
import { useTheme } from '@/design/theme';
import { t } from '@/i18n/ui.en';
import { useActiveProfile, useCourse } from '@/state/hooks';
import { ParentGateModal } from '@/features/parent/ParentGateModal';
import { ChoiceCard } from './ChoiceCard';
import { StepHeader } from './StepHeader';
import { homeHref } from './logic/options';

/** "Where do you want to start?" Teen and adult choose; for kids only a grown-up can start the level check. */
export function StartScreen() {
  const theme = useTheme();
  const router = useRouter();
  const reduce = useReducedMotion();
  const profile = useActiveProfile();
  const info = useCourse();
  const [gate, setGate] = useState(false);

  if (!profile || !info) return null;
  const kids = profile.track === 'kids';
  const begin = () => router.replace(homeHref(profile.track));
  const check = () => router.replace(`/placement/${info.course.id}`);

  if (kids) {
    return (
      <>
        <Screen appBar={<StepHeader step={5} total={5} onBack={() => router.back()} />} gap={theme.spacing.xl}>
          <Animated.View entering={reduce ? undefined : FadeInDown.duration(300)} style={{ alignItems: 'center', gap: theme.spacing.base, paddingTop: theme.spacing.base }}>
            <Illustration id="owl" size={140} />
            <Text variant="h1" align="center" accessibilityRole="header">
              {`Ready, ${profile.name}?`}
            </Text>
            <Text variant="body" color="textMuted" align="center">
              Let us start with the first sounds.
            </Text>
          </Animated.View>
          <Button label="Start from the beginning" size="lg" fullWidth onPress={begin} testID="start-beginning" />
          <View style={{ alignItems: 'center', gap: theme.spacing.xs }}>
            <Button label="Grown-up: check level" variant="ghost" icon="parent" onPress={() => setGate(true)} testID="start-grownup-check" />
            <Text variant="caption" color="textMuted" align="center">
              A short quiz a grown-up can do with your child, 5 to 10 minutes.
            </Text>
          </View>
        </Screen>
        <ParentGateModal visible={gate} reason="A grown-up should do the level check with the child." onCancel={() => setGate(false)} onPass={() => { setGate(false); check(); }} />
      </>
    );
  }

  return (
    <Screen appBar={<StepHeader step={5} total={5} onBack={() => router.back()} />} gap={theme.spacing.base}>
      <View style={{ gap: theme.spacing.xs }}>
        <Text variant="h1" accessibilityRole="header">
          {t('onboarding.level.title')}
        </Text>
        <Text variant="body" color="textMuted">
          You can always change your level later.
        </Text>
      </View>
      <Animated.View entering={reduce ? undefined : FadeInDown.duration(260)}>
        <ChoiceCard
          role="button"
          title={t('onboarding.level.fromStart')}
          subtitle={info.course.targetLang === 'fr' ? 'Lesson one: the French alphabet. Best if French is new to you.' : info.course.targetLang === 'hi' ? 'Lesson one: the Hindi letters. Best if Hindi is new to you.' : info.course.targetLang === 'ta' ? 'Lesson one: the Tamil letters. Best if Tamil is new to you.' : info.course.targetLang === 'de' ? 'Lesson one: the German alphabet. Best if German is new to you.' : info.course.targetLang === 'ja' ? 'Lesson one: hiragana. Best if Japanese is new to you.' : 'Lesson one. Best if English is new to you.'}
          leading={<Picture source={{ kind: 'emoji', glyph: '🌱', tint: 'teal' }} size={56} />}
          onPress={begin}
          testID="start-beginning"
          style={{ minHeight: 104 }}
        />
      </Animated.View>
      <Animated.View entering={reduce ? undefined : FadeInDown.delay(90).duration(260)} style={{ gap: theme.spacing.sm }}>
        <ChoiceCard
          role="button"
          title={t('onboarding.level.findMine')}
          subtitle="A short quiz that starts easy and gets harder. We place you at the right level."
          leading={<Picture source={{ kind: 'emoji', glyph: '🎯', tint: 'violet' }} size={56} />}
          onPress={check}
          testID="start-placement"
          style={{ minHeight: 104 }}
        />
        <Chip label="5 to 10 min" variant="status" icon="clock" />
      </Animated.View>
    </Screen>
  );
}
