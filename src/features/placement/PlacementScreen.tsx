import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BackHandler, View } from 'react-native';
import Animated, { FadeInRight, useReducedMotion } from 'react-native-reanimated';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { gradeAnswer, gradeContext, getCourse, placement, placementBankFor, ttsLocaleFor, type Answer, type Course, type PlacementBank } from '@/core';
import { Button, Dialog, HeroSurface, IconBadge, IconButton, PressableScale, ProgressBar, Screen, Text, toneColors, useToast } from '@/components';
import { Icon } from '@/icons/Icon';
import { Illustration } from '@/ui/illustrations';
import { ExerciseView } from '@/exercises';
import { useTheme } from '@/design/theme';
import { t } from '@/i18n/ui.en';
import { useActiveProfile } from '@/state/hooks';
import { homeHref } from '@/features/onboarding/logic/options';

/**
 * /placement/[courseId]. Runs the adaptive level check as a quiz: no feedback after each question, "I don't know"
 * counts as wrong. Falls back to "start at the first level" when the course has no placement bank yet.
 */
export function PlacementScreen() {
  const { courseId, from } = useLocalSearchParams<{ courseId: string; from?: string }>();
  const course = useMemo(() => (courseId ? getCourse(courseId) : undefined), [courseId]);
  const bank = useMemo(() => (course ? placementBankFor(course) : undefined), [course]);
  const router = useRouter();
  const toast = useToast();
  const profile = useActiveProfile();
  const skipped = useRef(false);

  // No bank (or empty): nothing to ask. Start at the first level.
  useEffect(() => {
    if (course && bank) return;
    if (skipped.current) return;
    skipped.current = true;
    toast.show('The level check is not ready for this course yet. Starting from the first lesson.');
    router.replace(homeHref(profile?.track ?? 'adult'));
  }, [course, bank, profile?.track, router, toast]);

  if (!course || !bank) return null;
  return <PlacementRun course={course} bank={bank} from={from} />;
}

