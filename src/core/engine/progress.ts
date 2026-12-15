import type { AgeTrack, GoalTag } from '../content/types';
import type { SessionSummary } from './session';
import { STICKERS, type StickerDef } from './stickers';
import { nextSpellingRecord, type SpellingRecord, type SpellingResult, type SpellingSummary } from '../spelling/session';

export { STICKERS, type StickerDef } from './stickers';

export type AgeBand = '4-8' | '9-15' | '16+';

export interface Prefs {
  theme: 'system' | 'light' | 'dark';
  textScale: 1 | 1.15 | 1.3;
  /** TTS speed multiplier (1 = normal). */
  speechRate: number;
  autoplay: boolean;
  haptics: boolean;
  sounds: boolean;
  speakingMode: 'auto' | 'self' | 'off';
  onDeviceOnly: boolean;
}

export function defaultPrefs(track: AgeTrack = 'adult'): Prefs {
  return { theme: 'system', textScale: 1, speechRate: track === 'kids' ? 0.85 : 1, autoplay: true, haptics: true, sounds: true, speakingMode: 'auto', onDeviceOnly: false };
}

/** Parent-controlled settings (kids profiles; behind the parent gate). */
export interface Parental {
  allowSkip: boolean;
  allowFreeBrowse: boolean;
  /** null = no limit. */
  dailyLimitMinutes: number | null;
  speakingEnabled: boolean;
}

export function defaultParental(): Parental {
  return { allowSkip: false, allowFreeBrowse: false, dailyLimitMinutes: null, speakingEnabled: true };
}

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
  /** 'owl' | 'kid' | 'initial' or any picture id / emoji. */
  avatar: string;
  createdAt: number;
  prefs: Prefs;
  parental?: Parental;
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

export interface PlacementRecord {
  courseId: string;
  levelCode: string;
  /** 0..1 overall share of placement items answered correctly. */
  score: number;
  at: number;
}

export interface TestOutRecord {
  score: number;
  passed: boolean;
  at: number;
  /** Set when a unit was marked tested-out by passing its whole level test. */
  viaLevel?: string;
}

export interface ActivityDay {
  xp: number;
  lessons: number;
  minutes: number;
}

export interface PronunciationRecord {
  best: number;
  attempts: number;
}

export interface WritingRecord {
  draft?: string;
  lastScore?: number;
  submittedAt?: number;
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
  /** The latest level check, in any course (kept for older saves). */
  placement?: PlacementRecord;
  /** courseId -> level check result, so each language a learner studies keeps its own starting level. */
  placements?: Record<string, PlacementRecord>;
  /** scopeId (unit id or level id) -> latest attempt. */
  testOuts: Record<string, TestOutRecord>;
  /** Local-day index (as a string, see `localDay`) -> activity. */
  activity: Record<string, ActivityDay>;
  /** itemKey (exercise id) -> pronunciation stats (self-assessed attempts are not counted). */
  pronunciation: Record<string, PronunciationRecord>;
  /** exerciseId -> draft / last score. */
  writing: Record<string, WritingRecord>;
  /** `${lang}:${word}` -> spaced review state of a spelling word (missing on older saves). */
  spelling?: Record<string, SpellingRecord>;
  /** Spelling sessions finished (missing on older saves). */
  spellingSessions?: number;
  /** Longest run of words spelled right first time in one session. */
  spellingBestRun?: number;
}

export const emptyProgress = (): Progress => ({
  completedLessons: {},
  stars: 0,
  xp: 0,
  streak: { count: 0, lastDayUTC: null },
  stickers: [],
  wordsKnown: [],
  testOuts: {},
  activity: {},
  pronunciation: {},
  writing: {},
});

/** Fill any v2 fields missing from a progress object loaded from older storage. */
export function normalizeProgress(p: Partial<Progress> | undefined | null): Progress {
  const e = emptyProgress();
  if (!p) return e;
  return {
    ...e,
    ...p,
    streak: p.streak ?? e.streak,
    testOuts: p.testOuts ?? {},
    activity: p.activity ?? {},
    pronunciation: p.pronunciation ?? {},
    writing: p.writing ?? {},
    completedLessons: p.completedLessons ?? {},
    stickers: p.stickers ?? [],
    wordsKnown: p.wordsKnown ?? [],
  };
}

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

