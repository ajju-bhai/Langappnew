/** Text normalisation and fuzzy matching used by type_answer / cloze / tile grading. */

const CONTRACTIONS: Array<[RegExp, string]> = [
  [/\bwon't\b/g, 'will not'],
  [/\bcan't\b/g, 'can not'],
  [/\bcannot\b/g, 'can not'],
  [/\bshan't\b/g, 'shall not'],
  [/\blet's\b/g, 'let us'],
  [/\bi'm\b/g, 'i am'],
  [/\b(\w+)n't\b/g, '$1 not'],
  [/\b(\w+)'re\b/g, '$1 are'],
  [/\b(\w+)'ve\b/g, '$1 have'],
  [/\b(\w+)'ll\b/g, '$1 will'],
  [/\b(\w+)'d\b/g, '$1 would'],
  [/\b(\w+)'s\b/g, '$1 is'],
];

/**
 * Lower-case, unify curly quotes, expand common English contractions,
 * strip punctuation and collapse whitespace.
 * "Don't  worry!" -> "do not worry"
 */
export function normalizeText(input: string): string {
  let s = input
    .normalize('NFC')
    .toLowerCase()
    .replace(/[‘’‛ʼ`´]/g, "'")
    .replace(/[“”„]/g, '"');
  for (const [re, rep] of CONTRACTIONS) s = s.replace(re, rep);
  s = s
    .replace(/'/g, '')
    .replace(/[.,!?;:"()\[\]{}¿¡…–—\-_]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return s;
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
export function matchAnswer(input: string, accepted: readonly string[], exact = false): MatchResult {
  const n = normalizeText(input);
  if (!n) return { kind: 'none' };
  for (const a of accepted) if (normalizeText(a) === n) return { kind: 'exact', matched: a };
  const na = stripAccents(n);
  for (const a of accepted) if (stripAccents(normalizeText(a)) === na) return { kind: 'accent', matched: a };
  if (!exact) {
    for (const a of accepted) {
      const target = stripAccents(normalizeText(a));
      if (target.length > 5 && levenshtein(na, target) <= 1) return { kind: 'typo', matched: a };
    }
  }
  return { kind: 'none' };
}
