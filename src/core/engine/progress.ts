import type { AgeTrack, GoalTag } from '../content/types';
import type { SessionSummary } from './session';
import { STICKERS, type StickerDef } from './stickers';
import { nextSpellingRecord, type SpellingRecord, type SpellingResult, type SpellingSummary } from '../spelling/session';
import { trimMistakes } from '../play/mistakes';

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
  /** Take part in the weekly family league on this phone (undefined = yes). */
  familyLeague?: boolean;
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
  /** Lessons finished with 3 stars (scored lessons only). */
  perfect?: number;
  /** Review cards graded. */
  reviews?: number;
  /** XP earned from review cards (capped per day). */
  reviewXp?: number;
  /** Spelling words solved. */
  spelled?: number;
  /** Quick match rounds played. */
  rounds?: number;
  /** XP earned from quick match rounds (capped per day). */
  roundXp?: number;
  /** Mistakes fixed in a Fix mistakes session. */
  fixed?: number;
  /** XP earned from Fix mistakes sessions (capped per day). */
  fixXp?: number;
  /** XP from the daily quest chest (not counted towards the XP quest). */
  bonusXp?: number;
}

/** Kinds of daily quest. Kids get lessons, perfect, spell, speed and minutes only. */
export type QuestKind = 'xp' | 'lessons' | 'perfect' | 'minutes' | 'reviews' | 'spell' | 'speed' | 'fix';

export interface QuestItem {
  kind: QuestKind;
  target: number;
}

