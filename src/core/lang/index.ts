import type { LangData } from './types';
import { de } from './de';
import { en } from './en';
import { fr } from './fr';
import { hi } from './hi';
import { ta } from './ta';
import { ja } from './ja';
import { metaphone } from '../speech/metaphone';

export * from './types';

const registry = new Map<string, LangData>();

/** Register (or replace) language data. Adding a language to the app = registering one LangData + a content pack. */
export function registerLang(data: LangData): void {
  registry.set(data.code, data);
}

registerLang(en);
registerLang(fr);
registerLang(hi);
registerLang(ta);
registerLang(de);
registerLang(ja);

/** Minimal rules for languages with no registered data: lower-case, strip punctuation, accents-insensitive keys. */
export function fallbackLang(code: string): LangData {
  return {
    code,
    contractionRules: [],
    numberWords: [],
    stopwords: [],
    linkingWords: { sequence: [], contrast: [], addition: [], cause: [], conclusion: [] },
    irregularVerbs: [],
    tenseMarkers: { pastAux: [], presentAux: [], futureMarkers: [], perfectAux: [], pastTimeWords: [], presentTimeWords: [], futureTimeWords: [] },
    misspellings: {},
    aAnExceptions: { an: [], a: [] },
    minimalPairs: [],
    weakWords: {},
    formal: { slang: [] },
    phonicsHints: {},
    letters: { greeting: [], formalSalutations: [], closingsFormal: [], closingsInformal: [] },
    phoneticKey: (w) => w.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, ''),
  };
}

export function hasLang(code: string): boolean {
  return registry.has(code);
}

/** Registered data for `code`, or a minimal fallback rule set (never throws). Region suffixes are ignored ('en-US' -> 'en'). */
export function getLang(code: string = 'en'): LangData {
  const base = code.split('-')[0]!.toLowerCase();
  return registry.get(base) ?? fallbackLang(base);
}

export { metaphone };
