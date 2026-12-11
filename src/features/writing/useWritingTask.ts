import { useMemo } from 'react';
import { type EssayExercise, type GuidedWritingExercise } from '@/core';
import { findExercise } from '@/exercises/logic/find';
import { useCourse } from '@/state/hooks';

export type WritingExercise = GuidedWritingExercise | EssayExercise;

/** Resolve a guided_writing / essay exercise (and the course language) from its id. */
export function useWritingTask(exerciseId: string | undefined): { exercise?: WritingExercise; lang: string; lessonTitle?: string } {
  const info = useCourse();
  return useMemo(() => {
    const loc = info && exerciseId ? findExercise(info.course, exerciseId) : undefined;
    const ex = loc?.exercise;
    const exercise = ex && (ex.type === 'guided_writing' || ex.type === 'essay') ? ex : undefined;
    return { exercise, lang: info?.course.targetLang ?? 'en', lessonTitle: loc?.lesson.title };
  }, [info, exerciseId]);
}
