import { useCallback, useEffect, useMemo } from 'react';
import {
  flattenUnits,
  getCourse,
  placementBankFor,
  ttsLocaleFor,
  defaultPrefs,
  testOutAvailability,
  type Course,
  type GradeContext,
  type PlacementBank,
  type Unit,
} from '../core';
import {
  continueLesson,
  currentStreak,
  emptyProgress,
  lessonAccessInfo,
  placementFor,
  unlockedFlags,
  type LessonAccess,
  type Parental,
  type UnlockOptions,
  type PlacementRecord,
  type Prefs,
  type Progress,
  type PronunciationRecord,
  type SessionSummary,
  type TestOutRecord,
  type UserProfile,
  type WritingRecord,
} from '../core/engine';
import { dueCards, type Grade, type SrsCard } from '../core/srs';
import {
  activityOn,
  localDay,
  practiceXpAllowed,
  streakStatus,
  type PracticeKind,
  type StreakStatus,
} from '../core/engine/progress';
import { monthOf, streakCalendar, type CalendarCell } from '../core/play/calendar';
import { chestReward, generateQuests, questBoard, type ChestReward, type ChestState, type QuestContext, type QuestRow } from '../core/play/quests';
import { familyLeague, inLeague, leagueWinners, weeksWon, type LeagueBoard, type LeagueEntry, type LeagueRow } from '../core/play/league';
import { courseCards, weakCards } from '../core/play/words';
import { speedReadiness } from '../core/play/speed';
import { courseMistakeCount } from '../core/play/mistakes';
import { spellingOverview, spellingStages, spellingWordList, type SpellingResult, type SpellingSummary } from '../core/spelling';
import { useAppStore } from './AppStore';
import {
  continueInfo,
  dailyGoal,
  dailyLimit,
  last7Days,
  skillMastery,
  todayStats,
  weekTotals,
  type ActivityPoint,
  type ContinueInfo,
  type DayStats,
} from './selectors';

export function tzOffsetMinutesEast(date: Date = new Date()): number {
  return -date.getTimezoneOffset();
}

