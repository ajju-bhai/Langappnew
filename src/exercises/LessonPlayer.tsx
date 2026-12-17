import React, { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { BackHandler, ScrollView, View } from 'react-native';
import Animated, { FadeIn, FadeInRight, useReducedMotion } from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  currentExercise,
  gradeAnswerAsync,
  isScored,
  sessionProgress,
  sessionReducer,
  startSession,
  type Answer,
} from '@/core';
import { AudioButton, Button, Chip, Dialog, FeedbackSheet, HeroPill, HeroSurface, IconButton, PressableScale, ProgressBar, Screen, Text, useToast } from '@/components';
import { Icon } from '@/icons/Icon';
import { useTheme } from '@/design/theme';
import { t } from '@/i18n/ui.en';
import { useCourse, useGradeContext, useParental, usePrefs } from '@/state/hooks';
import { stopSpeech } from '@/speech/tts';
import { warnIfNoVoice } from '@/speech/voice';
import { ExerciseView } from './ExerciseView';
import { copy } from './copy';
import { useHaptics } from './feedback';
import { excludedTypes, feedbackKind, isTeachingCard, minutesSince } from './logic/flow';
import { effectiveRate } from './logic/speak';
import { ScrollLockContext } from './parts';
import type { LessonPlayerProps } from './types';

const NO_SPEAK_ANSWER = new Set(['guided_writing', 'essay', 'conversation_scenario', 'letter_trace', 'grammar_note']);

