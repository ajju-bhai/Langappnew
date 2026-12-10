import { useCallback, useMemo } from 'react';
import { flattenUnits, getCourse, ttsLocaleFor, type Course, type Unit } from '../core';
import {
  currentStreak,
  emptyProgress,
  isUnitUnlocked,
  nextLesson,
  type Progress,
  type SessionSummary,
  type UserProfile,
} from '../core/engine';
import { dueCards, type Grade, type SrsCard } from '../core/srs';
import { useAppStore } from './AppStore';

export function tzOffsetMinutesEast(date: Date = new Date()): number {
  return -date.getTimezoneOffset();
}

export function newId(prefix = 'p'): string {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

/** App readiness + profile list management. */
export function useProfiles() {
  const { state, dispatch } = useAppStore();
  const addProfile = useCallback(
    (input: Omit<UserProfile, 'id' | 'createdAt'>, makeActive = true): UserProfile => {
      const profile: UserProfile = { ...input, id: newId('prof'), createdAt: Date.now() };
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
  return { ready: state.hydrated, profiles: state.profiles, activeProfileId: state.activeProfileId, addProfile, setActiveProfile, updateProfile, removeProfile };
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
    (lessonId: string, summary: SessionSummary, words: string[] = []) => {
      if (!profileId) return;
      const now = Date.now();
      dispatch({ type: 'recordLesson', profileId, lessonId, summary, words, now, tzOffsetMinutes: tzOffsetMinutesEast() });
    },
    [dispatch, profileId],
  );
  const awardSticker = useCallback(
    (stickerId: string) => {
      if (profileId) dispatch({ type: 'awardSticker', profileId, stickerId, now: Date.now() });
    },
    [dispatch, profileId],
  );
  /** Streak to display now (0 if a day was missed). */
  const streakNow = useMemo(() => currentStreak(progress, Date.now(), tzOffsetMinutesEast()), [progress]);
  return { progress, streakNow, recordLesson, awardSticker };
}

export interface CourseInfo {
  course: Course;
  /** All units across levels in order. */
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

/** Convenience: unlock state + next lesson for the active course. */
export function useCoursePath() {
  const info = useCourse();
  const { progress } = useProgress();
  return useMemo(() => {
    if (!info) return null;
    return {
      ...info,
      unlockedFlags: info.units.map((_, i) => isUnitUnlocked(info.units, i, progress)),
      next: nextLesson(info.units, progress),
    };
  }, [info, progress]);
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
      if (profileId) dispatch({ type: 'srsReview', profileId, cardId, grade, now: Date.now() });
    },
    [dispatch, profileId],
  );
  const getDue = useCallback((now: number = Date.now()) => dueCards(cards, now), [cards]);
  return { cards, addWords, review: reviewCard, getDue };
}
