/** Pure helpers for the "Who's learning?" screen (no React). */
import type { AgeTrack, Course } from '../../../core/content/types';
import { courseFor, getCourse } from '../../../core/content/packs';
import { currentStreak, defaultParental, isTestedOut, type AgeBand, type Progress, type UserProfile } from '../../../core/engine';
import { continueInfo } from '../../../state/selectors';
import { learnerLanguages, splitLanguages } from './languages';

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
  /** "English · Hindi": the languages this learner is learning. */
  languagesLabel: string;
  languageCount: number;
  /** The languages this learner is learning, for chips on their card (the current one first). */
  languages: Array<{ lang: string; title: string; glyph: string; current: boolean }>;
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
  const langs = splitLanguages(learnerLanguages(profile, progress)).learning;
  /** The language the learner is on now comes first, then the others in app order. */
  const ordered = [...langs].sort((x, y) => Number(y.current) - Number(x.current));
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
    languagesLabel: ordered.map((l) => l.title).join(' · '),
    languageCount: ordered.length,
    languages: ordered.map((l) => ({ lang: l.lang, title: l.title, glyph: l.glyph, current: l.current })),
    spoken: `${profile.name}, ${label}, learning ${ordered.map((l) => l.title).join(' and ')}, level ${level}, ${streakLabel}${profile.id === activeId ? ', current learner' : ''}`,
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

// ------------------------------------------------------------------ a list that stays tidy as it grows

/** The most learners one phone keeps. Past this, a learner has to be removed before another is added. */
export const MAX_LEARNERS = 12;

export function canAddLearner(count: number): boolean {
  return count < MAX_LEARNERS;
}

/** Search and track filters appear once the list is long enough to need them. */
export function showFinder(count: number): boolean {
  return count > 5;
}

export type TrackFilter = AgeTrack | 'all';

/** Learners whose name contains `query` (case and accents ignored) and who are on `track` ('all' keeps everyone). */
export function filterLearners<T extends Pick<LearnerSummary, 'name' | 'track'>>(list: readonly T[], query: string, track: TrackFilter): T[] {
  const fold = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const q = fold(query);
  return list.filter((l) => (track === 'all' || l.track === track) && (!q || fold(l.name).includes(q)));
}

/** How many learners are on each track, for the filter chips. */
export function trackCounts(list: readonly Pick<LearnerSummary, 'track'>[]): Record<TrackFilter, number> {
  const out: Record<TrackFilter, number> = { all: list.length, kids: 0, teen: 0, adult: 0 };
  for (const l of list) out[l.track] += 1;
  return out;
}

/** The current learner (shown as a full card) and everyone else (shown as compact rows), in the given order. */
export function splitLearners<T extends Pick<LearnerSummary, 'active'>>(list: readonly T[]): { current: T | undefined; others: T[] } {
  return { current: list.find((l) => l.active), others: list.filter((l) => !l.active) };
}

/** "Showing 3 of 9" style text when a filter hides some learners. */
export function shownText(shown: number, total: number): string {
  return shown === total ? (total === 1 ? '1 learner' : `${total} learners`) : `Showing ${shown} of ${total}`;
}

// ------------------------------------------------------------------ moving a learner to another track

const AGE_BANDS: Readonly<Record<AgeTrack, AgeBand>> = { kids: '4-8', teen: '9-15', adult: '16+' };

/**
 * The profile change that moves a learner to another track. They keep the language they are learning (the course for
 * the new track in the same language), and every lesson, star, streak and sticker stays on the profile, so moving back
 * later picks up where they were. A learner moving into the kids track gets the grown-up controls if they had none.
 */
export function trackSwitchPatch(profile: UserProfile, track: AgeTrack): Partial<Omit<UserProfile, 'id'>> {
  if (profile.track === track) return {};
  const lang = getCourse(profile.courseId)?.targetLang ?? 'en';
  const course = courseFor(track, lang);
  return {
    track,
    ageBand: AGE_BANDS[track],
    ...(course ? { courseId: course.id } : {}),
    ...(track === 'kids' && !profile.parental ? { parental: defaultParental() } : {}),
  };
}