/** Shared lesson / quiz player: top progress + close, one exercise at a time, sticky Check / Continue, feedback sheet. */
export function LessonPlayer({ lesson, quizItems, quizId, mode, onFinish, onClose, allowDontKnow, exclude, title, subtitle }: LessonPlayerProps) {
  const theme = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const reduce = useReducedMotion();
  const ctx = useGradeContext();
  const info = useCourse();
  const { prefs } = usePrefs();
  const { parental } = useParental();
  const h = useHaptics();
  const kids = theme.isKids;
  const locale = info?.ttsLocale ?? 'en-US';
  useEffect(() => {
    if (!locale.toLowerCase().startsWith('en')) warnIfNoVoice(locale);
  }, [locale]);

  const [s, dispatch] = useReducer(sessionReducer, 0, () =>
    startSession(lesson ?? { id: quizId ?? 'quiz', exercises: quizItems ?? [] }, {
      mode,
      ctx,
      exclude: [...excludedTypes({ speakingMode: prefs.speakingMode, speakingEnabled: parental?.speakingEnabled }), ...(exclude ?? [])],
    }),
  );
  const startedAt = useRef(Date.now());
  const finishedRef = useRef(false);
  const [entry, setEntry] = useState<{ id: string; a: Answer | null } | null>(null);
  const [grading, setGrading] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [scrollEnabled, setScrollEnabled] = useState(true);

  const ex = currentExercise(s);
  const active = s.status === 'active' ? s : undefined;
  const exId = ex?.id ?? '';
  const answerNow = entry && entry.id === exId ? entry.a : null;
  const onAnswer = useCallback((a: Answer | null) => setEntry({ id: exId, a }), [exId]);

  useEffect(() => {
    if (s.status !== 'finished' || finishedRef.current) return;
    finishedRef.current = true;
    stopSpeech();
    onFinish(s.summary, { lessonId: s.lessonId, minutes: minutesSince(startedAt.current, Date.now()) });
  }, [s, onFinish]);

  // Haptics when feedback appears.
  useEffect(() => {
    if (active?.phase === 'feedback' && active.lastResult) {
      if (active.lastResult.correct) h.success();
      else h.warning();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active?.phase, active?.index]);

  const leave = useCallback(() => {
    stopSpeech();
    setConfirm(false);
    if (onClose) onClose();
    else if (router.canGoBack()) router.back();
    else router.replace('/');
  }, [onClose, router]);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setConfirm(true);
      return true;
    });
    return () => sub.remove();
  }, []);

  const check = async () => {
    if (!active || !ex || grading) return;
    if (isTeachingCard(ex)) {
      dispatch({ type: 'answer', answer: answerNow ?? { kind: 'ack' } });
      dispatch({ type: 'next' });
      return;
    }
    if (!answerNow) return;
    if (ex.type === 'guided_writing' || ex.type === 'essay') {
      setGrading(true);
      try {
        const result = await gradeAnswerAsync(ex, answerNow, active.ctx);
        dispatch({ type: 'answer', answer: answerNow });
        dispatch({ type: 'answerGraded', result });
      } catch {
        toast.show({ message: t('writing.gradingFailed'), tone: 'danger' });
      } finally {
        setGrading(false);
      }
      return;
    }
    dispatch({ type: 'answer', answer: answerNow });
  };

  const dontKnow = () => {
    if (!active || !ex) return;
    dispatch({ type: 'answer', answer: { kind: 'ack' } });
  };

  if (!active || !ex) return null;

  const inFeedback = active.phase === 'feedback' && !!active.lastResult;
  const locked = active.phase !== 'question';
  const result = inFeedback ? active.lastResult! : null;
  const teaching = isTeachingCard(ex);
  const isLast = active.index + 1 >= active.exercises.length;
  const leaveCopy = mode === 'quiz' ? copy.leaveTest : kids ? copy.leaveKids : copy.leave;

  const sheetExplanation = (() => {
    if (!result) return undefined;
    if (!result.correct || result.near || (result.score ?? 1) < 1 || ex.type === 'speak_word' || ex.type === 'speak_sentence') {
      return result.feedback !== ex.explanation && ex.explanation && !result.feedback.includes(ex.explanation) ? `${result.feedback} ${ex.explanation}` : result.feedback;
    }
    return ex.explanation;
  })();
  const answerText = result?.correctAnswer;

  return (
    <ScrollLockContext.Provider value={(l) => setScrollEnabled(!l)}>
      <Screen
        scroll={false}
        padded={false}
        edges={['top', 'left', 'right']}
        appBar={
          kids ? (
            <View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm, paddingHorizontal: theme.spacing.sm, paddingVertical: theme.spacing.xs }}>
                <IconButton icon="close" label={copy.closeLesson} onPress={() => setConfirm(true)} />
                <ProgressBar value={sessionProgress(s)} height={20} label="Lesson progress" style={{ flex: 1 }} />
              </View>
              {title ? (
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: theme.spacing.sm, rowGap: theme.spacing.xxs, paddingHorizontal: theme.layout.gutter, paddingBottom: theme.spacing.sm }}>
                  <Text variant="title" accessibilityRole="header" style={{ flexShrink: 1 }}>
                    {title}
                  </Text>
                  {subtitle ? <Chip variant="status" tone="warning" icon="repeat" label={subtitle} /> : null}
                </View>
              ) : null}
            </View>
          ) : (
            // Teens and adults: close, progress and count sit on a slim hero strip in the track or language colours.
            <View style={{ paddingHorizontal: theme.spacing.md, paddingTop: theme.spacing.xs, paddingBottom: theme.spacing.sm }}>
              <HeroSurface radius={theme.radius.lg} padding={theme.spacing.xs} testID="player-hero">
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm, paddingRight: theme.spacing.sm }}>
                  <PressableScale
                    accessibilityRole="button"
                    accessibilityLabel={copy.closeLesson}
                    onPress={() => setConfirm(true)}
                    style={{ width: theme.minTarget, height: theme.minTarget, alignItems: 'center', justifyContent: 'center' }}
                  >
                    <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: theme.hero.glass, borderWidth: 1, borderColor: theme.hero.glassBorder, alignItems: 'center', justifyContent: 'center' }}>
                      <Icon name="close" size={20} color={theme.hero.on} />
                    </View>
                  </PressableScale>
                  <ProgressBar value={sessionProgress(s)} height={10} color={theme.hero.on} trackColor={theme.hero.glass} label="Lesson progress" style={{ flex: 1 }} />
                  <Text variant="label" color={theme.hero.on} style={{ minWidth: 40, textAlign: 'right' }}>
                    {`${active.index + 1}/${active.exercises.length}`}
                  </Text>
                </View>
                {title ? (
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: theme.spacing.sm, paddingHorizontal: theme.spacing.sm, paddingBottom: theme.spacing.xs }}>
                    <Icon name="repeat" size={20} color={theme.hero.on} />
                    <Text variant="title" color={theme.hero.on} accessibilityRole="header" style={{ flexShrink: 1, flexGrow: 1 }}>
                      {title}
                    </Text>
                    {subtitle ? (
                      <HeroPill>
                        <Text variant="label" color={theme.hero.on}>
                          {subtitle}
                        </Text>
                      </HeroPill>
                    ) : null}
                  </View>
                ) : null}
              </HeroSurface>
            </View>
          )
        }
      >
        <View style={{ flex: 1 }}>
          <ScrollView style={{ flex: 1 }} scrollEnabled={scrollEnabled} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1, paddingHorizontal: theme.layout.gutter, paddingTop: theme.spacing.base, paddingBottom: theme.spacing.xl }}>
            <Animated.View key={ex.id} entering={reduce ? FadeIn.duration(120) : FadeInRight.duration(260)}>
              <ExerciseView exercise={ex} variant={theme.variant} locale={locale} locked={locked} onAnswer={onAnswer} result={result} />
            </Animated.View>
          </ScrollView>

          {inFeedback && result ? (
            <FeedbackSheet
              key={`fb-${active.index}`}
              kind={feedbackKind(result)}
              answer={answerText}
              explanation={sheetExplanation}
              continueLabel={isLast ? copy.finish : copy.continue}
              onContinue={() => dispatch({ type: 'next' })}
            >
              {answerText && !NO_SPEAK_ANSWER.has(ex.type) ? <AudioButton text={answerText} lang={locale} rate={effectiveRate(prefs.speechRate)} label={copy.audio.hearAnswer} variant="tonal" /> : null}
            </FeedbackSheet>
          ) : (
            <View style={{ paddingHorizontal: theme.layout.gutter, paddingTop: theme.spacing.md, paddingBottom: Math.max(insets.bottom, theme.spacing.base) + theme.spacing.xs, gap: theme.spacing.xs, backgroundColor: theme.colors.bar, borderTopWidth: 1, borderTopColor: theme.colors.border }}>
              <Button
                label={teaching ? copy.continue : copy.check}
                fullWidth
                size={kids ? 'lg' : 'md'}
                loading={grading}
                disabled={(!teaching && !answerNow) || locked || grading}
                onPress={check}
              />
              {allowDontKnow && !teaching && isScored(ex) ? <Button label={copy.dontKnow} variant="ghost" fullWidth disabled={grading} onPress={dontKnow} /> : null}
            </View>
          )}
        </View>

        <Dialog
          visible={confirm}
          title={leaveCopy.title}
          message={leaveCopy.body || undefined}
          onClose={() => setConfirm(false)}
          actions={[
            { label: leaveCopy.go, variant: 'ghost', onPress: leave },
            { label: leaveCopy.stay, onPress: () => setConfirm(false) },
          ]}
        />
      </Screen>
    </ScrollLockContext.Provider>
  );
}
