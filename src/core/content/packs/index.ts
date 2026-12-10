import type { ContentPack, Course, Language } from '../types';
import { englishKidsPack } from './englishKids';
import { englishAdultPack } from './englishAdults';
import { spanishAdultPack } from './spanishAdults';

export { englishKidsPack, englishAdultPack, spanishAdultPack };

export const ALL_PACKS: readonly ContentPack[] = [englishKidsPack, englishAdultPack, spanishAdultPack];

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

/** Courses suitable for a learning track (teen uses adult courses). */
export function coursesForTrack(track: 'kids' | 'teen' | 'adult', packs: readonly ContentPack[] = ALL_PACKS): Course[] {
  const want = track === 'teen' ? 'adult' : track;
  return allCourses(packs).filter((c) => c.track === want);
}
