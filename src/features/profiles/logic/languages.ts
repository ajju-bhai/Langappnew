/**
 * One learner, several languages. Each language is its own course for the learner's track, and progress is kept by
 * lesson id, so English, French and Hindi each keep their own stars, level and level check on the same profile.
 * Adding a language never needs a new learner.
 */
import type { AgeTrack } from '../../../core/content/types';
import { coursesForTrack, getCourse } from '../../../core/content/packs';
import { placementFor, type Progress, type UserProfile } from '../../../core/engine';
import { LANGUAGE_OPTIONS, type LearnLang } from '../../onboarding/logic/options';
import { levelText } from './learners';

export interface LearnerLanguage {
  lang: LearnLang;
  title: string;
  nativeName: string;
  glyph: string;
  courseId: string;
  /** The language the learner is on now. */
  current: boolean;
  /** Has finished a lesson or taken the level check in this language. */
  started: boolean;
  lessonsDone: number;
  /** "T2 First words" for a started language, or what the course starts with. */
  level: string;
  /** One-line blurb for a language not started yet. */
  blurb: string;
}

/** Every language the learner's track offers, in app order, with how far the learner is in each. */
export function learnerLanguages(profile: Pick<UserProfile, 'track' | 'courseId'>, progress: Progress | undefined): LearnerLanguage[] {
  const courses = coursesForTrack(profile.track);
  const out: LearnerLanguage[] = [];
  for (const o of LANGUAGE_OPTIONS) {
    const course = courses.find((c) => c.targetLang === o.lang);
    if (!course) continue;
    const prefix = `${course.id}.`;
    const lessonsDone = progress ? Object.keys(progress.completedLessons).filter((id) => id.startsWith(prefix)).length : 0;
    const placed = !!progress && !!placementFor(progress, course.id);
    const current = profile.courseId === course.id;
    const started = lessonsDone > 0 || placed;
    out.push({
      lang: o.lang,
      title: o.title,
      nativeName: o.nativeName,
      glyph: o.glyph,
      courseId: course.id,
      current,
      started,
      lessonsDone,
      level: started || current ? levelText(course, progress) : `${course.levels[0]?.code ?? ''} ${course.levels[0]?.title ?? ''}`.trim(),
      blurb: o.blurb[profile.track],
    });
  }
  return out;
}

/** The languages the learner is learning (the current one and any started), and the ones they could add. */
export function splitLanguages(list: readonly LearnerLanguage[]): { learning: LearnerLanguage[]; more: LearnerLanguage[] } {
  return { learning: list.filter((l) => l.current || l.started), more: list.filter((l) => !l.current && !l.started) };
}

/** "English · Hindi" for a learner's card. */
export function languagesLabel(list: readonly LearnerLanguage[]): string {
  return splitLanguages(list).learning.map((l) => l.title).join(' · ');
}

/** Name of the language the learner is on now ("Hindi"), from their course. */
export function currentLanguage(profile: Pick<UserProfile, 'courseId'>): LearnerLanguage['lang'] {
  return (getCourse(profile.courseId)?.targetLang ?? 'en') as LearnLang;
}

/** The profile change that moves a learner to another language on the same track (nothing when it is the same). */
export function languageSwitchPatch(profile: Pick<UserProfile, 'track' | 'courseId'>, lang: string): { courseId?: string } {
  const course = coursesForTrack(profile.track).find((c) => c.targetLang === lang);
  return course && course.id !== profile.courseId ? { courseId: course.id } : {};
}

/** A child starting a brand-new language takes a grown-up; moving between languages they already learn does not. */
export function addLanguageNeedsGate(track: AgeTrack, language: Pick<LearnerLanguage, 'started' | 'current'>): boolean {
  return track === 'kids' && !language.started && !language.current;
}
