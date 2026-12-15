/** Text normalisation and fuzzy matching used by type_answer / cloze / tile grading and speech scoring. */
import { getLang } from '../lang';

/**
 * Lower-case, unify curly quotes, expand contractions (rules come from the language registry),
 * strip punctuation and collapse whitespace.
 * "Don't  worry!" -> "do not worry"
 */
export function normalizeText(input: string, lang: string = 'en'): string {
  let s = input
    .normalize('NFC')
    .toLowerCase()
    .replace(/[‘’‛ʼ`´]/g, "'")
    .replace(/[“”„]/g, '"');
  for (const [re, rep] of getLang(lang).contractionRules) s = s.replace(re, rep);
  s = s
    .replace(/'/g, '')
    .replace(/[.,!?;:"()\[\]{}¿¡…–—\-_]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return s;
}

/** Replace standalone integers 0..100 by their written form ("I have 5 cats" -> "I have five cats"). */
export function numeralsToWords(input: string, lang: string = 'en'): string {
  const words = getLang(lang).numberWords;
  if (words.length === 0) return input;
  return input.replace(/\b\d{1,3}\b/g, (m) => {
    const n = Number(m);
    return n >= 0 && n < words.length ? words[n]! : m;
  });
}

/** Remove diacritics: "cómo" -> "como". */
export function stripAccents(s: string): string {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').normalize('NFC');
}

export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      const cost = a.charCodeAt(i - 1) === b.charCodeAt(j - 1) ? 0 : 1;
      cur[j] = Math.min(prev[j]! + 1, cur[j - 1]! + 1, prev[j - 1]! + cost);
    }
    prev = cur;
  }
  return prev[b.length]!;
}

export type MatchKind = 'exact' | 'accent' | 'typo' | 'none';

export interface MatchResult {
  kind: MatchKind;
  /** The accepted answer that matched best (original text). */
  matched?: string;
}

/**
 * Compare a learner's text against accepted answers.
 *  exact : equal after normalisation
 *  accent: equal ignoring diacritics (counts as correct, flagged)
 *  typo  : edit distance 1 and normalised length > 5 (disabled when `exact` is true)
 */
export function matchAnswer(input: string, accepted: readonly string[], exact = false, lang: string = 'en'): MatchResult {
  const n = normalizeText(input, lang);
  if (!n) return { kind: 'none' };
  for (const a of accepted) if (normalizeText(a, lang) === n) return { kind: 'exact', matched: a };
  const na = stripAccents(n);
  for (const a of accepted) if (stripAccents(normalizeText(a, lang)) === na) return { kind: 'accent', matched: a };
  if (!exact) {
    const noTypoPass = getLang(lang).continuousScript === true;
    for (const a of accepted) {
      const target = stripAccents(normalizeText(a, lang));
      // One kana or kanji is a whole syllable or word (は and の change the meaning), so no typo pass for them.
      if (noTypoPass && /[\u3040-\u30ff\u3400-\u9fff]/.test(target)) continue;
      if (target.length > 5 && levenshtein(na, target) <= 1) return { kind: 'typo', matched: a };
    }
  }
  return { kind: 'none' };
}