export interface RecordOptions {
  /** Minutes east of UTC; decides which local day the activity belongs to (default 0). */
  tzOffsetMinutes?: number;
  /** Minutes spent in the lesson (default: about half a minute per scored exercise, at least 1). */
  minutes?: number;
}

/** Fold a finished session into progress (xp, best stars/accuracy, words, activity). Does not touch the streak. */
export function recordLessonResult(
  progress: Progress,
  lessonId: string,
  summary: SessionSummary,
  words: readonly string[],
  nowUTC: number,
  opts: RecordOptions = {},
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
  const day = String(localDay(nowUTC, opts.tzOffsetMinutes ?? 0));
  const before = progress.activity[day] ?? { xp: 0, lessons: 0, minutes: 0 };
  const minutes = opts.minutes ?? Math.max(1, Math.round(summary.total / 2));
  const activity = { ...progress.activity, [day]: { xp: before.xp + summary.xp, lessons: before.lessons + 1, minutes: before.minutes + minutes } };
  return { ...progress, completedLessons, stars, xp: progress.xp + summary.xp, wordsKnown, activity };
}

/**
 * Progress of two records of the same person, joined: every lesson keeps its best result, stars are recounted,
 * xp and daily activity add up, and level checks, test-outs, stickers and words are combined. `a` wins ties.
 */
export function mergeProgress(a: Progress, b: Progress): Progress {
  const completedLessons: Record<string, LessonRecord> = { ...b.completedLessons };
  for (const [id, r] of Object.entries(a.completedLessons)) {
    const o = completedLessons[id];
    completedLessons[id] = !o ? r : { stars: Math.max(r.stars, o.stars) as LessonRecord['stars'], accuracy: Math.max(r.accuracy, o.accuracy), attempts: r.attempts + o.attempts, completedAt: Math.max(r.completedAt, o.completedAt) };
  }
  const activity: Record<string, ActivityDay> = { ...b.activity };
  for (const [day, d] of Object.entries(a.activity)) {
    const o = activity[day];
    activity[day] = o ? { xp: d.xp + o.xp, lessons: d.lessons + o.lessons, minutes: d.minutes + o.minutes } : d;
  }
  const pronunciation: Record<string, PronunciationRecord> = { ...b.pronunciation };
  for (const [k, r] of Object.entries(a.pronunciation)) {
    const o = pronunciation[k];
    pronunciation[k] = o ? { best: Math.max(r.best, o.best), attempts: r.attempts + o.attempts } : r;
  }
  const la = a.streak.lastDayUTC ?? -1;
  const lb = b.streak.lastDayUTC ?? -1;
  const streak = la > lb ? a.streak : lb > la ? b.streak : { ...a.streak, count: Math.max(a.streak.count, b.streak.count) };
  const placements: Record<string, PlacementRecord> = {};
  for (const p of [b.placement, a.placement]) if (p) placements[p.courseId] = p;
  Object.assign(placements, b.placements ?? {}, a.placements ?? {});
  const latest = [a.placement, b.placement].filter((p): p is PlacementRecord => !!p).sort((x, y) => y.at - x.at)[0];
  return {
    completedLessons,
    stars: Object.values(completedLessons).reduce((n, r) => n + r.stars, 0),
    xp: a.xp + b.xp,
    streak,
    stickers: Array.from(new Set([...a.stickers, ...b.stickers])),
    wordsKnown: Array.from(new Set([...a.wordsKnown, ...b.wordsKnown])),
    ...(latest ? { placement: latest } : {}),
    ...(Object.keys(placements).length ? { placements } : {}),
    testOuts: { ...b.testOuts, ...a.testOuts },
    activity,
    pronunciation,
    writing: { ...b.writing, ...a.writing },
    ...mergeSpelling(a, b),
  };
}

