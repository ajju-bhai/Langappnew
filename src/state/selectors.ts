/** Pure selectors over Progress / SrsCard / Course. No React: unit-tested in tests/selectors.test.ts. */
import type { Course, Level, Lesson, Skill, Unit } from '../core/content/types';
import { SKILLS } from '../core/content/types';
import { findLevel, isPlayableUnit, locateLesson } from '../core/content/query';
import { glossaryEntry } from '../core/content/query';
import type { GlossaryEntry } from '../core/content/types';
import { continueLesson, currentStreak, isTestedOut, localDay, placementLevelIndex, streakStatus, unitCompletion, type Parental, type Progress, type StreakStatus, type UserProfile } from '../core/engine';
import { courseDueCards, metWords } from '../core/play/words';
import { dueCards, type SrsCard } from '../core/srs';

export function streak(progress: Progress, now: number, tzOffsetMinutes: number): number {
  return currentStreak(progress, now, tzOffsetMinutes);
}

export interface DayStats {
  xp: number;
  minutes: number;
  lessons: number;
}

export function todayStats(progress: Progress, now: number, tzOffsetMinutes: number): DayStats {
  const a = progress.activity[String(localDay(now, tzOffsetMinutes))];
  return a ? { xp: a.xp, minutes: a.minutes, lessons: a.lessons } : { xp: 0, minutes: 0, lessons: 0 };
}
export const todayMinutes = (p: Progress, now: number, tz: number): number => todayStats(p, now, tz).minutes;
export const todayXp = (p: Progress, now: number, tz: number): number => todayStats(p, now, tz).xp;

export interface ActivityPoint extends DayStats {
  /** Epoch-day index (see localDay). */
  day: number;
  /** 0 = Sunday ... 6 = Saturday. */
  weekday: number;
  isToday: boolean;
}

/** The last 7 local days, oldest first, with real activity (zeros for days without lessons). */
export function last7Days(progress: Progress, now: number, tzOffsetMinutes: number): ActivityPoint[] {
  const today = localDay(now, tzOffsetMinutes);
  const out: ActivityPoint[] = [];
  for (let d = today - 6; d <= today; d++) {
    const a = progress.activity[String(d)];
    out.push({ day: d, weekday: (((d + 4) % 7) + 7) % 7, xp: a?.xp ?? 0, minutes: a?.minutes ?? 0, lessons: a?.lessons ?? 0, isToday: d === today });
  }
  return out;
}

export function weekTotals(progress: Progress, now: number, tz: number): DayStats {
  return last7Days(progress, now, tz).reduce((s, d) => ({ xp: s.xp + d.xp, minutes: s.minutes + d.minutes, lessons: s.lessons + d.lessons }), { xp: 0, minutes: 0, lessons: 0 });
}

/** Today's minutes against the daily goal (profile.dailyMinutes, default 10). */
export function dailyGoal(progress: Progress, profile: Pick<UserProfile, 'dailyMinutes'>, now: number, tz: number): { minutes: number; goal: number; ratio: number; reached: boolean } {
  const goal = Math.max(1, profile.dailyMinutes ?? 10);
  const minutes = todayMinutes(progress, now, tz);
  return { minutes, goal, ratio: Math.min(1, minutes / goal), reached: minutes >= goal };
}

/** Kids daily limit set by a parent: remaining minutes (null = no limit) and whether it is used up. */
export function dailyLimit(progress: Progress, parental: Pick<Parental, 'dailyLimitMinutes'> | undefined, now: number, tz: number): { limit: number | null; used: number; remaining: number | null; reached: boolean } {
  const limit = parental?.dailyLimitMinutes ?? null;
  const used = todayMinutes(progress, now, tz);
  if (limit === null) return { limit, used, remaining: null, reached: false };
  return { limit, used, remaining: Math.max(0, limit - used), reached: used >= limit };
}

interface SkillLesson {
  lesson: Lesson;
  unit: Unit;
  level: Level;
  levelIndex: number;
}

function lessonsBySkill(course: Course): Map<Skill, SkillLesson[]> {
  const map = new Map<Skill, SkillLesson[]>();
  course.levels.forEach((level, levelIndex) => {
    for (const unit of level.units) {
      if (!isPlayableUnit(level, unit)) continue;
      for (const lesson of unit.lessons) map.set(lesson.skill, [...(map.get(lesson.skill) ?? []), { lesson, unit, level, levelIndex }]);
    }
  });
  return map;
}

