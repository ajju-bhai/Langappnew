/** Home screen recommendations. Pure TS. */
import type { Course, GoalTag, Lesson, Level, Unit } from '../../../core/content/types';
import { isPlayableUnit } from '../../../core/content/query';
import { isUnitCompleted, unitCompletion, unlockedFlags, type Progress, type UnlockOptions } from '../../../core/engine';

export interface UnitRecommendation {
  unit: Unit;
  level: Level;
  unlocked: boolean;
  goalMatch: boolean;
  /** 0..1 */
  completion: number;
  /** First lesson not completed yet. */
  nextLesson?: Lesson;
}

/**
 * Units to suggest to an adult learner. Goal units that match the profile goal come first (unlocked ones before locked),
 * then other goal units. Completed units are left out.
 */
export function goalRecommendations(course: Course, progress: Progress, goal: GoalTag | undefined, limit = 3, opts: UnlockOptions = {}): UnitRecommendation[] {
  const flags = unlockedFlags(course, progress, opts);
  const out: UnitRecommendation[] = [];
  let flat = 0;
  for (const level of course.levels) {
    for (const unit of level.units) {
      const idx = flat++;
      if (!isPlayableUnit(level, unit) || unit.kind !== 'goal' || isUnitCompleted(unit, progress, level.id)) continue;
      out.push({
        unit,
        level,
        unlocked: !!flags[idx],
        goalMatch: !!goal && unit.goalTags.includes(goal),
        completion: unitCompletion(unit, progress, level.id),
        nextLesson: unit.lessons.find((l) => !progress.completedLessons[l.id]),
      });
    }
  }
  const rank = (r: UnitRecommendation): number => (r.goalMatch ? (r.unlocked ? 0 : 1) : r.unlocked ? 2 : 3);
  return out
    .map((r, i) => ({ r, i }))
    .sort((a, b) => rank(a.r) - rank(b.r) || a.i - b.i)
    .slice(0, limit)
    .map((x) => x.r);
}

export interface GrammarPick {
  lesson: Lesson;
  unit: Unit;
  level: Level;
}

/** "This week's grammar" for teens: the next unfinished grammar lessons in unlocked units, in course order. */
export function weeklyGrammar(course: Course, progress: Progress, limit = 3, opts: UnlockOptions = {}): GrammarPick[] {
  const flags = unlockedFlags(course, progress, opts);
  const out: GrammarPick[] = [];
  let flat = 0;
  for (const level of course.levels) {
    for (const unit of level.units) {
      const idx = flat++;
      if (!flags[idx] || !isPlayableUnit(level, unit)) continue;
      for (const lesson of unit.lessons) {
        if (lesson.skill === 'grammar' && !progress.completedLessons[lesson.id] && out.length < limit) out.push({ lesson, unit, level });
      }
    }
  }
  return out;
}
