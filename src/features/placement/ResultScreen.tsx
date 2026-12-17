import React, { useEffect, useMemo } from 'react';
import { View } from 'react-native';
import Animated, { FadeInDown, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSpring } from 'react-native-reanimated';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { findLevel, getCourse } from '@/core';
import { Button, Card, ProgressRing, Screen, Text } from '@/components';
import { Icon } from '@/icons/Icon';
import { useTheme } from '@/design/theme';
import { t } from '@/i18n/ui.en';
import { useActiveProfile, usePlacement } from '@/state/hooks';
import { homeHref } from '@/features/onboarding/logic/options';
import { lowerLevel, playableLevelCode } from './logic/levels';

/** /placement/result?courseId&levelCode&score. Shows the placed level and lets the learner accept it or start lower. */
export function ResultScreen() {
  const theme = useTheme();
  const router = useRouter();
  const reduce = useReducedMotion();
  const params = useLocalSearchParams<{ courseId: string; levelCode: string; score: string; confidence?: string }>();
  const profile = useActiveProfile();
  const { recordPlacement } = usePlacement();
  const course = useMemo(() => (params.courseId ? getCourse(params.courseId) : undefined), [params.courseId]);

  const code = useMemo(() => (course && params.levelCode ? playableLevelCode(course, params.levelCode) : undefined), [course, params.levelCode]);
  const level = course && code ? findLevel(course, code) : undefined;
  const lower = course && code ? lowerLevel(course, code) : undefined;
  const score = Math.max(0, Math.min(1, Number(params.score) || 0));
  const pop = useSharedValue(reduce ? 1 : 0.6);
  useEffect(() => {
    if (!reduce) pop.value = withDelay(120, withSpring(1, { damping: 10, stiffness: 140 }));
  }, [pop, reduce]);
  const popStyle = useAnimatedStyle(() => ({ transform: [{ scale: pop.value }], opacity: Math.min(1, pop.value + 0.2) }));

  const home = homeHref(profile?.track ?? 'adult');
  const goHome = (levelCode: string) => {
    recordPlacement(levelCode, score);
    router.replace(home);
  };

  // Nothing playable in this course: just go on.
  useEffect(() => {
    if (course && !level) router.replace(home);
  }, [course, level, home, router]);

  if (!course || !level) return null;
  const kidsLike = profile?.track === 'kids';

  return (
    <Screen
      gap={theme.spacing.xl}
      footer={
        <View style={{ gap: theme.spacing.sm }}>
          <Button label={t('placement.result.accept', { level: level.code })} size="lg" fullWidth onPress={() => goHome(level.code)} testID="placement-accept" />
          {lower ? <Button label="Start lower" variant="secondary" fullWidth onPress={() => goHome(lower.code)} testID="placement-lower" /> : null}
        </View>
      }
    >
      <View style={{ alignItems: 'center', gap: theme.spacing.base, paddingTop: theme.spacing.base }}>
        <Animated.View style={popStyle}>
          <ProgressRing value={score} size={132} strokeWidth={12}>
            <View style={{ alignItems: 'center' }}>
              <Text variant="statLg" accessibilityLabel={`${Math.round(score * 100)} percent correct`}>
                {Math.round(score * 100)}%
              </Text>
              <Text variant="caption" color="textMuted">
                correct
              </Text>
            </View>
          </ProgressRing>
        </Animated.View>
        <Text variant="h1" align="center" accessibilityRole="header" testID="placement-level-title">
          {t('placement.result.title', { level: level.code })}
        </Text>
        <Text variant="title" color="textMuted" align="center">
          {level.title}
        </Text>
        <Text variant="body" color="textMuted" align="center">
          {kidsLike ? 'This is where we will begin. A grown-up can change it later.' : t('placement.result.body')}
        </Text>
      </View>

      {level.canDo.length > 0 ? (
        <Animated.View entering={reduce ? undefined : FadeInDown.delay(200).duration(280)}>
          <Card tint="success" style={{ gap: theme.spacing.md }}>
            <Text variant="h3" accessibilityRole="header">
              {kidsLike ? 'At this level they will' : 'At this level you can'}
            </Text>
            {level.canDo.map((line) => (
              <View key={line} style={{ flexDirection: 'row', gap: theme.spacing.md, alignItems: 'flex-start' }}>
                <Icon name="check-circle" size={22} color="onSuccessContainer" />
                <Text variant="body" style={{ flex: 1 }}>
                  {line}
                </Text>
              </View>
            ))}
          </Card>
        </Animated.View>
      ) : null}

      {lower ? (
        <Text variant="bodySm" color="textMuted" align="center">
          Not sure? Starting at {lower.code} is fine. Everything below {level.code} stays open either way.
        </Text>
      ) : null}
    </Screen>
  );
}