function mergeSpelling(a: Progress, b: Progress): Pick<Progress, 'spelling' | 'spellingSessions' | 'spellingBestRun'> {
  if (!a.spelling && !b.spelling && !a.spellingSessions && !b.spellingSessions) return {};
  const spelling: Record<string, SpellingRecord> = { ...(b.spelling ?? {}) };
  for (const [k, r] of Object.entries(a.spelling ?? {})) {
    const o = spelling[k];
    if (!o) spelling[k] = r;
    else {
      const newer = r.last >= o.last ? r : o;
      spelling[k] = { ...newer, seen: r.seen + o.seen, right: r.right + o.right, missed: r.missed + o.missed };
    }
  }
  return {
    spelling,
    spellingSessions: (a.spellingSessions ?? 0) + (b.spellingSessions ?? 0),
    spellingBestRun: Math.max(a.spellingBestRun ?? 0, b.spellingBestRun ?? 0),
  };
}

/** Fold a finished spelling session into progress: word records, xp, daily activity. Does not touch the streak. */
export function recordSpellingSession(progress: Progress, results: readonly SpellingResult[], summary: SpellingSummary, nowUTC: number, opts: RecordOptions = {}): Progress {
  const spelling = { ...(progress.spelling ?? {}) };
  for (const r of results) spelling[r.key] = nextSpellingRecord(spelling[r.key], r.firstTry, r.solved, nowUTC);
  const day = String(localDay(nowUTC, opts.tzOffsetMinutes ?? 0));
  const before = progress.activity[day] ?? { xp: 0, lessons: 0, minutes: 0 };
  const minutes = opts.minutes ?? Math.max(1, Math.round(results.length / 3));
  return {
    ...progress,
    spelling,
    spellingSessions: (progress.spellingSessions ?? 0) + 1,
    spellingBestRun: Math.max(progress.spellingBestRun ?? 0, summary.bestRun),
    xp: progress.xp + summary.xp,
    activity: { ...progress.activity, [day]: { ...before, xp: before.xp + summary.xp, minutes: before.minutes + minutes } },
  };
}

export function recordPlacementResult(progress: Progress, rec: PlacementRecord): Progress {
  return { ...progress, placement: rec, placements: { ...(progress.placements ?? {}), [rec.courseId]: rec } };
}

/** The level check result for one course: its own entry, or the older single record when it was for this course. */
export function placementFor(progress: Progress, courseId: string): PlacementRecord | undefined {
  return progress.placements?.[courseId] ?? (progress.placement?.courseId === courseId ? progress.placement : undefined);
}

/** Record a test-out attempt. `coversUnitIds` (level tests) marks each unit as tested out too when passed. */
export function recordTestOutResult(progress: Progress, scopeId: string, score: number, passed: boolean, at: number, coversUnitIds: readonly string[] = []): Progress {
  const testOuts = { ...progress.testOuts, [scopeId]: { score, passed, at } };
  if (passed) for (const id of coversUnitIds) if (!testOuts[id]?.passed) testOuts[id] = { score, passed, at, viaLevel: scopeId };
  return { ...progress, testOuts };
}

export function saveWritingDraftText(progress: Progress, exerciseId: string, draft: string): Progress {
  const prev = progress.writing[exerciseId] ?? {};
  return { ...progress, writing: { ...progress.writing, [exerciseId]: { ...prev, draft } } };
}

/** Store a submitted writing score (0..100) and clear the draft. */
export function submitWritingResult(progress: Progress, exerciseId: string, score: number, at: number): Progress {
  const prev = progress.writing[exerciseId] ?? {};
  const { draft: _d, ...rest } = prev;
  void _d;
  return { ...progress, writing: { ...progress.writing, [exerciseId]: { ...rest, lastScore: score, submittedAt: at } } };
}

/** Pronunciation stats. Self-assessed attempts ("I said it") are ignored. */
export function recordPronunciationAttempt(progress: Progress, itemKey: string, score: number, selfAssessed = false): Progress {
  if (selfAssessed) return progress;
  const prev = progress.pronunciation[itemKey];
  return { ...progress, pronunciation: { ...progress.pronunciation, [itemKey]: { best: Math.max(prev?.best ?? 0, score), attempts: (prev?.attempts ?? 0) + 1 } } };
}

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
