/** Fix mistakes: the learner's recent wrong answers, replayed as a short lesson. Pure TS. */
import type { Course, Exercise } from '../content/types';
import { flattenLessons } from '../content/query';
import { isAutoGradable } from '../engine/grade';
import type { SessionSummary } from '../engine/session';
import { rngFrom, shuffleWith } from './random';

/** Mistakes kept per learner (newest first). */
export const MAX_MISTAKES = 80;
/** Exercises in one Fix mistakes session. */
export const MISTAKES_QUIZ_SIZE = 10;

/** Keep the newest `max` mistakes (ties broken by id so the result is stable). */
export function trimMistakes(m: Record<string, number>, max: number = MAX_MISTAKES): Record<string, number> {
  const entries = Object.entries(m);
  if (entries.length <= max) return m;
  entries.sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
  return Object.fromEntries(entries.slice(0, max));
}

const exerciseIndex = new WeakMap<Course, Map<string, Exercise>>();

/** Every exercise of a course by id (cached per course object). */
export function courseExercises(course: Course): Map<string, Exercise> {
  let map = exerciseIndex.get(course);
  if (!map) {
    map = new Map();
    for (const l of flattenLessons(course)) for (const ex of l.exercises) map.set(ex.id, ex);
    exerciseIndex.set(course, map);
  }
  return map;
}

/** Exercises that can be replayed in Fix mistakes: auto-gradable, no speaking or writing. */
export function isFixable(ex: Exercise): boolean {
  return isAutoGradable(ex) && ex.type !== 'speak_word' && ex.type !== 'speak_sentence';
}

/** This course's mistakes that can be replayed, newest first. */
export function courseMistakes(course: Course, progress: { mistakes?: Record<string, number> }): Exercise[] {
  const all = courseExercises(course);
  return Object.entries(progress.mistakes ?? {})
    .sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0))
    .map(([id]) => all.get(id))
    .filter((ex): ex is Exercise => !!ex && isFixable(ex));
}

/** How many mistakes there are to fix in this course. */
export function courseMistakeCount(course: Course, progress: { mistakes?: Record<string, number> }): number {
  return courseMistakes(course, progress).length;
}

/**
 * A short lesson of up to `max` recent mistakes in this course (like `testOutQuiz`), shuffled by `seed`.
 * Play it with `startSession(quiz, { mode: 'lesson' })`; an empty `exercises` list means nothing to fix.
 */
export function mistakesQuiz(course: Course, progress: { mistakes?: Record<string, number> }, max: number = MISTAKES_QUIZ_SIZE, seed = 1): { id: string; exercises: Exercise[] } {
  const picked = courseMistakes(course, progress).slice(0, Math.max(0, max));
  return { id: `mistakes:${course.id}`, exercises: shuffleWith(picked, rngFrom(seed)) };
}

/** Exercise ids answered right in a finished session (they leave the mistakes list). */
export function fixedIds(summary: Pick<SessionSummary, 'entries'>): string[] {
  return Array.from(new Set((summary.entries ?? []).filter((e) => e.scored && e.correct).map((e) => e.exerciseId)));
}