function PlacementRun({ course, bank, from }: { course: Course; bank: PlacementBank; from?: string }) {
  const theme = useTheme();
  const router = useRouter();
  const reduce = useReducedMotion();
  const profile = useActiveProfile();
  const track = profile?.track ?? bank.track;
  const ctx = useMemo(() => gradeContext(course, track), [course, track]);
  const locale = useMemo(() => ttsLocaleFor(course), [course]);
  const kids = theme.isKids || track === 'kids';

  const [started, setStarted] = useState(false);
  const [state, setState] = useState(() => placement.createPlacement(bank, (Date.now() ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0));
  const [current, setCurrent] = useState<Answer | null>(null);
  const [leave, setLeave] = useState(false);
  const finished = useRef(false);

  const item = placement.nextItem(state);
  const progress = placement.placementProgress(state);

  const exit = useCallback(() => {
    if (from === 'parent' && router.canGoBack()) router.back();
    else router.replace(homeHref(track));
  }, [from, router, track]);

  useEffect(() => {
    if (!started) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setLeave(true);
      return true;
    });
    return () => sub.remove();
  }, [started]);

  const finish = useCallback(
    (s: typeof state) => {
      if (finished.current) return;
      finished.current = true;
      const r = placement.result(s);
      router.replace({ pathname: '/placement/result', params: { courseId: course.id, levelCode: r.levelCode, score: String(r.score), confidence: r.confidence, from: from ?? '' } });
    },
    [course.id, from, router],
  );

  useEffect(() => {
    if (started && placement.isDone(state)) finish(state);
  }, [started, state, finish]);

  const submit = (answer: Answer | null) => {
    if (!item) return;
    const grade = answer ? gradeAnswer(item.exercise, answer, ctx) : { correct: false };
    const next = placement.submit(state, grade);
    setCurrent(null);
    setState(next);
  };

  if (!started) {
    return (
      <Screen
        gap={theme.spacing.xl}
        contentContainerStyle={{ justifyContent: 'center' }}
        footer={
          <View style={{ gap: theme.spacing.sm }}>
            <Button label="Start the quiz" size="lg" fullWidth onPress={() => setStarted(true)} testID="placement-start" />
            <Button label="Not now" variant="ghost" fullWidth onPress={exit} testID="placement-cancel" />
          </View>
        }
      >
        <View style={{ alignItems: 'center', gap: theme.spacing.base }}>
          {kids ? (
            <Illustration id="owl" size={120} />
          ) : (
            <HeroSurface radius={36} padding={0} style={{ width: 112, height: 112, marginBottom: theme.spacing.sm }}>
              <View style={{ width: 112, height: 112, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="target" size={56} color={theme.hero.on} />
              </View>
            </HeroSurface>
          )}
          <Text variant="h1" align="center" accessibilityRole="header">
            {kids ? 'Grown-up level check' : t('placement.title')}
          </Text>
          <Text variant="body" color="textMuted" align="center">
            {kids ? 'Sit with your child for this one. They tap their answers, and it gets harder as they go.' : t('placement.intro')}
          </Text>
          {kids ? (
            <Text variant="body" color="textMuted" align="center">
              It takes about 5 to 10 minutes. There is no score to worry about.
            </Text>
          ) : (
            <View style={{ alignSelf: 'stretch', gap: theme.spacing.sm, marginTop: theme.spacing.sm }}>
              {[
                { icon: 'clock' as const, tone: 'secondary' as const, title: 'About 5 to 10 minutes', body: 'Up to 30 short questions.' },
                { icon: 'chart' as const, tone: 'primary' as const, title: 'Adapts as you go', body: 'Questions get harder or easier with your answers.' },
                { icon: 'shield' as const, tone: 'success' as const, title: 'No score to worry about', body: 'It only picks your starting level. You can change it later.' },
              ].map((r) => {
                // Each point is a row filled with its own colour family.
                const pair = toneColors(theme, r.tone);
                return (
                  <View key={r.title} style={{ flexDirection: 'row', gap: theme.spacing.md, alignItems: 'center', padding: theme.spacing.md, borderRadius: theme.radius.lg, backgroundColor: pair.bg }}>
                    <IconBadge icon={r.icon} tone={r.tone} size={40} onTint />
                    <View style={{ flex: 1 }}>
                      <Text variant="title">{r.title}</Text>
                      <Text variant="bodySm" color={pair.fg}>
                        {r.body}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </View>
      </Screen>
    );
  }

  if (!item) return null;

  return (
    <>
      <Screen
        scroll={false}
        padded={false}
        appBar={
          kids ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm, paddingHorizontal: theme.spacing.sm, paddingTop: theme.spacing.xs }}>
              <IconButton icon="close" label="Stop the quiz" onPress={() => setLeave(true)} testID="placement-close" />
              <View style={{ flex: 1 }}>
                <ProgressBar value={Math.min(1, progress.answered / Math.max(1, progress.max))} height={10} label={t('placement.progress', { n: progress.answered + 1 })} />
              </View>
              <View style={{ width: theme.spacing.base }} />
            </View>
          ) : (
            // Teens and adults: close and progress on a slim hero strip, like the lesson player.
            <View style={{ paddingHorizontal: theme.spacing.md, paddingTop: theme.spacing.xs }}>
              <HeroSurface radius={theme.radius.lg} padding={theme.spacing.xs}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm, paddingRight: theme.spacing.base }}>
                  <PressableScale
                    accessibilityRole="button"
                    accessibilityLabel="Stop the quiz"
                    onPress={() => setLeave(true)}
                    testID="placement-close"
                    style={{ width: theme.minTarget, height: theme.minTarget, alignItems: 'center', justifyContent: 'center' }}
                  >
                    <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: theme.hero.glass, borderWidth: 1, borderColor: theme.hero.glassBorder, alignItems: 'center', justifyContent: 'center' }}>
                      <Icon name="close" size={20} color={theme.hero.on} />
                    </View>
                  </PressableScale>
                  <ProgressBar value={Math.min(1, progress.answered / Math.max(1, progress.max))} height={10} color={theme.hero.on} trackColor={theme.hero.glass} label={t('placement.progress', { n: progress.answered + 1 })} style={{ flex: 1 }} />
                </View>
              </HeroSurface>
            </View>
          )
        }
        footer={
          <View style={{ gap: theme.spacing.sm }}>
            <Button label={t('common.next')} size="lg" fullWidth disabled={!current} onPress={() => submit(current)} testID="placement-next" />
            <Button label={t('placement.dontKnow')} variant="ghost" fullWidth onPress={() => submit(null)} testID="placement-dont-know" />
          </View>
        }
      >
        <Animated.View key={item.id} entering={reduce ? undefined : FadeInRight.duration(240)} style={{ flex: 1, paddingHorizontal: theme.layout.gutter, paddingTop: theme.spacing.base }}>
          <ExerciseView exercise={item.exercise} variant={theme.variant} locale={locale} locked={false} onAnswer={setCurrent} result={null} />
        </Animated.View>
      </Screen>
      <Dialog
        visible={leave}
        title="Stop the quiz?"
        message="Your answers so far will not be saved."
        onClose={() => setLeave(false)}
        actions={[
          { label: 'Keep going', variant: 'ghost', onPress: () => setLeave(false) },
          { label: 'Stop', variant: 'danger', onPress: () => { setLeave(false); exit(); } },
        ]}
      />
    </>
  );
}
