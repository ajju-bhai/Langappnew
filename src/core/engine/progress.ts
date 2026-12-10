import type { AgeTrack, GoalTag, Unit } from '../content/types';
import type { SessionSummary } from './session';

export type AgeBand = '4-8' | '9-15' | '16+';

export interface UserProfile {
  id: string;
  name: string;
  track: AgeTrack;
  ageBand: AgeBand;
  courseId: string;
  /** Adults / teens only. */
  goal?: GoalTag;
  /** Adults / teens only. */
  dailyMinutes?: number;
  /** 'owl' | 'kid' | 'initial' or any Illustration id. */
  avatar: string;
  createdAt: number;
}

export interface LessonRecord {
  /** Best star count achieved (0-3). */
  stars: 0 | 1 | 2 | 3;
  /** Best accuracy achieved (0-1). */
  accuracy: number;
  attempts: number;
  completedAt: number;
}

export interface Streak {
  count: number;
  /**
   * Epoch-day index (days since 1970-01-01) of the learner's LOCAL day on which the streak last advanced.
   * Computed with `localDay(nowUTC, tzOffsetMinutes)`. null before the first lesson.
   */
  lastDayUTC: number | null;
}

export interface Progress {
  completedLessons: Record<string, LessonRecord>;
  /** Sum of best stars over all lessons. */
  stars: number;
  xp: number;
  streak: Streak;
  stickers: string[];
  /** Words/phrases the learner has met and passed (deduplicated). */
  wordsKnown: string[];
}

export const emptyProgress = (): Progress => ({
  completedLessons: {},
  stars: 0,
  xp: 0,
  streak: { count: 0, lastDayUTC: null },
  stickers: [],
  wordsKnown: [],
});

const DAY_MS = 86_400_000;

/** Epoch-day index of the local calendar day. tzOffsetMinutes is minutes EAST of UTC (IST = +330, New York = -300). */
export function localDay(nowUTC: number, tzOffsetMinutes: number): number {
  return Math.floor((nowUTC + tzOffsetMinutes * 60_000) / DAY_MS);
}

/** Call when the learner completes a lesson. Same day: unchanged. Next day: +1. Gap: resets to 1. */
export function updateStreak(progress: Progress, nowUTC: number, tzOffsetMinutes: number): Progress {
  const today = localDay(nowUTC, tzOffsetMinutes);
  const last = progress.streak.lastDayUTC;
  let count: number;
  if (last === null) count = 1;
  else if (today === last) return progress;
  else if (today === last + 1) count = progress.streak.count + 1;
  else if (today < last) return progress; // clock went backwards: never punish
  else count = 1;
  return { ...progress, streak: { count, lastDayUTC: today } };
}

/** The streak the UI should display right now (0 if the learner missed a full day). */
export function currentStreak(progress: Progress, nowUTC: number, tzOffsetMinutes: number): number {
  const last = progress.streak.lastDayUTC;
  if (last === null) return 0;
  return localDay(nowUTC, tzOffsetMinutes) - last <= 1 ? progress.streak.count : 0;
}

export function practisedToday(progress: Progress, nowUTC: number, tzOffsetMinutes: number): boolean {
  return progress.streak.lastDayUTC === localDay(nowUTC, tzOffsetMinutes);
}

/** Fold a finished session into progress (xp, best stars/accuracy, words). Does not touch the streak. */
export function recordLessonResult(
  progress: Progress,
  lessonId: string,
  summary: SessionSummary,
  words: readonly string[],
  nowUTC: number,
): Progress {
  const prev = progress.completedLessons[lessonId];
  const record: LessonRecord = {
    stars: Math.max(prev?.stars ?? 0, summary.stars) as 0 | 1 | 2 | 3,
    accuracy: Math.max(prev?.accuracy ?? 0, summary.accuracy),
    attempts: (prev?.attempts ?? 0) + 1,
    completedAt: nowUTC,
  };
  const completedLessons = { ...progress.completedLessons, [lessonId]: record };
  const stars = Object.values(completedLessons).reduce((s, r) => s + r.stars, 0);
  const wordsKnown = summary.stars >= 1 ? Array.from(new Set([...progress.wordsKnown, ...words])) : progress.wordsKnown;
  return { ...progress, completedLessons, stars, xp: progress.xp + summary.xp, wordsKnown };
}

