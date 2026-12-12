/** Tester panel models. Pure TS, relative imports only (unit-tested). */
import type { AgeTrack, Course } from '../../../core/content/types';
import { isPlayableUnit } from '../../../core/content/query';
import { allCourses, coursesForTrack } from '../../../core/content/packs';
import type { AgeBand, Parental, UserProfile } from '../../../core/engine';

export interface TesterTrack {
  track: AgeTrack;
  ageBand: AgeBand;
  /** Label used on the quick-switch buttons. */
  label: string;
  /** Name given to a profile the panel creates. */
  profileName: string;
  glyph: string;
}

export const TESTER_TRACKS: readonly TesterTrack[] = [
  { track: 'kids', ageBand: '4-8', label: 'Kids', profileName: 'Tester (Kids)', glyph: '🐣' },
  { track: 'teen', ageBand: '9-15', label: 'Young learner', profileName: 'Tester (Young learner)', glyph: '🎧' },
  { track: 'adult', ageBand: '16+', label: 'Adult', profileName: 'Tester (Adult)', glyph: '🧭' },
];

export function testerTrack(track: AgeTrack): TesterTrack {
  return TESTER_TRACKS.find((t) => t.track === track)!;
}

/** Fields for `addProfile` when the panel has to create a test profile of a track (undefined if no course exists for it). */
export function testProfileFields(track: AgeTrack): Omit<UserProfile, 'id' | 'createdAt' | 'prefs'> | undefined {
  const course = coursesForTrack(track)[0];
  if (!course) return undefined;
  const info = testerTrack(track);
  const parental: Parental | undefined = track === 'kids' ? { allowSkip: false, allowFreeBrowse: false, dailyLimitMinutes: null, speakingEnabled: true } : undefined;
  return {
    name: info.profileName,
    track,
    ageBand: info.ageBand,
    courseId: course.id,
    goal: track === 'kids' ? undefined : 'everyday',
    dailyMinutes: track === 'kids' ? undefined : 10,
    avatar: info.glyph,
    parental,
  };
}

/** First existing profile of a track. A profile named like a test profile wins so real learners are not switched to by accident. */
export function pickProfileOfTrack<T extends Pick<UserProfile, 'track' | 'name'>>(profiles: readonly T[], track: AgeTrack): T | undefined {
  const same = profiles.filter((p) => p.track === track);
  return same.find((p) => p.name === testerTrack(track).profileName) ?? same[0];
}

export interface PanelLesson {
  id: string;
  title: string;
  number: number;
}
export interface PanelUnit {
  id: string;
  title: string;
  comingSoon: boolean;
  lessons: PanelLesson[];
}
export interface PanelLevel {
  id: string;
  code: string;
  title: string;
  comingSoon: boolean;
  units: PanelUnit[];
  lessonCount: number;
}
export interface PanelCourse {
  id: string;
  title: string;
  track: AgeTrack;
  levels: PanelLevel[];
  lessonCount: number;
}

export function panelCourse(course: Course): PanelCourse {
  const levels: PanelLevel[] = course.levels.map((level) => {
    const units: PanelUnit[] = level.units.map((unit) => ({
      id: unit.id,
      title: unit.title,
      comingSoon: !isPlayableUnit(level, unit),
      lessons: unit.lessons.map((l, i) => ({ id: l.id, title: l.title, number: i + 1 })),
    }));
    const lessonCount = units.reduce((s, u) => s + (u.comingSoon ? 0 : u.lessons.length), 0);
    return { id: level.id, code: level.code, title: level.title, comingSoon: level.status !== 'available' || lessonCount === 0, units, lessonCount };
  });
  return { id: course.id, title: course.title, track: course.track, levels, lessonCount: levels.reduce((s, l) => s + l.lessonCount, 0) };
}

/** Every registered course for the panel, kids first. */
export function panelCourses(): PanelCourse[] {
  const order: Record<AgeTrack, number> = { kids: 0, teen: 1, adult: 2 };
  return allCourses()
    .map(panelCourse)
    .sort((a, b) => order[a.track] - order[b.track]);
}

/** Level choices for the kids map picker (K1-K4): code, title and whether it has content. */
export function levelPickerOptions(course: Course): Array<{ id: string; code: string; title: string; comingSoon: boolean }> {
  return course.levels.map((l) => ({ id: l.id, code: l.code, title: l.title, comingSoon: l.status !== 'available' || l.units.length === 0 }));
}
