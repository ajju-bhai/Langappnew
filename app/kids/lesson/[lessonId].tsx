import React, { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { BackHandler, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { currentExercise, findLesson, initialSession, sessionProgress, sessionReducer, type Answer, type Lesson } from '@/core';
import { useCourse, useProgress, useSrs } from '@/state/hooks';
import { ChunkyButton, IconButton, ProgressBar } from '@/ui/components';
import { Illustration } from '@/ui/illustrations';
import { stopSpeaking } from '@/ui/speech';
import { useTheme } from '@/ui/theme';
import { ConfirmModal } from '@/ui/kids/ConfirmModal';
import { FeedbackSheet } from '@/ui/kids/FeedbackSheet';
import { CloseIcon } from '@/ui/kids/icons';
import { KidsExercise, isKidsExercise, type SubmitMeta } from '@/ui/kids/exercises';
import { useKidsSpeech } from '@/ui/kids/useKidsSpeech';

/** Lesson player: sessionReducer drives the exercises, kids components render them. */
export default function KidsLesson() {
  const t = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { lessonId } = useLocalSearchParams<{ lessonId: string }>();
  const info = useCourse();
  const { progress, recordLesson } = useProgress();
  const { addWords } = useSrs();
  const { say } = useKidsSpeech();

  // Only keep exercise types the kids UI can render (unknown/unsupported ones would otherwise be graded as wrong).
  const lesson: Lesson | undefined = useMemo(() => {
    const found = info && lessonId ? findLesson(info.course, lessonId) : undefined;
    return found ? { ...found, exercises: found.exercises.filter(isKidsExercise) } : undefined;
  }, [info, lessonId]);

  const [s, dispatch] = useReducer(sessionReducer, initialSession);
  const [retried, setRetried] = useState(false);
  const [confirmLeave, setConfirmLeave] = useState(false);
  const recorded = useRef(false);
  const prevBest = useRef<number>(0);

  // Start (once per lesson id).
  useEffect(() => {
    if (lesson && lesson.exercises.length > 0) {
      prevBest.current = progress.completedLessons[lesson.id]?.stars ?? 0;
      dispatch({ type: 'start', lesson });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesson?.id]);

  useEffect(() => () => stopSpeaking(), []);

  const leave = useCallback(() => {
    stopSpeaking();
    if (router.canGoBack()) router.back();
    else router.replace('/kids');
  }, [router]);

  // Android hardware back asks first instead of silently losing progress.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setConfirmLeave(true);
      return true;
    });
    return () => sub.remove();
  }, []);

  // On finish: record exactly once, seed SRS, hand over to the celebration screen.
  useEffect(() => {
    if (s.status !== 'finished' || recorded.current || !lesson) return;
    recorded.current = true;
    recordLesson(lesson.id, s.summary, lesson.words);
    addWords(lesson.words ?? []);
    router.replace({
      pathname: '/kids/complete',
      params: {
        lessonId: lesson.id,
        stars: String(s.summary.stars),
        xp: String(s.summary.xp),
        correct: String(s.summary.correct),
        total: String(s.summary.total),
        prevBest: String(prevBest.current),
      },
    });
  }, [s, lesson, recordLesson, addWords, router]);

  const onSubmit = useCallback((a: Answer, meta?: SubmitMeta) => {
    setRetried(meta?.retried ?? false);
    dispatch({ type: 'answer', answer: a });
  }, []);

  const onContinue = useCallback(() => {
    setRetried(false);
    dispatch({ type: 'next' });
  }, []);

  if (!info || !lesson || lesson.exercises.length === 0) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: t.spacing.lg, padding: t.spacing.lg, backgroundColor: t.colors.bg }}>
        <Illustration id="owl" size={160} />
        <Text style={{ fontFamily: t.fonts.headingBold, fontSize: t.text.title, color: t.colors.ink, textAlign: 'center' }}>Oops! This game is not ready yet.</Text>
        <ChunkyButton label="Back" onPress={leave} />
      </View>
    );
  }

  const ex = currentExercise(s);
  const active = s.status === 'active' ? s : undefined;
  const inFeedback = active?.phase === 'feedback';
  const correct = !!active?.lastResult?.correct;
  const title = !inFeedback ? '' : retried ? 'You found it!' : correct ? 'Great job!' : 'Try again!';

  return (
    <View style={{ flex: 1, backgroundColor: t.colors.bg, paddingTop: insets.top }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.spacing.sm, paddingHorizontal: t.spacing.md, paddingVertical: t.spacing.sm }}>
        <IconButton icon={<CloseIcon />} tone="secondary" accessibilityLabel="Close lesson" onPress={() => setConfirmLeave(true)} />
        <ProgressBar value={sessionProgress(s)} height={20} style={{ flex: 1 }} />
      </View>

      <View style={{ flex: 1 }}>{ex ? <KidsExercise key={ex.id} exercise={ex} onSubmit={onSubmit} /> : null}</View>

      {active && inFeedback ? <FeedbackSheet key={`fb-${active.index}`} correct={correct || retried} title={title} onContinue={onContinue} /> : null}

      <ConfirmModal
        visible={confirmLeave}
        title="Stop playing?"
        confirmLabel="Leave"
        cancelLabel="Keep playing"
        onShow={() => say('Do you want to stop playing?')}
        onCancel={() => setConfirmLeave(false)}
        onConfirm={() => {
          setConfirmLeave(false);
          leave();
        }}
      />
    </View>
  );
}
