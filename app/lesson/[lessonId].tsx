import React, { useCallback, useMemo, useRef } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { findLesson, isKnownExercise, lessonXpAwarded, type SessionSummary } from '@/core';
import { Button, EmptyState, Screen } from '@/components';
import { LessonPlayer } from '@/exercises';
import { copy } from '@/exercises/copy';
import type { FinishInfo } from '@/exercises/types';
import { mistakeIds } from '@/exercises/logic/flow';
import { useActiveProfile, useCourse, useProgress, useSrs } from '@/state/hooks';

/** Plays one lesson. The track variant (kids / pro) comes from the active profile's theme. */
export default function LessonRoute() {
  const router = useRouter();
  const { lessonId } = useLocalSearchParams<{ lessonId: string }>();
  const info = useCourse();
  const profile = useActiveProfile();
  const { progress, recordLesson, streakNow } = useProgress();
  const { addWords } = useSrs();
  const prevBest = useRef<number>(progress.completedLessons[lessonId ?? '']?.stars ?? 0);

  const lesson = useMemo(() => (info && lessonId ? findLesson(info.course, lessonId) : undefined), [info, lessonId]);
  const playable = !!lesson && lesson.exercises.some(isKnownExercise);

  const leave = useCallback(() => {
    if (router.canGoBack()) router.back();
    else router.replace(profile?.track === 'kids' ? '/kids' : '/learn');
  }, [router, profile?.track]);

  const onFinish = useCallback(
    (summary: SessionSummary, fin: FinishInfo) => {
      if (!lesson) return;
      // Read before recording: replays of a 3-star lesson pay half, and the results screen celebrates streak milestones.
      const xp = lessonXpAwarded(summary.xp, progress.completedLessons[lesson.id]);
      const prevStreak = streakNow;
      recordLesson(lesson.id, summary, lesson.words ?? [], fin.minutes);
      if (lesson.words?.length) addWords(lesson.words);
      router.replace({
        pathname: '/lesson/results',
        params: {
          lessonId: lesson.id,
          stars: String(summary.stars),
          xp: String(xp),
          accuracy: String(summary.accuracy),
          correct: String(summary.correct),
          total: String(summary.total),
          prevBest: String(prevBest.current),
          prevStreak: String(prevStreak),
          mistakes: mistakeIds(summary.entries).join(','),
        },
      });
    },
    [lesson, recordLesson, addWords, router, progress.completedLessons, streakNow],
  );

  if (!lesson || !playable) {
    return (
      <Screen>
        <EmptyState icon="book" title={copy.notReady.title} message={copy.notReady.body} actionLabel={copy.notReady.back} onAction={leave} />
      </Screen>
    );
  }
  return <LessonPlayer key={lesson.id} lesson={lesson} mode="lesson" onFinish={onFinish} onClose={leave} />;
}