export interface StickerDef {
  id: string;
  label: string;
  imageId: string;
}
export const STICKERS: readonly StickerDef[] = [
  { id: 'sticker-sun', label: 'Sunny Day', imageId: 'sun' },
  { id: 'sticker-apple', label: 'Apple Picker', imageId: 'apple' },
  { id: 'sticker-tiger', label: 'Tiny Tiger', imageId: 'tiger' },
  { id: 'sticker-pig', label: 'Pink Pig', imageId: 'pig' },
  { id: 'sticker-igloo', label: 'Igloo Builder', imageId: 'igloo' },
  { id: 'sticker-nest', label: 'Nest Finder', imageId: 'nest' },
  { id: 'sticker-cat', label: 'Cat Friend', imageId: 'cat' },
  { id: 'sticker-dog', label: 'Dog Friend', imageId: 'dog' },
  { id: 'sticker-map', label: 'Explorer', imageId: 'map' },
  { id: 'sticker-hen', label: 'Hen House', imageId: 'hen' },
  { id: 'sticker-owl', label: 'Wise Owl', imageId: 'owl' },
];

/** Idempotent. */
export function awardSticker(progress: Progress, stickerId: string): Progress {
  if (progress.stickers.includes(stickerId)) return progress;
  return { ...progress, stickers: [...progress.stickers, stickerId] };
}

/** Award the first sticker the learner does not own yet (no-op if they own all). */
export function awardNextSticker(progress: Progress): { progress: Progress; sticker?: StickerDef } {
  const next = STICKERS.find((s) => !progress.stickers.includes(s.id));
  return next ? { progress: awardSticker(progress, next.id), sticker: next } : { progress };
}

export const UNLOCK_THRESHOLD = 0.8;

export function isUnitCompleted(unit: Unit, progress: Progress): boolean {
  return unit.lessons.every((l) => progress.completedLessons[l.id] !== undefined);
}

/** Average best accuracy over the unit's attempted lessons (0 when none attempted). */
export function unitAccuracy(unit: Unit, progress: Progress): number {
  const recs = unit.lessons.map((l) => progress.completedLessons[l.id]).filter((r): r is LessonRecord => r !== undefined);
  return recs.length === 0 ? 0 : recs.reduce((s, r) => s + r.accuracy, 0) / recs.length;
}

/**
 * Unlock rule: unit 0 is always open. Unit N is open when unit N-1 is completed
 * (every lesson done) OR its average accuracy over attempted lessons is >= 80%.
 * Pass the course's units in order (see `flattenUnits`). Unit N also requires N-1 itself to be unlocked.
 */
export function isUnitUnlocked(units: readonly Unit[], unitIndex: number, progress: Progress): boolean {
  if (unitIndex <= 0) return unitIndex === 0;
  if (unitIndex >= units.length) return false;
  const prev = units[unitIndex - 1]!;
  const passed = isUnitCompleted(prev, progress) || unitAccuracy(prev, progress) >= UNLOCK_THRESHOLD;
  return passed && isUnitUnlocked(units, unitIndex - 1, progress);
}
export const unlocked = isUnitUnlocked;

/** Fraction of lessons completed in a unit, 0..1. */
export function unitCompletion(unit: Unit, progress: Progress): number {
  const done = unit.lessons.filter((l) => progress.completedLessons[l.id]).length;
  return unit.lessons.length ? done / unit.lessons.length : 0;
}

/** First lesson in the course not yet completed within unlocked units, if any. */
export function nextLesson(units: readonly Unit[], progress: Progress): { unitIndex: number; lessonId: string } | undefined {
  for (let i = 0; i < units.length; i++) {
    if (!isUnitUnlocked(units, i, progress)) break;
    const l = units[i]!.lessons.find((x) => !progress.completedLessons[x.id]);
    if (l) return { unitIndex: i, lessonId: l.id };
  }
  return undefined;
}
