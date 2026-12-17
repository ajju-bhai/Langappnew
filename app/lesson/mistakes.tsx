import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Redirect, useRouter } from 'expo-router';
import { courseMistakeCount, fixedIds, mistakesQuiz, type Exercise, type SessionSummary } from '@/core';
import { AppBar, EmptyState, Screen } from '@/components';
import { LessonPlayer, ResultsView } from '@/exercises';
import { describeExercise, mistakeIds } from '@/exercises/logic/flow';
import type { FinishInfo } from '@/exercises/types';
import { wordsCopy } from '@/features/play/copy';
import { useActiveProfile, useCourse, usePractice, useProgress } from '@/state/hooks';

type Done = { summary: SessionSummary; xp: number; fixed: number };

const newSeed = () => Math.floor(Math.random() * 2 ** 31);

/**
 * Fix mistakes (teens and adults): up to 10 recent wrong answers in this course, replayed as a short lesson.
 * Answers that come out right leave the list. Shows its own results (no sticker, no next lesson).
 */
export default function MistakesRoute() {
  const router = useRouter();
  const info = useCourse();
  const profile = useActiveProfile();
  const { progress, streakNow } = useProgress();
  const practice = usePractice();
  const [round, setRound] = useState(0);
  const [done, setDone] = useState<Done | null>(null);
  const saved = useRef(false);
  const course = info?.course;

  // The quiz is fixed for a round, so answering does not reshuffle it as the list shrinks.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const quiz = useMemo(() => (course ? mistakesQuiz(course, progress, 10, newSeed()) : { id: 'mistakes', exercises: [] as Exercise[] }), [course, round]);

  const leave = useCallback(() => {
    if (router.canGoBack()) router.back();
    else router.replace('/learn/practice');
  }, [router]);

  const onFinish = useCallback(
    (summary: SessionSummary, fin: FinishInfo) => {
      if (saved.current) return;
      saved.current = true;
      const ids = fixedIds(summary);
      const xp = practice.save('mistakes', summary.xp, fin.minutes, { fixedIds: ids });
      setDone({ summary, xp, fixed: ids.length });
    },
    [practice],
  );

  if (profile?.track === 'kids') return <Redirect href="/kids" />;

  if (done && course) {
    const left = courseMistakeCount(course, progress);
    const still = mistakeIds(done.summary.entries)
      .map((id) => {
        const ex = quiz.exercises.find((e) => e.id === id);
        return ex ? { id, ...describeExercise(ex) } : undefined;
      })
      .filter((m): m is { id: string; prompt: string; answer: string } => !!m);
    const again = () => {
      saved.current = false;
      setDone(null);
      setRound((r) => r + 1);
    };
    return (
      <ResultsView
        title={wordsCopy.mistakesTitle}
        accuracy={done.summary.accuracy}
        stars={done.summary.stars}
        xp={done.xp}
        correct={done.summary.correct}
        total={done.summary.total}
        mistakes={still}
        streak={streakNow}
        banner={{ tone: done.fixed > 0 ? 'success' : 'warning', title: wordsCopy.fixed(done.fixed), message: wordsCopy.stillToFix(left) }}
        primary={left > 0 ? { label: wordsCopy.fixMore, onPress: again } : { label: wordsCopy.backToPractice, onPress: leave }}
        secondary={left > 0 ? { label: wordsCopy.backToPractice, onPress: leave } : undefined}
      />
    );
  }

  if (!course || quiz.exercises.length === 0) {
    return (
      <Screen appBar={<AppBar title={wordsCopy.mistakesTitle} onBack={leave} />}>
        <EmptyState icon="check-circle" title={wordsCopy.mistakesEmptyTitle} message={wordsCopy.mistakesEmptyBody} actionLabel={wordsCopy.backToPractice} onAction={leave} />
      </Screen>
    );
  }

  return <LessonPlayer key={`${quiz.id}:${round}`} lesson={quiz} mode="lesson" onFinish={onFinish} onClose={leave} title={wordsCopy.mistakesTitle} subtitle={wordsCopy.toFix(quiz.exercises.length)} />;
}
