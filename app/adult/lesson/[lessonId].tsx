import React, { useEffect, useReducer, useRef, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  answer as makeAnswer,
  currentExercise,
  findLesson,
  initialSession,
  sessionProgress,
  sessionReducer,
  type Answer,
  type Lesson,
} from '@/core';
import { useCourse } from '@/state/hooks';
import { stopSpeaking } from '@/ui/speech';
import { Button, ProgressBar } from '@/ui/components';
import { useTheme } from '@/ui/theme';
import { BackIcon, CheckIcon, CloseIcon } from '@/ui/adult/icons';
import { XpPill } from '@/ui/adult/kit';
import { ExerciseView } from '@/ui/adult/exercises';

function exitToHome(router: ReturnType<typeof useRouter>) {
  stopSpeaking();
  if (router.canGoBack()) router.back();
  else router.replace('/adult');
}

export default function LessonRoute() {
  const { lessonId } = useLocalSearchParams<{ lessonId: string }>();
  const info = useCourse();
  const router = useRouter();
  const t = useTheme();
  const lesson = info && lessonId ? findLesson(info.course, String(lessonId)) : undefined;
  if (!info || !lesson) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: t.colors.bg, padding: t.spacing.lg, justifyContent: 'center', gap: t.spacing.md }}>
        <Text style={{ fontFamily: t.fonts.heading, fontSize: t.text.title, color: t.colors.ink }}>Lesson not found</Text>
        <Button label="Back to lessons" onPress={() => router.replace('/adult')} />
      </SafeAreaView>
    );
  }
  return <Player key={lesson.id} lesson={lesson} locale={info.ttsLocale} />;
}

