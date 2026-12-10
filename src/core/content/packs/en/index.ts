import type { ContentPack, Course, GlossaryEntry } from '../../types';
import { level as k1, glossary as k1g } from './kids/k1';
import { level as k2, glossary as k2g } from './kids/k2';
import { level as k3, glossary as k3g } from './kids/k3';
import { level as k4, glossary as k4g } from './kids/k4';
import { phonics as kidsPhonics } from './kids/phonics';
import { level as t1, glossary as t1g } from './teen/t1';
import { level as t2, glossary as t2g } from './teen/t2';
import { level as t3, glossary as t3g } from './teen/t3';
import { level as t4, glossary as t4g } from './teen/t4';
import { level as a1, glossary as a1g } from './adult/a1';
import { level as a2, glossary as a2g } from './adult/a2';
import { level as b1, glossary as b1g } from './adult/b1';
import { level as b2, glossary as b2g } from './adult/b2';
import { level as c1, glossary as c1g } from './adult/c1';
import { bank as kidsBank } from './placement/kids';
import { bank as teenBank } from './placement/teen';
import { bank as adultBank } from './placement/adult';

export { LEGACY_LESSON_IDS, LEGACY_COURSE_IDS } from './legacy';

/** Merge glossary lists; the first entry for a word + part of speech wins. */
export function mergeGlossary(lists: ReadonlyArray<readonly GlossaryEntry[]>): GlossaryEntry[] {
  const seen = new Set<string>();
  const out: GlossaryEntry[] = [];
  for (const g of lists.flat()) {
    const key = `${g.word.toLowerCase()}|${g.pos}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(g);
  }
  return out;
}

export const englishKidsCourse: Course = {
  id: 'en-kids',
  title: 'English for Kids',
  track: 'kids',
  sourceLang: 'any',
  targetLang: 'en',
  levels: [k1, k2, k3, k4],
  glossary: mergeGlossary([k1g, k2g, k3g, k4g]),
  phonics: kidsPhonics,
  placementBankId: kidsBank.id,
};

export const englishTeenCourse: Course = {
  id: 'en-teen',
  title: 'English for Teens',
  track: 'teen',
  sourceLang: 'any',
  targetLang: 'en',
  levels: [t1, t2, t3, t4],
  glossary: mergeGlossary([t1g, t2g, t3g, t4g]),
  placementBankId: teenBank.id,
};

export const englishAdultCourse: Course = {
  id: 'en-adult',
  title: 'English for Adults',
  track: 'adult',
  sourceLang: 'any',
  targetLang: 'en',
  levels: [a1, a2, b1, b2, c1],
  glossary: mergeGlossary([a1g, a2g, b1g, b2g, c1g]),
  placementBankId: adultBank.id,
};

export const englishPack: ContentPack = {
  manifest: { id: 'en', version: 2, title: 'English' },
  languages: [{ code: 'en', name: 'English', nativeName: 'English', ttsLocale: 'en-US' }],
  courses: [englishKidsCourse, englishTeenCourse, englishAdultCourse],
  placementBanks: [kidsBank, teenBank, adultBank],
};
