/** Pure helpers for the "Who's learning?" screen (no React). */
import type { AgeTrack, Course } from '../../../core/content/types';
import { currentStreak, isTestedOut, type Progress, type UserProfile } from '../../../core/engine';
import { continueInfo } from '../../../state/selectors';

export const TRACK_LABELS: Readonly<Record<AgeTrack, string>> = { kids: 'Kids', teen: 'Young learner', adult: 'Adult' };

export function trackLabel(track: AgeTrack): string {
  return TRACK_LABELS[track];
}

/** Stable order: the order the learners were added, then name. The active learner is not moved. */
export function sortLearners<T extends Pick<UserProfile, 'createdAt' | 'name' | 'id'>>(profiles: readonly T[]): T[] {
  return [...profiles].sort((a, b) => a.createdAt - b.createdAt || a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
}

/** Emoji avatars show as pictures; keywords like 'owl' / 'initial' fall back to initials. */
export function avatarEmoji(avatar: string): string | undefined {
  return /\p{Extended_Pictographic}/u.test(avatar) ? avatar : undefined;
}

/** "A1 - Starter" style text for the level the learner is on (or the last level when everything is done). */
export function levelText(course: Course | undefined, progress: Progress | undefined): string {
  if (!course || !progress) return 'Not started';
  const cont = continueInfo(course, progress);
  if (cont) return `${cont.level.code} ${cont.level.title}`;
  const available = course.levels.filter((l) => l.status === 'available');
  const last = available[available.length - 1];
  return last ? `${last.code} ${last.title}` : 'Not started';
}

/** Lessons finished in the level the learner is on (a tested-out unit counts all its lessons), and how many it has. */
export function levelProgress(course: Course | undefined, progress: Progress | undefined): { done: number; total: number } {
  if (!course) return { done: 0, total: 0 };
  const cont = progress ? continueInfo(course, progress) : undefined;
  const available = course.levels.filter((l) => l.status === 'available');
  const level = cont?.level ?? (progress && Object.keys(progress.completedLessons).length ? available[available.length - 1] : available[0]);
  if (!level) return { done: 0, total: 0 };
  let done = 0;
  let total = 0;
  for (const unit of level.units) {
    const testedOut = !!progress && isTestedOut(unit, progress, level.id);
    for (const lesson of unit.lessons) {
      total += 1;
      if (testedOut || progress?.completedLessons[lesson.id]) done += 1;
    }
  }
  return { done, total };
}

/** "5 lessons done" style text. */
export function lessonsText(n: number): string {
  if (n <= 0) return 'No lessons yet';
  return n === 1 ? '1 lesson done' : `${n} lessons done`;
}

export function streakText(days: number): string {
  if (days <= 0) return 'No streak yet';
  return days === 1 ? '1 day streak' : `${days} day streak`;
}

export interface LearnerSummary {
  id: string;
  name: string;
  track: AgeTrack;
  trackLabel: string;
  level: string;
  streak: number;
  streakLabel: string;
  /** Lessons finished in the whole course. */
  lessonsDone: number;
  lessonsLabel: string;
  /** Lessons done and total in the current level, for the card's progress bar. */
  levelDone: number;
  levelTotal: number;
  emoji: string | undefined;
  active: boolean;
  /** Removing a kids profile needs the parent gate. */
  removeNeedsGate: boolean;
  /** Spoken description for screen readers. */
  spoken: string;
}

export function summarizeLearner(profile: UserProfile, course: Course | undefined, progress: Progress | undefined, activeId: string | null, now: number, tzOffsetMinutes: number): LearnerSummary {
  const streak = progress ? currentStreak(progress, now, tzOffsetMinutes) : 0;
  const level = levelText(course, progress);
  const label = trackLabel(profile.track);
  const streakLabel = streakText(streak);
  const lessonsDone = progress ? Object.keys(progress.completedLessons).length : 0;
  const lp = levelProgress(course, progress);
  return {
    id: profile.id,
    name: profile.name,
    track: profile.track,
    trackLabel: label,
    level,
    streak,
    streakLabel,
    lessonsDone,
    lessonsLabel: lessonsText(lessonsDone),
    levelDone: lp.done,
    levelTotal: lp.total,
    emoji: avatarEmoji(profile.avatar),
    active: profile.id === activeId,
    removeNeedsGate: profile.track === 'kids',
    spoken: `${profile.name}, ${label}, level ${level}, ${streakLabel}${profile.id === activeId ? ', current learner' : ''}`,
  };
}

/** Home route of a learner. */
export function homeFor(track: AgeTrack): '/kids' | '/learn' {
  return track === 'kids' ? '/kids' : '/learn';
}

/** The family picker is shown at launch only when more than one learner shares the phone. */
export function showPickerAtLaunch(learnerCount: number): boolean {
  return learnerCount >= 2;
}
