import { getLang } from '../lang';
import { metaphone } from './metaphone';

export { metaphone };

/** Phonetic key of one word in the given language (English: simplified Metaphone; see core/lang/*). */
export function phoneticKey(word: string, lang: string = 'en'): string {
  return getLang(lang).phoneticKey(word);
}

/** True when two words share a non-empty phonetic key. */
export function soundsAlike(a: string, b: string, lang: string = 'en'): boolean {
  const ka = phoneticKey(a, lang);
  return ka !== '' && ka === phoneticKey(b, lang);
}
