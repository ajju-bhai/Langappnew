import type { Course, Level, Unit } from '../content/types';
import { flattenUnits, isPlayableUnit, levelIndexByCode, locateLesson, prerequisiteUnit } from '../content/query';
import type { LessonRecord, Progress, UserProfile } from './progress';
import { placementFor } from './progress';

export const UNLOCK_THRESHOLD = 0.8;

export type UnitState = 'tested_out' | 'complete' | 'in_progress' | 'not_started';
export type LessonAccess = 'open' | 'soft_locked' | 'blocked';

/** Options shared by the unlock helpers. Tester mode opens every playable unit and lesson (coming_soon content stays closed). */
export interface UnlockOptions {
  testerMode?: boolean;
}

/** True when the unit (or its whole level) was passed through a test-out. */
export function isTestedOut(unit: Unit, progress: Progress, levelId?: string): boolean {
  return progress.testOuts[unit.id]?.passed === true || (levelId !== undefined && progress.testOuts[levelId]?.passed === true);
}

/** Every lesson finished, or the unit was tested out. */
export function isUnitCompleted(unit: Unit, progress: Progress, levelId?: string): boolean {
  if (isTestedOut(unit, progress, levelId)) return true;
  return unit.lessons.length > 0 && unit.lessons.every((l) => progress.completedLessons[l.id] !== undefined);
}

/** Average best accuracy over the unit's attempted lessons (0 when none attempted). */
export function unitAccuracy(unit: Unit, progress: Progress): number {
  const recs = unit.lessons.map((l) => progress.completedLessons[l.id]).filter((r): r is LessonRecord => r !== undefined);
  return recs.length === 0 ? 0 : recs.reduce((s, r) => s + r.accuracy, 0) / recs.length;
}

/** Fraction of lessons completed in a unit, 0..1 (tested-out units count as 1). */
export function unitCompletion(unit: Unit, progress: Progress, levelId?: string): number {
  if (isTestedOut(unit, progress, levelId)) return 1;
  const done = unit.lessons.filter((l) => progress.completedLessons[l.id]).length;
  return unit.lessons.length ? done / unit.lessons.length : 0;
}

export function unitState(unit: Unit, progress: Progress, levelId?: string): UnitState {
  if (isTestedOut(unit, progress, levelId) && !unit.lessons.every((l) => progress.completedLessons[l.id])) return 'tested_out';
  if (isUnitCompleted(unit, progress, levelId)) return 'complete';
  return unit.lessons.some((l) => progress.completedLessons[l.id]) ? 'in_progress' : 'not_started';
}

/** Index (in course.levels) of the level the learner was placed at, or -1. */
export function placementLevelIndex(course: Course, progress: Progress): number {
  const p = placementFor(progress, course.id);
  return p ? levelIndexByCode(course, p.levelCode) : -1;
}

interface Meta {
  unit: Unit;
  level?: Level;
  levelIndex: number;
  firstInLevel: boolean;
}

function unlockFlags(metas: Meta[], progress: Progress, placementIdx: number): boolean[] {
  const flags: boolean[] = [];
  for (let i = 0; i < metas.length; i++) {
    const m = metas[i]!;
    const playable = m.level ? isPlayableUnit(m.level, m.unit) : m.unit.status === 'available' && m.unit.lessons.length > 0;
    if (!playable) {
      flags.push(false);
      continue;
    }
    let j = i - 1;
    while (j >= 0 && !(metas[j]!.level ? isPlayableUnit(metas[j]!.level!, metas[j]!.unit) : metas[j]!.unit.lessons.length > 0)) j--;
    if (j < 0) {
      flags.push(true);
      continue;
    }
    if (m.levelIndex >= 0 && placementIdx >= 0 && (m.levelIndex < placementIdx || (m.firstInLevel && m.levelIndex <= placementIdx))) {
      flags.push(true);
      continue;
    }
    const prev = metas[j]!;
    const prevDone = isUnitCompleted(prev.unit, progress, prev.level?.id) || unitAccuracy(prev.unit, progress) >= UNLOCK_THRESHOLD;
    flags.push(flags[j]! && prevDone);
  }
  return flags;
}

function metasForCourse(course: Course): Meta[] {
  const metas: Meta[] = [];
  course.levels.forEach((level, levelIndex) => level.units.forEach((unit, k) => metas.push({ unit, level, levelIndex, firstInLevel: k === 0 })));
  return metas;
}

/**
 * Unlock flags aligned with `flattenUnits(course)`.
 * Unit N is open when it is the first playable unit, OR the previous playable unit is complete / tested out
 * (or its average accuracy is >= 80%) and itself open, OR it sits below the placed level, OR it is the first unit of the placed level.
 * coming_soon units are never open.
 */