/** Moving a learner out of the kids track takes a grown-up, the same as removing a child's profile. */
export function switchNeedsGate(from: AgeTrack, to: AgeTrack): boolean {
  return from === 'kids' && to !== 'kids';
}

/** What changes for the learner, said plainly in the confirm dialog. */
export function trackSwitchMessage(name: string, from: AgeTrack, to: AgeTrack, progressInNew: boolean): string {
  const kept = `${name}'s ${trackLabel(from)} lessons, stars and streak are kept, so switching back picks up where they left off.`;
  const start = progressInNew ? `${trackLabel(to)} carries on from ${name}'s earlier lessons there.` : `${trackLabel(to)} starts at its first level. A level check can skip ahead.`;
  return `${kept} ${start}`;
}

/** True when the learner has finished any lesson of a course (used to word the switch message). */
export function hasProgressIn(courseId: string | undefined, progress: Progress | undefined): boolean {
  if (!courseId || !progress) return false;
  return Object.keys(progress.completedLessons).some((id) => id.startsWith(`${courseId}.`));
}

// ------------------------------------------------------------------ one card per person

/** Name folded for comparing ("Zoë " and "zoe" are the same person's name). */
export function nameKey(name: string): string {
  return name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
}

export interface DuplicateGroup {
  name: string;
  /** The record that stays: the current learner when they are in the group, otherwise the oldest. */
  keepId: string;
  /** The records whose progress moves into keepId. */
  dropIds: string[];
}

/**
 * Learners added more than once under the same name (often one record per language before a learner could hold
 * several languages). Each group can be joined into one learner without losing progress.
 */
export function findDuplicates(profiles: readonly Pick<UserProfile, 'id' | 'name' | 'createdAt'>[], activeId: string | null): DuplicateGroup[] {
  const groups = new Map<string, Pick<UserProfile, 'id' | 'name' | 'createdAt'>[]>();
  for (const p of sortLearners(profiles)) {
    const k = nameKey(p.name);
    if (!k) continue;
    groups.set(k, [...(groups.get(k) ?? []), p]);
  }
  const out: DuplicateGroup[] = [];
  for (const list of groups.values()) {
    if (list.length < 2) continue;
    const keep = list.find((p) => p.id === activeId) ?? list[0]!;
    out.push({ name: keep.name, keepId: keep.id, dropIds: list.filter((p) => p.id !== keep.id).map((p) => p.id) });
  }
  return out;
}

/** Joining away a kids record removes a child's profile, so it takes a grown-up. */
export function mergeNeedsGate(drops: readonly Pick<UserProfile, 'track'>[]): boolean {
  return drops.some((p) => p.track === 'kids');
}

/** What joining does, said plainly. */
export function mergeMessage(keep: Pick<UserProfile, 'name' | 'track'>, drops: readonly Pick<UserProfile, 'track'>[], languages: readonly string[]): string {
  const langs = languages.length > 1 ? `${languages.slice(0, -1).join(', ')} and ${languages[languages.length - 1]}` : languages[0] ?? 'their language';
  const tracks = drops.some((d) => d.track !== keep.track) ? ` ${keep.name} stays on ${trackLabel(keep.track)}; lessons from other tracks are kept and come back if the track is changed.` : '';
  return `${drops.length + 1} records become one learner learning ${langs}. Every lesson, star and level check is kept.${tracks}`;
}

// ------------------------------------------------------------------ quick switch from a home screen

/** A child moving to a grown-up's or young learner's profile, or opening the full learners page, needs a grown-up. */
export function quickSwitchNeedsGate(fromTrack: AgeTrack | undefined, to: AgeTrack | 'all'): boolean {
  return fromTrack === 'kids' && to !== 'kids';
}

/** Learners in the quick switcher: the current one first, then everyone else in the learners page order. */
export function switcherOrder<T extends Pick<UserProfile, 'createdAt' | 'name' | 'id'>>(profiles: readonly T[], activeId: string | undefined): T[] {
  const sorted = sortLearners(profiles);
  const i = sorted.findIndex((p) => p.id === activeId);
  return i <= 0 ? sorted : [sorted[i]!, ...sorted.slice(0, i), ...sorted.slice(i + 1)];
}
