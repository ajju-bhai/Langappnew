/** Course browser models: level picker, unit cards, lesson rows. Pure TS, relative imports only. */
import type { Course, Level, Lesson, Unit } from '../../../core/content/types';
import { findLevel, flattenUnits, isPlayableUnit } from '../../../core/content/query';
import { testOutAvailability } from '../../../core/placement/testout';
import {
  continueLesson,
  isTestedOut,
  isUnitCompleted,
  lessonAccessInfo,
  unitAccuracy,
  unitCompletion,
  unlockedFlags,
  type LessonAccess,
  type Progress,
  type UnlockOptions,
  type UserProfile,
} from '../../../core/engine';

export interface LevelOption {
  value: string;
  /** Short code, e.g. "A2". */
  label: string;
  comingSoon: boolean;
}

export function levelOptions(course: Course): LevelOption[] {
  return course.levels.map((l) => ({ value: l.id, label: l.code, comingSoon: l.status !== 'available' || l.units.length === 0 }));
}

/** Level the course browser opens on: the level of the continue lesson, else the first available level, else the first level. */
export function defaultLevelId(course: Course, progress: Progress): string | undefined {
  const point = continueLesson(course, progress);
  if (point) return point.levelId;
  const firstAvailable = course.levels.find((l) => l.status === 'available' && l.units.length > 0);
  return (firstAvailable ?? course.levels[0])?.id;
}

export type UnitCardState = 'tested_out' | 'complete' | 'in_progress' | 'not_started' | 'locked' | 'coming_soon';

export interface UnitCard {
  unit: Unit;
  level: Level;
  /** Index in `flattenUnits(course)`. */
  flatIndex: number;
  state: UnitCardState;
  unlocked: boolean;
  /** 0..1 */
  completion: number;
  doneLessons: number;
  totalLessons: number;
  minutes: number;
  /** Average best accuracy of attempted lessons, 0..1. */
  accuracy: number;
  /** A locked, playable, not-yet-completed unit can be tested out. */
  canTestOut: boolean;
  /** Retry cooldown after a failed test-out, in ms (0 when allowed). */
  cooldownMs: number;
  testedOut: boolean;
}

/** Cards for the units of one level (coming_soon units included, greyed by the screen). */
export function buildUnitCards(course: Course, level: Level, progress: Progress, now: number, opts: UnlockOptions = {}): UnitCard[] {
  const flags = unlockedFlags(course, progress, opts);
  const all = flattenUnits(course);
  return level.units.map((unit) => {
    const flatIndex = all.findIndex((u) => u.id === unit.id);
    const playable = isPlayableUnit(level, unit);
    const unlocked = playable && !!flags[flatIndex];
    const done = unit.lessons.filter((l) => progress.completedLessons[l.id]).length;
    const completed = playable && isUnitCompleted(unit, progress, level.id);
    const testedOut = playable && isTestedOut(unit, progress, level.id);
    let state: UnitCardState;
    if (!playable) state = 'coming_soon';
    else if (testedOut && done < unit.lessons.length) state = 'tested_out';
    else if (completed) state = 'complete';
    else if (!unlocked) state = 'locked';
    else state = done > 0 ? 'in_progress' : 'not_started';
    const avail = playable ? testOutAvailability(progress.testOuts[unit.id], now, opts) : { allowed: true, remainingMs: 0 };
    return {
      unit,
      level,
      flatIndex,
      state,
      unlocked,
      completion: playable ? unitCompletion(unit, progress, level.id) : 0,
      doneLessons: done,
      totalLessons: unit.lessons.length,
      minutes: unit.lessons.reduce((s, l) => s + l.estMinutes, 0),
      accuracy: unitAccuracy(unit, progress),
      canTestOut: playable && (!unlocked || opts.testerMode === true) && !completed,
      cooldownMs: avail.allowed ? 0 : avail.remainingMs,
      testedOut,
    };
  });
}

/** Progress of a level 0..1 over its playable units (tested-out units count fully). */
export function levelCompletion(level: Level, progress: Progress): number {
  let total = 0;
  let done = 0;
  for (const u of level.units) {
    if (!isPlayableUnit(level, u)) continue;
    total += u.lessons.length;
    done += unitCompletion(u, progress, level.id) * u.lessons.length;
  }
  return total === 0 ? 0 : done / total;
}

export type LessonRowState = 'locked' | 'soft_locked' | 'available' | 'current' | 'done';

export interface LessonView {
  lesson: Lesson;
  /** 1-based position in the unit. */
  number: number;
  state: LessonRowState;
  access: LessonAccess;
  /** Best accuracy 0..1 for completed lessons. */
  score?: number;
  /** Unit this lesson builds on (set for soft-locked lessons). */
  buildsOn?: Unit;
}

/** Lesson rows for the unit detail screen. */
export function buildLessonViews(course: Course, unit: Unit, progress: Progress, profile: Pick<UserProfile, 'track' | 'parental'>, opts: UnlockOptions = {}): LessonView[] {
  const point = continueLesson(course, progress);
  const level = course.levels.find((l) => l.units.some((u) => u.id === unit.id));
  const testedOut = level ? isTestedOut(unit, progress, level.id) : false;
  return unit.lessons.map((lesson, i) => {
    const rec = progress.completedLessons[lesson.id];
    const info = lessonAccessInfo(course, lesson.id, progress, profile, opts);
    let state: LessonRowState;
    if (rec || testedOut) state = 'done';
    else if (info.access === 'blocked') state = 'locked';
    else if (info.access === 'soft_locked') state = 'soft_locked';
    else state = point?.lessonId === lesson.id ? 'current' : 'available';
    return { lesson, number: i + 1, state, access: info.access, score: rec?.accuracy, buildsOn: info.buildsOn };
  });
}

export function findLevelById(course: Course, id: string | undefined): Level | undefined {
  return id ? findLevel(course, id) : undefined;
}

/** "10 min" / "3 min" label for a retry cooldown. Rounds up so it never shows 0. */
export function cooldownLabel(ms: number): string {
  const min = Math.max(1, Math.ceil(ms / 60_000));
  return `${min} min`;
}

/** Route for a unit test-out or level skip (the player lives at /lesson/test/[scopeId]). */
export const testOutHref = (scopeId: string): string => `/lesson/test/${scopeId}`;
export const lessonHref = (lessonId: string): string => `/lesson/${lessonId}`;
export const writeHref = (exerciseId: string): string => `/write/${exerciseId}`;
export const unitHref = (unitId: string): string => `/learn/unit/${unitId}`;
