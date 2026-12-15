import type { ContentPack, Course, Language, PlacementBank } from '../types';
import { englishPack } from './en';
import { frenchPack } from './fr';
import { hindiPack } from './hi';
import { tamilPack } from './ta';
import { germanPack } from './de';
import { japanesePack } from './ja';

export { englishPack, englishKidsCourse, englishTeenCourse, englishAdultCourse, mergeGlossary, LEGACY_LESSON_IDS, LEGACY_COURSE_IDS } from './en';
export { frenchPack, frenchKidsCourse, frenchTeenCourse, frenchAdultCourse } from './fr';
export { hindiPack, hindiKidsCourse, hindiTeenCourse, hindiAdultCourse } from './hi';
export { tamilPack, tamilKidsCourse, tamilTeenCourse, tamilAdultCourse } from './ta';
export { germanPack, germanKidsCourse, germanTeenCourse, germanAdultCourse } from './de';
export { japanesePack, japaneseKidsCourse, japaneseTeenCourse, japaneseAdultCourse } from './ja';

/** Every pack bundled with the app. Add a language by adding its pack here (plus its core/lang data). */
export const ALL_PACKS: readonly ContentPack[] = [englishPack, frenchPack, hindiPack, tamilPack, germanPack, japanesePack];

export function allCourses(packs: readonly ContentPack[] = ALL_PACKS): Course[] {
  return packs.flatMap((p) => p.courses);
}

export function getCourse(courseId: string, packs: readonly ContentPack[] = ALL_PACKS): Course | undefined {
  return allCourses(packs).find((c) => c.id === courseId);
}

export function getLanguage(code: string, packs: readonly ContentPack[] = ALL_PACKS): Language | undefined {
  for (const p of packs) {
    const l = p.languages.find((x) => x.code === code);
    if (l) return l;
  }
  return undefined;
}

/** TTS locale for the language being learned in a course (falls back to the raw code). */
export function ttsLocaleFor(course: Course, packs: readonly ContentPack[] = ALL_PACKS): string {
  return getLanguage(course.targetLang, packs)?.ttsLocale ?? course.targetLang;
}

/** Courses for a learning track: kids -> kids, teen -> teen, adult -> adult. English comes first. */
export function coursesForTrack(track: 'kids' | 'teen' | 'adult', packs: readonly ContentPack[] = ALL_PACKS): Course[] {
  return allCourses(packs).filter((c) => c.track === track);
}

/** The course for a track in a language ('en', 'fr'), falling back to the track's first course. */
export function courseFor(track: 'kids' | 'teen' | 'adult', lang: string, packs: readonly ContentPack[] = ALL_PACKS): Course | undefined {
  const list = coursesForTrack(track, packs);
  return list.find((c) => c.targetLang === lang) ?? list[0];
}

/** Languages that have at least one course, in pack order. */
export function learnableLanguages(packs: readonly ContentPack[] = ALL_PACKS): Language[] {
  return packs.flatMap((p) => p.languages.filter((l) => p.courses.some((c) => c.targetLang === l.code)));
}

export function getPlacementBank(bankId: string, packs: readonly ContentPack[] = ALL_PACKS): PlacementBank | undefined {
  for (const p of packs) {
    const b = p.placementBanks?.find((x) => x.id === bankId);
    if (b) return b;
  }
  return undefined;
}

/** The placement bank of a course, if it has one with items. */
export function placementBankFor(course: Course, packs: readonly ContentPack[] = ALL_PACKS): PlacementBank | undefined {
  const bank = course.placementBankId ? getPlacementBank(course.placementBankId, packs) : undefined;
  return bank && bank.stages.some((s) => s.items.length > 0) ? bank : undefined;
}