export function unlockedFlags(course: Course, progress: Progress, opts: UnlockOptions = {}): boolean[] {
  if (opts.testerMode) return metasForCourse(course).map((m) => (m.level ? isPlayableUnit(m.level, m.unit) : m.unit.status === 'available' && m.unit.lessons.length > 0));
  return unlockFlags(metasForCourse(course), progress, placementLevelIndex(course, progress));
}

export function isUnitUnlockedInCourse(course: Course, unitId: string, progress: Progress, opts: UnlockOptions = {}): boolean {
  const i = flattenUnits(course).findIndex((u) => u.id === unitId);
  return i >= 0 && unlockedFlags(course, progress, opts)[i] === true;
}

/** Plain-array form (no levels, no placement). Kept for callers that only have a unit list. */
export function isUnitUnlocked(units: readonly Unit[], unitIndex: number, progress: Progress): boolean {
  if (unitIndex < 0 || unitIndex >= units.length) return false;
  const metas: Meta[] = units.map((unit, i) => ({ unit, levelIndex: -1, firstInLevel: i === 0 }));
  return unlockFlags(metas, progress, -1)[unitIndex] === true;
}
export const unlocked = isUnitUnlocked;

/**
 * How a lesson may be opened.
 *  open        : its unit is unlocked
 *  soft_locked : prerequisites unmet but the learner may start anyway (teen/adult; kids when `parental.allowFreeBrowse`).
 *                Show "This lesson builds on <prerequisiteUnit>".
 *  blocked     : kids without permission, coming_soon content, or unknown lesson
 */
export function lessonAccess(course: Course, lessonId: string, progress: Progress, profile: Pick<UserProfile, 'track' | 'parental'>, opts: UnlockOptions = {}): LessonAccess {
  const loc = locateLesson(course, lessonId);
  if (!loc || !isPlayableUnit(loc.level, loc.unit)) return 'blocked';
  if (opts.testerMode) return 'open';
  if (unlockedFlags(course, progress)[loc.unitIndex]) return 'open';
  if (profile.track === 'kids' && !profile.parental?.allowFreeBrowse) return 'blocked';
  return 'soft_locked';
}

/** Access plus the unit it builds on (for the soft-lock sheet). */
export function lessonAccessInfo(course: Course, lessonId: string, progress: Progress, profile: Pick<UserProfile, 'track' | 'parental'>, opts: UnlockOptions = {}): { access: LessonAccess; buildsOn?: Unit } {
  const access = lessonAccess(course, lessonId, progress, profile, opts);
  const loc = locateLesson(course, lessonId);
  return access === 'soft_locked' && loc ? { access, buildsOn: prerequisiteUnit(course, loc.unit.id) } : { access };
}

export interface ContinuePoint {
  levelId: string;
  unitId: string;
  lessonId: string;
  /** Index within `flattenUnits(course)`. */
  unitIndex: number;
}

/**
 * First unfinished lesson in an unlocked unit, scanning from the placed level (or the start).
 * Tested-out units are skipped. Undefined when everything available is finished.
 */
export function continueLesson(course: Course, progress: Progress): ContinuePoint | undefined {
  const flags = unlockedFlags(course, progress);
  const placed = placementLevelIndex(course, progress);
  let unitIndex = 0;
  for (let li = 0; li < course.levels.length; li++) {
    const level = course.levels[li]!;
    for (const unit of level.units) {
      if (li >= Math.max(0, placed) && flags[unitIndex] && isPlayableUnit(level, unit) && !isTestedOut(unit, progress, level.id)) {
        const lesson = unit.lessons.find((l) => !progress.completedLessons[l.id]);
        if (lesson) return { levelId: level.id, unitId: unit.id, lessonId: lesson.id, unitIndex };
      }
      unitIndex++;
    }
  }
  return undefined;
}

/** Legacy array form of `continueLesson`. */
export function nextLesson(units: readonly Unit[], progress: Progress): { unitIndex: number; lessonId: string } | undefined {
  for (let i = 0; i < units.length; i++) {
    if (!isUnitUnlocked(units, i, progress)) break;
    const l = units[i]!.lessons.find((x) => !progress.completedLessons[x.id]);
    if (l) return { unitIndex: i, lessonId: l.id };
  }
  return undefined;
}

/** Level with all of its units tested out or complete. */
export function isLevelCompleted(level: Level, progress: Progress): boolean {
  return level.units.length > 0 && level.units.every((u) => isUnitCompleted(u, progress, level.id));
}