function Player({ lesson, locale }: { lesson: Lesson; locale: string }) {
  const t = useTheme();
  const router = useRouter();
  const [s, dispatch] = useReducer(sessionReducer, initialSession, () => sessionReducer(initialSession, { type: 'start', lesson }));
  const [cur, setCur] = useState<{ id: string; a: Answer | null }>({ id: '', a: null });
  const [trId, setTrId] = useState<string | null>(null);
  const scrollRef = useRef<ScrollView>(null);
  const ex = currentExercise(s);

  // Per-exercise UI state is keyed by exercise id so it resets without effects.
  const current = ex && cur.id === ex.id ? cur.a : null;
  const showTr = !!ex && trId === ex.id;

  // Finished -> summary screen (which records the lesson once).
  useEffect(() => {
    if (s.status === 'finished') {
      stopSpeaking();
      router.replace({ pathname: `/adult/complete`, params: { lessonId: lesson.id, summary: JSON.stringify(s.summary) } });
    }
  }, [s, lesson.id, router]);

  if (s.status !== 'active' || !ex) return <View style={{ flex: 1, backgroundColor: t.colors.bg }} />;

  const feedback = s.phase === 'feedback';
  const result = s.lastResult;
  const isGrammar = ex.type === 'grammar_note';
  const isTrace = ex.type === 'letter_trace';
  const xpSoFar = s.answered.filter((a) => a.scored && a.correct).length * 10;
  const canCheck = isGrammar || isTrace || current !== null;

  const onBack = () => {
    if (s.answered.length === 0) return exitToHome(router);
    Alert.alert('Leave this lesson?', 'Your progress in this lesson will not be saved.', [
      { text: 'Keep going', style: 'cancel' },
      { text: 'Leave', style: 'destructive', onPress: () => exitToHome(router) },
    ]);
  };

  const onCheck = () => {
    if (isGrammar) {
      dispatch({ type: 'answer', answer: makeAnswer.ack() });
      dispatch({ type: 'next' });
      return;
    }
    const a = isTrace ? makeAnswer.trace(1) : current;
    if (a) dispatch({ type: 'answer', answer: a });
  };

  const ok = !!result?.correct;
  const sheetBg = ok ? '#dcfce7' : '#fee2e2';
  const sheetInk = ok ? '#14532d' : '#7f1d1d';
  const explanation = ex.type === 'multiple_choice' && !ok ? ex.explanation : undefined;
  const title = result?.near ? 'Watch the spelling' : ok ? 'Correct' : 'Not quite';

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.colors.bg }} edges={['top', 'bottom']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 8, paddingTop: 4 }}>
          <Pressable accessibilityRole="button" accessibilityLabel="Leave lesson" onPress={onBack} hitSlop={8} style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}>
            <BackIcon size={26} color={t.colors.ink} />
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text numberOfLines={1} style={{ fontFamily: t.fonts.heading, fontSize: t.text.body + 1, color: t.colors.ink }}>{lesson.title}</Text>
            <Text style={{ fontFamily: t.fonts.body, fontSize: t.text.caption, color: t.colors.inkMuted }}>{`Step ${s.index + 1} of ${s.exercises.length}`}</Text>
          </View>
          <XpPill xp={xpSoFar} />
        </View>
        <ProgressBar value={sessionProgress(s)} color={t.colors.primary} style={{ marginHorizontal: t.spacing.md, marginTop: 6, marginBottom: 4 }} />

        <ScrollView
          ref={scrollRef}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ padding: t.spacing.md, paddingBottom: 220 }}
          onContentSizeChange={() => {
            if (ex.type === 'conversation_scenario') scrollRef.current?.scrollToEnd({ animated: true });
          }}
        >
          <ExerciseView key={ex.id} exercise={ex} locale={locale} locked={feedback} onAnswer={(a) => setCur({ id: ex.id, a })} result={result} />
          {ex.translation ? (
            <View style={{ marginTop: t.spacing.md }}>
              <Pressable accessibilityRole="button" accessibilityLabel={showTr ? 'Hide translation' : 'Show translation'} onPress={() => setTrId(showTr ? null : ex.id)} style={{ minHeight: 44, justifyContent: 'center' }}>
                <Text style={{ fontFamily: t.fonts.bodyMedium, fontSize: t.text.caption + 1, color: t.colors.primary }}>{showTr ? 'Hide translation' : 'Show translation'}</Text>
              </Pressable>
              {showTr ? <Text style={{ fontFamily: t.fonts.body, fontSize: t.text.body, color: t.colors.inkMuted }}>{ex.translation}</Text> : null}
            </View>
          ) : null}
        </ScrollView>

        <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}>
          {feedback && !isGrammar && result ? (
            <View accessibilityLiveRegion="polite" style={{ backgroundColor: sheetBg, padding: t.spacing.md, paddingBottom: t.spacing.lg, borderTopLeftRadius: t.radius.lg, borderTopRightRadius: t.radius.lg, gap: 6 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                {ok ? <CheckIcon size={22} color={sheetInk} /> : <CloseIcon size={22} color={sheetInk} />}
                <Text style={{ fontFamily: t.fonts.heading, fontSize: t.text.title - 2, color: sheetInk }}>{title}</Text>
              </View>
              <Text style={{ fontFamily: t.fonts.bodyMedium, fontSize: t.text.body, color: sheetInk }}>{result.feedback}</Text>
              {!ok && result.correctAnswer ? <Text style={{ fontFamily: t.fonts.bodyBold, fontSize: t.text.body, color: sheetInk }}>{`Correct answer: ${result.correctAnswer}`}</Text> : null}
              {explanation && !result.feedback.includes(explanation) ? <Text style={{ fontFamily: t.fonts.body, fontSize: t.text.caption + 1, color: sheetInk }}>{explanation}</Text> : null}
              <Button label="Continue" onPress={() => dispatch({ type: 'next' })} style={{ marginTop: 8, backgroundColor: ok ? t.colors.success : t.colors.danger }} />
            </View>
          ) : (
            <View style={{ padding: t.spacing.md, backgroundColor: t.colors.bg }}>
              <Button label={isGrammar ? 'Got it' : isTrace ? 'Continue' : 'Check'} onPress={onCheck} disabled={!canCheck} />
            </View>
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