/**
 * Mastery per skill, 0..100. For each skill: sum of the best accuracy of completed lessons (a tested-out unit counts
 * its test score for every lesson) divided by the number of lessons of that skill in the levels the learner has reached
 * (up to the highest level with any activity, or the placed level). Skills with no lessons are 0.
 */
export function skillMastery(course: Course, progress: Progress): Record<Skill, number> {
  const by = lessonsBySkill(course);
  let reached = Math.max(0, placementLevelIndex(course, progress));
  course.levels.forEach((level, li) => {
    for (const unit of level.units) {
      if (unit.lessons.some((l) => progress.completedLessons[l.id]) || isTestedOut(unit, progress, level.id)) reached = Math.max(reached, li);
    }
  });
  const out = {} as Record<Skill, number>;
  for (const skill of SKILLS) {
    const list = (by.get(skill) ?? []).filter((x) => x.levelIndex <= reached);
    if (list.length === 0) {
      out[skill] = 0;
      continue;
    }
    let sum = 0;
    for (const { lesson, unit, level } of list) {
      const rec = progress.completedLessons[lesson.id];
      if (rec) sum += rec.accuracy;
      else if (isTestedOut(unit, progress, level.id)) sum += progress.testOuts[unit.id]?.score ?? progress.testOuts[level.id]?.score ?? 1;
    }
    out[skill] = Math.round((sum / list.length) * 100);
  }
  return out;
}

export function dueReviewCount(cards: readonly SrsCard[], now: number): number {
  return dueCards(cards, now).length;
}

/** Review cards of this course due now (cards of the learner's other languages are not counted). */
export function courseDueCount(cards: readonly SrsCard[], course: Course, now: number): number {
  return courseDueCards(cards, course, now).length;
}

/** Words of this course the learner has met and passed. */
export function courseWordsCount(course: Course, progress: Progress): number {
  return metWords(course, progress).length;
}

/** Streak now: days, practised today, freezes held / about to be used, best ever. */
export function streakInfo(progress: Progress, now: number, tzOffsetMinutes: number): StreakStatus {
  return streakStatus(progress, now, tzOffsetMinutes);
}

/** Number of distinct words/phrases the learner has met and passed (all languages; prefer `courseWordsCount`). */
export function wordsKnownCount(progress: Progress): number {
  return progress.wordsKnown.length;
}

export interface ContinueInfo {
  level: Level;
  unit: Unit;
  lesson: Lesson;
  unitIndex: number;
  /** Position of the lesson in its unit, 1-based, and the unit's lesson count. */
  lessonNumber: number;
  lessonCount: number;
}

/** The lesson the "Continue" button should open (undefined when everything available is done). */
export function continueInfo(course: Course, progress: Progress): ContinueInfo | undefined {
  const point = continueLesson(course, progress);
  if (!point) return undefined;
  const loc = locateLesson(course, point.lessonId);
  if (!loc) return undefined;
  return { level: loc.level, unit: loc.unit, lesson: loc.lesson, unitIndex: loc.unitIndex, lessonNumber: loc.lessonIndex + 1, lessonCount: loc.unit.lessons.length };
}

/** Share of lessons completed in a level (tested-out units count fully). */
export function levelProgress(course: Course, levelIdOrCode: string, progress: Progress): { done: number; total: number; pct: number } {
  const level = findLevel(course, levelIdOrCode);
  if (!level) return { done: 0, total: 0, pct: 0 };
  let done = 0;
  let total = 0;
  for (const u of level.units) {
    if (!isPlayableUnit(level, u)) continue;
    total += u.lessons.length;
    done += unitCompletion(u, progress, level.id) * u.lessons.length;
  }
  return { done: Math.round(done), total, pct: total === 0 ? 0 : Math.round((done / total) * 100) };
}

/** Glossary entry for an SRS card id (the word itself), for review cards that show a meaning. */
export function cardGlossary(course: Course, cardId: string): GlossaryEntry | undefined {
  return glossaryEntry(course, cardId);
}
