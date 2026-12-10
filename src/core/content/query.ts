import type { Course, GlossaryEntry, Level, Lesson, Unit } from './types';

export interface LessonLocation {
  level: Level;
  unit: Unit;
  lesson: Lesson;
  levelIndex: number;
  /** Index of the unit within `flattenUnits(course)`. */
  unitIndex: number;
  lessonIndex: number;
}

/** All units of all levels in course order (including coming_soon units). */
export function flattenUnits(course: Course): Unit[] {
  return course.levels.flatMap((l) => l.units);
}

export function flattenLessons(course: Course): Lesson[] {
  return flattenUnits(course).flatMap((u) => u.lessons);
}

export function findLesson(course: Course, lessonId: string): Lesson | undefined {
  for (const l of course.levels) for (const u of l.units) for (const s of u.lessons) if (s.id === lessonId) return s;
  return undefined;
}

export function findUnit(course: Course, unitId: string): Unit | undefined {
  for (const l of course.levels) for (const u of l.units) if (u.id === unitId) return u;
  return undefined;
}

/** Find a level by id ('en-kids.k1') or by code ('K1'). */
export function findLevel(course: Course, idOrCode: string): Level | undefined {
  return course.levels.find((l) => l.id === idOrCode) ?? course.levels.find((l) => l.code === idOrCode);
}

export function levelIndexByCode(course: Course, code: string): number {
  return course.levels.findIndex((l) => l.code === code);
}

export function levelOfUnit(course: Course, unitId: string): Level | undefined {
  return course.levels.find((l) => l.units.some((u) => u.id === unitId));
}

export function unitOfLesson(course: Course, lessonId: string): Unit | undefined {
  return flattenUnits(course).find((u) => u.lessons.some((s) => s.id === lessonId));
}

export function locateLesson(course: Course, lessonId: string): LessonLocation | undefined {
  let unitIndex = 0;
  for (let li = 0; li < course.levels.length; li++) {
    const level = course.levels[li]!;
    for (const unit of level.units) {
      const lessonIndex = unit.lessons.findIndex((s) => s.id === lessonId);
      if (lessonIndex >= 0) return { level, unit, lesson: unit.lessons[lessonIndex]!, levelIndex: li, unitIndex, lessonIndex };
      unitIndex++;
    }
  }
  return undefined;
}

/** A unit a learner can actually open: available, with at least one lesson, inside an available level. */
export function isPlayableUnit(level: Level, unit: Unit): boolean {
  return level.status === 'available' && unit.status === 'available' && unit.lessons.length > 0;
}

/** Playable units in order, each with its level and flattened index. */
export function playableUnits(course: Course): Array<{ level: Level; unit: Unit; levelIndex: number; unitIndex: number }> {
  const out: Array<{ level: Level; unit: Unit; levelIndex: number; unitIndex: number }> = [];
  let unitIndex = 0;
  course.levels.forEach((level, levelIndex) => {
    for (const unit of level.units) {
      if (isPlayableUnit(level, unit)) out.push({ level, unit, levelIndex, unitIndex });
      unitIndex++;
    }
  });
  return out;
}

/** The playable unit that comes right before `unitId` ("This lesson builds on ..."). */
export function prerequisiteUnit(course: Course, unitId: string): Unit | undefined {
  const list = playableUnits(course);
  const i = list.findIndex((x) => x.unit.id === unitId);
  return i > 0 ? list[i - 1]!.unit : undefined;
}

/** The lesson after `lessonId` in course order (skipping coming_soon material), or undefined at the end. */
export function lessonAfter(course: Course, lessonId: string): { levelId: string; unitId: string; lessonId: string } | undefined {
  const list = playableUnits(course);
  for (let i = 0; i < list.length; i++) {
    const u = list[i]!.unit;
    const k = u.lessons.findIndex((s) => s.id === lessonId);
    if (k < 0) continue;
    if (k + 1 < u.lessons.length) return { levelId: list[i]!.level.id, unitId: u.id, lessonId: u.lessons[k + 1]!.id };
    const nx = list[i + 1];
    return nx ? { levelId: nx.level.id, unitId: nx.unit.id, lessonId: nx.unit.lessons[0]!.id } : undefined;
  }
  return undefined;
}

/** Look up a glossary entry by word (case-insensitive; optional part of speech). */
export function glossaryEntry(course: Course, word: string, pos?: GlossaryEntry['pos']): GlossaryEntry | undefined {
  const w = word.trim().toLowerCase();
  return course.glossary?.find((g) => g.word.toLowerCase() === w && (pos === undefined || g.pos === pos));
}

/** Levels the learner can open right now (status 'available'). */
export function availableLevels(course: Course): Level[] {
  return course.levels.filter((l) => l.status === 'available' && l.units.some((u) => u.status === 'available' && u.lessons.length > 0));
}

/** Counts used by volume tests and the UI. */
export function courseStats(course: Course): { levels: number; units: number; lessons: number; exercises: number } {
  const units = playableUnits(course);
  const lessons = units.flatMap((x) => x.unit.lessons);
  return {
    levels: new Set(units.map((x) => x.level.id)).size,
    units: units.length,
    lessons: lessons.length,
    exercises: lessons.reduce((s, l) => s + l.exercises.length, 0),
  };
}