/** Today's quests of one learner (generated once per local day, then stored so they never change mid-day). */
export interface QuestsRecord {
  /** Local-day index (see `localDay`). */
  day: number;
  items: QuestItem[];
  /** UTC ms when today's chest was opened. */
  claimedAt?: number;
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
  /** Streak freezes held (0..MAX_FREEZES), earned from the daily chest. */
  freezes?: number;
  /** Local-day indexes covered by a freeze (newest 120 kept). */
  frozenDays?: number[];
  /** Longest streak ever. */
  bestStreak?: number;
  /** Today's daily quests. */
  quests?: QuestsRecord;
  /** courseId -> most pairs matched in one quick match round. */
  speedBest?: Record<string, number>;
  /** exerciseId -> UTC ms of the latest wrong answer (newest 80 kept). */
  mistakes?: Record<string, number>;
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

/** Most streak freezes a learner can hold. */
export const MAX_FREEZES = 2;
/** Frozen days kept in history. */
export const MAX_FROZEN_DAYS = 120;
/** Streak lengths that get a celebration on the results screen. */
export const STREAK_MILESTONES: readonly number[] = [3, 7, 14, 30, 50, 100, 200, 365];

/**
 * Call when the learner practises. Same day: unchanged. Next day: +1. A gap of g days (g-1 missed days) is bridged
 * when the learner holds at least g-1 freezes: the streak goes on (+1), the freezes are used and the missed days are
 * stored in `frozenDays`. Otherwise the streak resets to 1. The clock going backwards never changes anything.
 */
export function updateStreak(progress: Progress, nowUTC: number, tzOffsetMinutes: number): Progress {
  const today = localDay(nowUTC, tzOffsetMinutes);
  const last = progress.streak.lastDayUTC;
  let count: number;
  let freezeChange: Pick<Progress, 'freezes' | 'frozenDays'> = {};
  if (last === null) count = 1;
  else if (today === last) return progress;
  else if (today === last + 1) count = progress.streak.count + 1;
  else if (today < last) return progress; // clock went backwards: never punish
  else {
    const missed = today - last - 1;
    const held = Math.min(MAX_FREEZES, progress.freezes ?? 0);
    if (progress.streak.count > 0 && held >= missed) {
      count = progress.streak.count + 1;
      const days = new Set(progress.frozenDays ?? []);
      for (let d = last + 1; d < today; d++) days.add(d);
      freezeChange = { freezes: held - missed, frozenDays: Array.from(days).sort((a, b) => a - b).slice(-MAX_FROZEN_DAYS) };
    } else count = 1;
  }
  const best = Math.max(progress.bestStreak ?? 0, progress.streak.count, count);
  return { ...progress, ...freezeChange, bestStreak: best, streak: { count, lastDayUTC: today } };
}

/** The streak the UI should display right now: 0 once more days were missed than the learner holds freezes for. */
export function currentStreak(progress: Progress, nowUTC: number, tzOffsetMinutes: number): number {
  const last = progress.streak.lastDayUTC;
  if (last === null) return 0;
  const gap = localDay(nowUTC, tzOffsetMinutes) - last;
  if (gap <= 1) return progress.streak.count;
  return gap - 1 <= Math.min(MAX_FREEZES, progress.freezes ?? 0) ? progress.streak.count : 0;
}

export interface StreakStatus {
  /** Streak to show now (see `currentStreak`). */
  days: number;
  practisedToday: boolean;
  /** Freezes held. */
  freezes: number;
  /** Freezes that will be used up by the next practice (missed days since the last one), 0 when none are needed. */
  usingFreezes: number;
  /** Longest streak ever. */
  best: number;
}

export function streakStatus(progress: Progress, nowUTC: number, tzOffsetMinutes: number): StreakStatus {
  const days = currentStreak(progress, nowUTC, tzOffsetMinutes);
  const last = progress.streak.lastDayUTC;
  const today = localDay(nowUTC, tzOffsetMinutes);
  const freezes = Math.min(MAX_FREEZES, progress.freezes ?? 0);
  const usingFreezes = last !== null && days > 0 && today - last >= 2 ? today - last - 1 : 0;
  return { days, practisedToday: last === today, freezes, usingFreezes, best: Math.max(progress.bestStreak ?? 0, progress.streak.count, days) };
}

/** The streak milestone reached by going from `before` to `after` days (the highest one crossed), if any. */
export function streakMilestone(before: number, after: number): number | undefined {
  let hit: number | undefined;
  for (const m of STREAK_MILESTONES) if (before < m && after >= m) hit = m;
  return hit;
}

/** XP a lesson pays: replays of a lesson already finished with 3 stars pay half. */
export function lessonXpAwarded(summaryXp: number, prev?: Pick<LessonRecord, 'stars'>): number {
  return prev && prev.stars === 3 ? Math.floor(summaryXp / 2) : summaryXp;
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

/** Add numbers to one local day's activity (missing counters start at 0; zero additions are not written). */
export function bumpActivity(progress: Progress, day: number, add: Partial<ActivityDay>): Record<string, ActivityDay> {
  const key = String(day);
  const before: ActivityDay = progress.activity[key] ?? { xp: 0, lessons: 0, minutes: 0 };
  const next: ActivityDay = { ...before };
  for (const [k, v] of Object.entries(add) as Array<[keyof ActivityDay, number | undefined]>) {
    if (!v) continue;
    next[k] = (before[k] ?? 0) + v;
  }
  return { ...progress.activity, [key]: next };
}

/** The activity of one local day (zeros when nothing happened). */
export function activityOn(progress: Progress, day: number): ActivityDay {
  return progress.activity[String(day)] ?? { xp: 0, lessons: 0, minutes: 0 };
}

/**
 * Fold a finished session into progress (xp, best stars/accuracy, words, activity, mistakes). Does not touch the streak.
 * Replays of a lesson already finished with 3 stars pay half XP (`lessonXpAwarded`).
 */
export function recordLessonResult(
  progress: Progress,
  lessonId: string,
  summary: SessionSummary,
  words: readonly string[],
  nowUTC: number,
  opts: RecordOptions = {},
): Progress {
  const prev = progress.completedLessons[lessonId];
  const xp = lessonXpAwarded(summary.xp, prev);
  const record: LessonRecord = {
    stars: Math.max(prev?.stars ?? 0, summary.stars) as 0 | 1 | 2 | 3,
    accuracy: Math.max(prev?.accuracy ?? 0, summary.accuracy),
    attempts: (prev?.attempts ?? 0) + 1,
    completedAt: nowUTC,
  };
  const completedLessons = { ...progress.completedLessons, [lessonId]: record };
  const stars = Object.values(completedLessons).reduce((s, r) => s + r.stars, 0);
  const wordsKnown = summary.stars >= 1 ? Array.from(new Set([...progress.wordsKnown, ...words])) : progress.wordsKnown;
  const day = localDay(nowUTC, opts.tzOffsetMinutes ?? 0);
  const minutes = opts.minutes ?? Math.max(1, Math.round(summary.total / 2));
  const activity = bumpActivity(progress, day, { xp, lessons: 1, minutes, perfect: summary.stars === 3 && summary.total > 0 ? 1 : 0 });
  const mistakes = updateMistakes(progress.mistakes, summary, nowUTC);
  return { ...progress, completedLessons, stars, xp: progress.xp + xp, wordsKnown, activity, ...(mistakes ? { mistakes } : {}) };
}

/** Wrong answers of a session go into the mistakes list; exercises answered right leave it. Undefined = unchanged. */
function updateMistakes(prev: Record<string, number> | undefined, summary: Pick<SessionSummary, 'mistakes' | 'entries'>, nowUTC: number): Record<string, number> | undefined {
  const right = (summary.entries ?? []).filter((e) => e.scored && e.correct).map((e) => e.exerciseId);
  if (summary.mistakes.length === 0 && !(prev && right.some((id) => id in prev))) return undefined;
  const next: Record<string, number> = { ...(prev ?? {}) };
  for (const id of right) delete next[id];
  for (const id of summary.mistakes) next[id] = nowUTC;
  return trimMistakes(next);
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
    if (!o) {
      activity[day] = d;
      continue;
    }
    const sum: ActivityDay = { ...o };
    for (const k of Object.keys(d) as Array<keyof ActivityDay>) sum[k] = (d[k] ?? 0) + (o[k] ?? 0);
    activity[day] = sum;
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
    ...mergePlay(a, b),
  };
}

/** Freezes (max, capped), frozen days (union), best streak (max), quick match bests (max per course), mistakes (newest), quests (a's). */
function mergePlay(a: Progress, b: Progress): Partial<Progress> {
  const out: Partial<Progress> = {};
  if (a.freezes !== undefined || b.freezes !== undefined) out.freezes = Math.min(MAX_FREEZES, Math.max(a.freezes ?? 0, b.freezes ?? 0));
  if (a.frozenDays || b.frozenDays) out.frozenDays = Array.from(new Set([...(a.frozenDays ?? []), ...(b.frozenDays ?? [])])).sort((x, y) => x - y).slice(-MAX_FROZEN_DAYS);
  if (a.bestStreak !== undefined || b.bestStreak !== undefined) out.bestStreak = Math.max(a.bestStreak ?? 0, b.bestStreak ?? 0, a.streak.count, b.streak.count);
  if (a.speedBest || b.speedBest) {
    const best: Record<string, number> = { ...(b.speedBest ?? {}) };
    for (const [k, v] of Object.entries(a.speedBest ?? {})) best[k] = Math.max(v, best[k] ?? 0);
    out.speedBest = best;
  }
  if (a.mistakes || b.mistakes) {
    const m: Record<string, number> = { ...(b.mistakes ?? {}) };
    for (const [k, v] of Object.entries(a.mistakes ?? {})) m[k] = Math.max(v, m[k] ?? 0);
    out.mistakes = trimMistakes(m);
  }
  if (a.quests) out.quests = a.quests;
  return out;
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
  const day = localDay(nowUTC, opts.tzOffsetMinutes ?? 0);
  const minutes = opts.minutes ?? Math.max(1, Math.round(results.length / 3));
  return {
    ...progress,
    spelling,
    spellingSessions: (progress.spellingSessions ?? 0) + 1,
    spellingBestRun: Math.max(progress.spellingBestRun ?? 0, summary.bestRun),
    xp: progress.xp + summary.xp,
    activity: bumpActivity(progress, day, { xp: summary.xp, minutes, spelled: results.filter((r) => r.solved).length }),
  };
}

/** Daily XP ceilings for practice that can be repeated endlessly. */
export const REVIEW_XP_DAILY_CAP = 20;
export const SPEED_XP_DAILY_CAP = 60;
export const FIX_XP_DAILY_CAP = 60;
/** Review cards graded in a day before reviewing alone keeps the streak going. */
export const REVIEWS_FOR_STREAK = 5;

export type PracticeKind = 'speed' | 'mistakes';

export interface PracticeResult {
  kind: PracticeKind;
  courseId: string;
  /** XP the session earned before the daily ceiling. */
  xp: number;
  minutes: number;
  /** Quick match: pairs matched this round. */
  matches?: number;
  /** Fix mistakes: exercise ids answered right (they leave the mistakes list). */
  fixedIds?: string[];
}

/** XP a practice session may still pay today (its kind's daily ceiling minus what it already paid). */
export function practiceXpAllowed(progress: Progress, kind: PracticeKind, xp: number, nowUTC: number, tzOffsetMinutes: number): number {
  const a = activityOn(progress, localDay(nowUTC, tzOffsetMinutes));
  const used = kind === 'speed' ? (a.roundXp ?? 0) : (a.fixXp ?? 0);
  const cap = kind === 'speed' ? SPEED_XP_DAILY_CAP : FIX_XP_DAILY_CAP;
  return Math.max(0, Math.min(Math.max(0, Math.round(xp)), cap - used));
}

/** Fold a quick match round or a Fix mistakes session into progress (capped XP, counters, minutes, bests, streak). */
export function recordPracticeResult(progress: Progress, r: PracticeResult, nowUTC: number, tzOffsetMinutes: number): Progress {
  const day = localDay(nowUTC, tzOffsetMinutes);
  const xp = practiceXpAllowed(progress, r.kind, r.xp, nowUTC, tzOffsetMinutes);
  const fixed = r.kind === 'mistakes' ? Array.from(new Set(r.fixedIds ?? [])) : [];
  const add: Partial<ActivityDay> =
    r.kind === 'speed' ? { xp, minutes: Math.max(0, Math.round(r.minutes)), rounds: 1, roundXp: xp } : { xp, minutes: Math.max(0, Math.round(r.minutes)), fixed: fixed.length, fixXp: xp };
  let next: Progress = { ...progress, xp: progress.xp + xp, activity: bumpActivity(progress, day, add) };
  if (r.kind === 'speed' && r.matches !== undefined) {
    const prevBest = progress.speedBest?.[r.courseId] ?? 0;
    if (r.matches > prevBest) next.speedBest = { ...(progress.speedBest ?? {}), [r.courseId]: r.matches };
  }
  if (fixed.length && progress.mistakes) {
    const m = { ...progress.mistakes };
    for (const id of fixed) delete m[id];
    next.mistakes = m;
  }
  next = updateStreak(next, nowUTC, tzOffsetMinutes);
  return next;
}

/**
 * One review card graded: reviews +1, +1 XP when not "again" (up to 20 a day), a minute for every 3 reviews,
 * and from the 5th review of the day reviewing keeps the streak going.
 */
export function recordReviewTick(progress: Progress, grade: 'again' | 'hard' | 'good' | 'easy', nowUTC: number, tzOffsetMinutes: number): Progress {
  const day = localDay(nowUTC, tzOffsetMinutes);
  const a = activityOn(progress, day);
  const reviews = (a.reviews ?? 0) + 1;
  const xp = grade !== 'again' && (a.reviewXp ?? 0) < REVIEW_XP_DAILY_CAP ? 1 : 0;
  let next: Progress = { ...progress, xp: progress.xp + xp, activity: bumpActivity(progress, day, { reviews: 1, reviewXp: xp, xp, minutes: reviews % 3 === 0 ? 1 : 0 }) };
  if (reviews >= REVIEWS_FOR_STREAK) next = updateStreak(next, nowUTC, tzOffsetMinutes);
  return next;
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