export function newId(prefix = 'p'): string {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

/** Input for `addProfile`: prefs / parental are optional (defaults are filled in). */
export type NewProfile = Omit<UserProfile, 'id' | 'createdAt' | 'prefs'> & { prefs?: Prefs };

/** Device-wide tester mode (opens every level and lesson, ignores cooldowns and parental skip/browse limits). Persisted, not per profile. */
export function useTesterMode(): { testerMode: boolean; setTesterMode: (enabled: boolean) => void; unlockOptions: UnlockOptions } {
  const { state, dispatch } = useAppStore();
  const testerMode = state.testerMode === true;
  const setTesterMode = useCallback((enabled: boolean) => dispatch({ type: 'setTesterMode', enabled }), [dispatch]);
  const unlockOptions = useMemo<UnlockOptions>(() => ({ testerMode }), [testerMode]);
  return { testerMode, setTesterMode, unlockOptions };
}

/** App readiness + profile list management. */
export function useProfiles() {
  const { state, dispatch } = useAppStore();
  const addProfile = useCallback(
    (input: NewProfile, makeActive = true): UserProfile => {
      const profile: UserProfile = { ...input, prefs: input.prefs ?? defaultPrefs(input.track), id: newId('prof'), createdAt: Date.now() };
      dispatch({ type: 'addProfile', profile, makeActive, now: Date.now() });
      return profile;
    },
    [dispatch],
  );
  const setActiveProfile = useCallback((profileId: string | null) => dispatch({ type: 'setActiveProfile', profileId }), [dispatch]);
  const updateProfile = useCallback(
    (profileId: string, patch: Partial<Omit<UserProfile, 'id'>>) => dispatch({ type: 'updateProfile', profileId, patch, now: Date.now() }),
    [dispatch],
  );
  const removeProfile = useCallback((profileId: string) => dispatch({ type: 'removeProfile', profileId, now: Date.now() }), [dispatch]);
  const mergeProfiles = useCallback((keepId: string, dropId: string) => dispatch({ type: 'mergeProfiles', keepId, dropId, now: Date.now() }), [dispatch]);
  return { ready: state.hydrated, profiles: state.profiles, activeProfileId: state.activeProfileId, addProfile, setActiveProfile, updateProfile, removeProfile, mergeProfiles };
}

/** The active profile or null. */
export function useActiveProfile(): UserProfile | null {
  const { state } = useAppStore();
  return useMemo(() => state.profiles.find((p) => p.id === state.activeProfileId) ?? null, [state.profiles, state.activeProfileId]);
}

/** Progress of the active profile plus mutators. Safe to call with no active profile (returns empty progress; mutators no-op). */
export function useProgress() {
  const { state, dispatch } = useAppStore();
  const profile = useActiveProfile();
  const profileId = profile?.id ?? null;
  const progress: Progress = useMemo(() => (profileId && state.progress[profileId]) || emptyProgress(), [state.progress, profileId]);

  const recordLesson = useCallback(
    (lessonId: string, summary: SessionSummary, words: string[] = [], minutes?: number) => {
      if (!profileId) return;
      dispatch({ type: 'recordLesson', profileId, lessonId, summary, words, now: Date.now(), tzOffsetMinutes: tzOffsetMinutesEast(), minutes });
    },
    [dispatch, profileId],
  );
  const awardSticker = useCallback(
    (stickerId: string) => {
      if (profileId) dispatch({ type: 'awardSticker', profileId, stickerId, now: Date.now() });
    },
    [dispatch, profileId],
  );
  /** Wipe this learner's progress and review cards (the profile stays). */
  const resetProgress = useCallback(() => {
    if (profileId) dispatch({ type: 'resetProgress', profileId, now: Date.now() });
  }, [dispatch, profileId]);
  /** Streak to display now (0 if a day was missed). */
  const streakNow = useMemo(() => currentStreak(progress, Date.now(), tzOffsetMinutesEast()), [progress]);
  return { progress, streakNow, recordLesson, awardSticker, resetProgress };
}

/** Display preferences of the active profile (defaults when there is no profile). */
export function usePrefs(): { prefs: Prefs; updatePrefs: (patch: Partial<Prefs>) => void } {
  const { dispatch } = useAppStore();
  const profile = useActiveProfile();
  const prefs = useMemo(() => ({ ...defaultPrefs(profile?.track ?? 'adult'), ...(profile?.prefs ?? {}) }), [profile]);
  const profileId = profile?.id ?? null;
  const updatePrefs = useCallback(
    (patch: Partial<Prefs>) => {
      if (profileId) dispatch({ type: 'updatePrefs', profileId, patch, now: Date.now() });
    },
    [dispatch, profileId],
  );
  return { prefs, updatePrefs };
}

/** Parental controls (kids profiles). `parental` is undefined for teen/adult profiles. */
export function useParental(): { parental: Parental | undefined; updateParental: (patch: Partial<Parental>) => void } {
  const { dispatch } = useAppStore();
  const profile = useActiveProfile();
  const profileId = profile?.id ?? null;
  const updateParental = useCallback(
    (patch: Partial<Parental>) => {
      if (profileId) dispatch({ type: 'updateParental', profileId, patch, now: Date.now() });
    },
    [dispatch, profileId],
  );
  return { parental: profile?.parental, updateParental };
}

export interface CourseInfo {
  course: Course;
  /** All units across levels in order (including coming_soon units). */
  units: Unit[];
  /** BCP-47 locale for text-to-speech of the target language, e.g. 'en-US'. */
  ttsLocale: string;
}

/** Course of the active profile (null if no profile or unknown course id). */
export function useCourse(): CourseInfo | null {
  const profile = useActiveProfile();
  return useMemo(() => {
    const course = profile ? getCourse(profile.courseId) : undefined;
    return course ? { course, units: flattenUnits(course), ttsLocale: ttsLocaleFor(course) } : null;
  }, [profile]);
}

/** Language + track for `gradeAnswer` / `startSession({ ctx })`. */
export function useGradeContext(): GradeContext {
  const info = useCourse();
  const profile = useActiveProfile();
  return useMemo(() => ({ lang: info?.course.targetLang ?? 'en', track: profile?.track ?? 'adult' }), [info, profile]);
}

/** Convenience: unlock flags (aligned with `units`, honouring placement and test-outs) + the lesson to continue with. */
export function useCoursePath() {
  const info = useCourse();
  const { progress } = useProgress();
  const { testerMode } = useTesterMode();
  return useMemo(() => {
    if (!info) return null;
    return {
      ...info,
      unlockedFlags: unlockedFlags(info.course, progress, { testerMode }),
      next: continueLesson(info.course, progress),
    };
  }, [info, progress, testerMode]);
}

/** What the "Continue" button opens (level, unit, lesson + position), or undefined. */
export function useContinue(): ContinueInfo | undefined {
  const info = useCourse();
  const { progress } = useProgress();
  return useMemo(() => (info ? continueInfo(info.course, progress) : undefined), [info, progress]);
}

/** `access(lessonId)` -> 'open' | 'soft_locked' | 'blocked' (+ `buildsOn` unit for the soft-lock sheet). */
export function useLessonAccess(): (lessonId: string) => { access: LessonAccess; buildsOn?: Unit } {
  const info = useCourse();
  const profile = useActiveProfile();
  const { progress } = useProgress();
  const { testerMode } = useTesterMode();
  return useCallback(
    (lessonId: string) => (info && profile ? lessonAccessInfo(info.course, lessonId, progress, profile, { testerMode }) : { access: 'blocked' as LessonAccess }),
    [info, profile, progress, testerMode],
  );
}

/** Placement of the active profile: the stored result, the course's bank (undefined if the course has none yet) and a recorder. */
export function usePlacement(): {
  placement: PlacementRecord | undefined;
  bank: PlacementBank | undefined;
  recordPlacement: (levelCode: string, score: number) => void;
} {
  const { dispatch } = useAppStore();
  const info = useCourse();
  const profile = useActiveProfile();
  const { progress } = useProgress();
  const bank = useMemo(() => (info ? placementBankFor(info.course) : undefined), [info]);
  const profileId = profile?.id ?? null;
  const courseId = info?.course.id ?? null;
  const recordPlacement = useCallback(
    (levelCode: string, score: number) => {
      if (profileId && courseId) dispatch({ type: 'recordPlacement', profileId, courseId, levelCode, score, now: Date.now() });
    },
    [dispatch, profileId, courseId],
  );
  return { placement: courseId ? placementFor(progress, courseId) : undefined, bank, recordPlacement };
}

/** Test-out results of the active profile. `recordTestOut` takes the level's unit ids as `coversUnitIds` for level tests. */
export function useTestOuts(): {
  testOuts: Record<string, TestOutRecord>;
  recordTestOut: (scopeId: string, score: number, passed: boolean, coversUnitIds?: string[]) => void;
  /** Cooldown check for a scope (a failed attempt blocks retrying for 10 minutes). */
  availability: (scopeId: string, now?: number) => { allowed: boolean; retryAt?: number; remainingMs: number };
} {
  const { dispatch } = useAppStore();
  const profile = useActiveProfile();
  const { progress } = useProgress();
  const { testerMode } = useTesterMode();
  const profileId = profile?.id ?? null;
  const recordTestOut = useCallback(
    (scopeId: string, score: number, passed: boolean, coversUnitIds?: string[]) => {
      if (profileId) dispatch({ type: 'recordTestOut', profileId, scopeId, score, passed, coversUnitIds, now: Date.now() });
    },
    [dispatch, profileId],
  );
  const availability = useCallback((scopeId: string, now: number = Date.now()) => testOutAvailability(progress.testOuts[scopeId], now, { testerMode }), [progress.testOuts, testerMode]);
  return { testOuts: progress.testOuts, recordTestOut, availability };
}

/** Draft + last score of one writing exercise. `saveDraft` is cheap: call it from a 2 s autosave timer. */
export function useWritingDraft(exerciseId: string): WritingRecord & { saveDraft: (text: string) => void; submit: (score: number) => void } {
  const { dispatch } = useAppStore();
  const profile = useActiveProfile();
  const { progress } = useProgress();
  const profileId = profile?.id ?? null;
  const rec = progress.writing[exerciseId];
  const saveDraft = useCallback(
    (draft: string) => {
      if (profileId) dispatch({ type: 'saveWritingDraft', profileId, exerciseId, draft });
    },
    [dispatch, profileId, exerciseId],
  );
  const submit = useCallback(
    (score: number) => {
      if (profileId) dispatch({ type: 'submitWriting', profileId, exerciseId, score, now: Date.now() });
    },
    [dispatch, profileId, exerciseId],
  );
  return { ...(rec ?? {}), saveDraft, submit };
}

/** Pronunciation stats per exercise id, plus a recorder (self-assessed attempts are ignored by the reducer). */
export function usePronunciation(): { records: Record<string, PronunciationRecord>; record: (itemKey: string, score: number, selfAssessed?: boolean) => void } {
  const { dispatch } = useAppStore();
  const profile = useActiveProfile();
  const { progress } = useProgress();
  const profileId = profile?.id ?? null;
  const record = useCallback(
    (itemKey: string, score: number, selfAssessed = false) => {
      if (profileId) dispatch({ type: 'recordPronunciation', profileId, itemKey, score, selfAssessed });
    },
    [dispatch, profileId],
  );
  return { records: progress.pronunciation, record };
}

/** Today's numbers, the real 7-day chart, the daily goal, the kids daily limit and skill mastery. Recomputed when progress changes. */
export function useActivity(): {
  today: DayStats;
  week: DayStats;
  last7: ActivityPoint[];
  goal: ReturnType<typeof dailyGoal>;
  limit: ReturnType<typeof dailyLimit>;
  mastery: ReturnType<typeof skillMastery> | null;
} {
  const info = useCourse();
  const profile = useActiveProfile();
  const { progress } = useProgress();
  return useMemo(() => {
    const now = Date.now();
    const tz = tzOffsetMinutesEast();
    return {
      today: todayStats(progress, now, tz),
      week: weekTotals(progress, now, tz),
      last7: last7Days(progress, now, tz),
      goal: dailyGoal(progress, { dailyMinutes: profile?.dailyMinutes }, now, tz),
      limit: dailyLimit(progress, profile?.parental, now, tz),
      mastery: info ? skillMastery(info.course, progress) : null,
    };
  }, [progress, profile, info]);
}

/** Spaced repetition cards of the active profile. */
export function useSrs() {
  const { state, dispatch } = useAppStore();
  const profile = useActiveProfile();
  const profileId = profile?.id ?? null;
  const cards: SrsCard[] = useMemo(() => (profileId ? Object.values(state.srs[profileId] ?? {}) : []), [state.srs, profileId]);

  const addWords = useCallback(
    (ids: string[]) => {
      if (profileId) dispatch({ type: 'srsAddCards', profileId, cardIds: ids, now: Date.now() });
    },
    [dispatch, profileId],
  );
  const reviewCard = useCallback(
    (cardId: string, grade: Grade) => {
      if (profileId) dispatch({ type: 'srsReview', profileId, cardId, grade, now: Date.now(), tzOffsetMinutes: tzOffsetMinutesEast() });
    },
    [dispatch, profileId],
  );
  const getDue = useCallback((now: number = Date.now()) => dueCards(cards, now), [cards]);
  return { cards, addWords, review: reviewCard, getDue };
}

/**
 * Review cards of the active profile's current course only (cards are stored per learner across all their languages,
 * so badges, due counts and the review screen use this). `weak(n)` gives the n weakest cards of this course.
 */
export function useCourseSrs() {
  const srs = useSrs();
  const info = useCourse();
  const course = info?.course;
  const cards = useMemo(() => (course ? courseCards(srs.cards, course) : []), [srs.cards, course]);
  const getDue = useCallback((now: number = Date.now()) => dueCards(cards, now), [cards]);
  const weak = useCallback((n = 10) => (course ? weakCards(srs.cards, course, n) : []), [srs.cards, course]);
  return { cards, allCards: srs.cards, getDue, weak, review: srs.review, addWords: srs.addWords };
}

/** Streak of the active profile: days, freezes, best, and the month calendar. */
export function useStreak(): {
  status: StreakStatus;
  /** One month as Monday-first weeks (month0 = 0..11). */
  calendar: (year: number, month0: number) => CalendarCell[][];
  /** The month `offset` months before this one. */
  month: (offset?: number) => { year: number; month0: number };
} {
  const { progress } = useProgress();
  const status = useMemo(() => streakStatus(progress, Date.now(), tzOffsetMinutesEast()), [progress]);
  const calendar = useCallback((year: number, month0: number) => streakCalendar(progress, year, month0, Date.now(), tzOffsetMinutesEast()), [progress]);
  const month = useCallback((offset = 0) => monthOf(Date.now(), tzOffsetMinutesEast(), offset), []);
  return { status, calendar, month };
}

/** Today's three quests with their progress, the chest and a way to open it. Stores the day's quests on first use. */
export function useDailyQuests(): {
  rows: QuestRow[];
  doneCount: number;
  chest: ChestState;
  /** What the chest holds right now. */
  reward: ChestReward;
  /** Open the chest when it is ready; returns what was in it. */
  claim: () => ChestReward | undefined;
  track: UserProfile['track'];
} {
  const { state, dispatch } = useAppStore();
  const profile = useActiveProfile();
  const info = useCourse();
  const { progress } = useProgress();
  const profileId = profile?.id ?? null;
  const track = profile?.track ?? 'adult';
  const course = info?.course;
  const cardCount = useMemo(() => (profileId && course ? courseCards(Object.values(state.srs[profileId] ?? {}), course).length : 0), [state.srs, profileId, course]);
  const ctx: QuestContext = useMemo(
    () => ({
      track,
      dailyMinutes: profile?.dailyMinutes,
      limitMinutes: profile?.parental?.dailyLimitMinutes ?? null,
      hasReviewCards: cardCount > 0,
      hasSpelling: course ? spellingWordList(course).length > 0 : false,
      canMatch: course ? speedReadiness(course, progress, track).ready : false,
      mistakeCount: course ? courseMistakeCount(course, progress) : 0,
    }),
    [track, profile?.dailyMinutes, profile?.parental?.dailyLimitMinutes, cardCount, course, progress],
  );
  const tz = tzOffsetMinutesEast();
  const board = useMemo(() => questBoard(progress, profileId ?? 'none', Date.now(), tz, ctx), [progress, profileId, tz, ctx]);
  const storedDay = progress.quests?.day;
  useEffect(() => {
    if (!profileId || storedDay === board.day) return;
    dispatch({ type: 'ensureQuests', profileId, quests: generateQuests(profileId, board.day, ctx), day: board.day });
  }, [dispatch, profileId, storedDay, board.day, ctx]);
  const reward = useMemo(() => chestReward(progress, track), [progress, track]);
  const claim = useCallback(() => {
    if (!profileId || board.chest !== 'ready') return undefined;
    dispatch({ type: 'claimChest', profileId, track, now: Date.now(), tzOffsetMinutes: tzOffsetMinutesEast() });
    return reward;
  }, [dispatch, profileId, board.chest, track, reward]);
  return { rows: board.rows, doneCount: board.doneCount, chest: board.chest, reward, claim, track };
}

/** The family league of every learner on this phone: this week's board, last week's winners and weeks won. */
export function useFamilyLeague(weekOffset = 0): {
  board: LeagueBoard;
  lastWeekWinners: LeagueRow[];
  weeksWon: number;
  /** Learners taking part (a league needs at least 2). */
  players: number;
  /** The active learner takes part. */
  takingPart: boolean;
  setTakingPart: (on: boolean) => void;
} {
  const { state, dispatch } = useAppStore();
  const activeId = state.activeProfileId;
  const entries: LeagueEntry[] = useMemo(() => state.profiles.map((p) => ({ profile: p, progress: state.progress[p.id] ?? emptyProgress() })), [state.profiles, state.progress]);
  const tz = tzOffsetMinutesEast();
  return useMemo(() => {
    const now = Date.now();
    const me = state.profiles.find((p) => p.id === activeId);
    return {
      board: familyLeague(entries, now, tz, activeId, weekOffset),
      lastWeekWinners: leagueWinners(familyLeague(entries, now, tz, activeId, weekOffset + 1)),
      weeksWon: activeId ? weeksWon(activeId, entries, now, tz) : 0,
      players: state.profiles.filter((p) => inLeague(p)).length,
      takingPart: me ? inLeague(me) : false,
      setTakingPart: (on: boolean) => {
        if (activeId) dispatch({ type: 'updatePrefs', profileId: activeId, patch: { familyLeague: on }, now: Date.now() });
      },
    };
  }, [entries, tz, activeId, weekOffset, state.profiles, dispatch]);
}

/** Save a quick match round or a Fix mistakes session for the active profile; `save` returns the XP actually paid. */
export function usePractice(): {
  save: (kind: PracticeKind, xp: number, minutes: number, extra?: { matches?: number; fixedIds?: string[] }) => number;
  /** XP that `save` would pay now (daily ceilings applied). */
  allowed: (kind: PracticeKind, xp: number) => number;
  /** Best quick match round in this course. */
  speedBest: number;
  /** Quick match round XP already earned today. */
  roundXpToday: number;
  /** Mistakes waiting to be fixed in this course. */
  mistakeCount: number;
} {
  const { dispatch } = useAppStore();
  const profile = useActiveProfile();
  const info = useCourse();
  const { progress } = useProgress();
  const profileId = profile?.id ?? null;
  const course = info?.course;
  const courseId = course?.id ?? null;
  const allowed = useCallback((kind: PracticeKind, xp: number) => practiceXpAllowed(progress, kind, xp, Date.now(), tzOffsetMinutesEast()), [progress]);
  const save = useCallback(
    (kind: PracticeKind, xp: number, minutes: number, extra: { matches?: number; fixedIds?: string[] } = {}) => {
      if (!profileId || !courseId) return 0;
      const now = Date.now();
      const tz = tzOffsetMinutesEast();
      const paid = practiceXpAllowed(progress, kind, xp, now, tz);
      dispatch({ type: 'recordPractice', profileId, kind, courseId, xp, minutes, matches: extra.matches, fixedIds: extra.fixedIds, now, tzOffsetMinutes: tz });
      return paid;
    },
    [dispatch, profileId, courseId, progress],
  );
  const roundXpToday = activityOn(progress, localDay(Date.now(), tzOffsetMinutesEast())).roundXp ?? 0;
  return {
    save,
    allowed,
    speedBest: courseId ? (progress.speedBest?.[courseId] ?? 0) : 0,
    roundXpToday,
    mistakeCount: course ? courseMistakeCount(course, progress) : 0,
  };
}

/** Spelling practice for the active profile's course: stages, word records, overview and a way to save a session. */
export function useSpelling() {
  const { dispatch } = useAppStore();
  const profile = useActiveProfile();
  const info = useCourse();
  const { progress } = useProgress();
  const profileId = profile?.id ?? null;
  const course = info?.course;
  const lang = course?.targetLang ?? 'en';
  const stages = useMemo(() => (course ? spellingStages(course) : []), [course]);
  const words = useMemo(() => (course ? spellingWordList(course) : []), [course]);
  const records = useMemo(() => progress.spelling ?? {}, [progress.spelling]);
  const overview = useMemo(() => spellingOverview(words, lang, records, Date.now()), [words, lang, records]);
  const save = useCallback(
    (results: SpellingResult[], summary: SpellingSummary, minutes?: number) => {
      if (profileId && results.length) dispatch({ type: 'recordSpelling', profileId, lang, results, summary, now: Date.now(), tzOffsetMinutes: tzOffsetMinutesEast(), minutes });
    },
    [dispatch, profileId, lang],
  );
  return {
    course,
    lang,
    track: profile?.track ?? 'adult',
    ttsLocale: info?.ttsLocale ?? 'en-US',
    stages,
    words,
    records,
    overview,
    sessions: progress.spellingSessions ?? 0,
    bestRun: progress.spellingBestRun ?? 0,
    save,
  };
}
