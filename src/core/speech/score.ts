import type { AgeTrack } from '../content/types';
import { levenshtein, normalizeText, numeralsToWords } from '../engine/normalize';
import { isMinimalPair, pronunciationHint } from './hints';
import { getLang } from '../lang';
import { phoneticKey } from './phonetic';

export type WordStatus = 'ok' | 'close' | 'missed' | 'extra';

export interface ScoredWord {
  /** The word the learner should have said ('' for an extra word). */
  target: string;
  /** What the recogniser heard in its place. */
  heard?: string;
  status: WordStatus;
  /** 0..1 similarity (absent for missed/extra). */
  sim?: number;
}

export interface PronunciationResult {
  score: number;
  passed: boolean;
  /** The recogniser alternative that scored best (normalised). */
  best: string;
  words: ScoredWord[];
  hint?: string;
}

export interface ScoreOptions {
  lang?: string;
  track?: AgeTrack;
  acceptAlso?: readonly string[];
  /** Overrides the track threshold. */
  minScore?: number;
}

export const PRONUNCIATION_THRESHOLDS: Record<AgeTrack, number> = { kids: 0.6, teen: 0.7, adult: 0.75 };
export const OK_SIM = 0.85;
export const CLOSE_SIM = 0.6;

function prep(text: string, lang: string): string {
  return normalizeText(numeralsToWords(text, lang), lang);
}

/** Same phonetic key, unless the two words are a known minimal pair (those must stay distinguishable). */
function alike(a: string, b: string, lang: string): boolean {
  const ka = phoneticKey(a, lang);
  return ka !== '' && ka === phoneticKey(b, lang) && !isMinimalPair(a, b, lang);
}

/** Similarity of two normalised words, 0..1. */
export function wordSimilarity(target: string, heard: string, lang: string = 'en'): number {
  if (target === heard) return 1;
  const len = Math.max(target.length, heard.length);
  const charSim = len === 0 ? 1 : 1 - levenshtein(target, heard) / len;
  const phon = alike(target, heard, lang) ? 0.9 : 0;
  let keySim = 0;
  if (getLang(lang).continuousScript) {
    // Japanese: compare how the two read (kana and romaji share a key), letter by letter.
    const ka = phoneticKey(target, lang);
    const kb = phoneticKey(heard, lang);
    const kl = Math.max(ka.length, kb.length);
    keySim = kl === 0 ? 0 : 1 - levenshtein(ka, kb) / kl;
  }
  return Math.max(charSim, phon, keySim);
}

function statusFor(sim: number): WordStatus {
  return sim >= OK_SIM ? 'ok' : sim >= CLOSE_SIM ? 'close' : 'missed';
}

/** Align target tokens to heard tokens (token-level edit distance where a substitution costs 1 - similarity). */
function align(t: string[], h: string[], lang: string): ScoredWord[] {
  const n = t.length;
  const m = h.length;
  const sim = (i: number, j: number) => wordSimilarity(t[i]!, h[j]!, lang);
  const cost: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = 1; i <= n; i++) cost[i]![0] = i;
  for (let j = 1; j <= m; j++) cost[0]![j] = j;
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      cost[i]![j] = Math.min(cost[i - 1]![j]! + 1, cost[i]![j - 1]! + 1, cost[i - 1]![j - 1]! + (1 - sim(i - 1, j - 1)));
    }
  }
  const out: ScoredWord[] = [];
  let i = n;
  let j = m;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && Math.abs(cost[i]![j]! - (cost[i - 1]![j - 1]! + (1 - sim(i - 1, j - 1)))) < 1e-9) {
      const s = sim(i - 1, j - 1);
      out.push({ target: t[i - 1]!, heard: h[j - 1]!, status: statusFor(s), sim: s });
      i--;
      j--;
    } else if (i > 0 && Math.abs(cost[i]![j]! - (cost[i - 1]![j]! + 1)) < 1e-9) {
      out.push({ target: t[i - 1]!, status: 'missed' });
      i--;
    } else {
      out.push({ target: '', heard: h[j - 1]!, status: 'extra' });
      j--;
    }
  }
  return out.reverse();
}

interface Candidate {
  text: string;
  score: number;
  words: ScoredWord[];
  accepted: boolean;
}

/**
 * Score what the recogniser heard (`alternatives`, best guess first) against `target`.
 * Never throws; empty input scores 0.
 */
export function scorePronunciation(target: string, alternatives: readonly string[], opts: ScoreOptions = {}): PronunciationResult {
  const lang = opts.lang ?? 'en';
  const track: AgeTrack = opts.track ?? 'adult';
  const t = prep(target, lang);
  const tTokens = t === '' ? [] : t.split(' ');
  const accepts = new Set([t, ...(opts.acceptAlso ?? []).map((a) => prep(a, lang))].filter(Boolean));
  // In a language written without spaces a phrase is one token, so only a short target counts as a single word.
  const single = tTokens.length === 1 && !(getLang(lang).continuousScript && t.length > 4);

  let best: Candidate | undefined;
  for (const alt of alternatives) {
    const h = prep(alt, lang);
    if (h === '') continue;
    const hTokens = h.split(' ');
    const words = align(tTokens, hTokens, lang);
    const extras = words.filter((w) => w.status === 'extra').length;
    const targetWords = words.filter((w) => w.status !== 'extra');
    const mean = targetWords.length === 0 ? 0 : targetWords.reduce((s, w) => s + (w.sim ?? 0), 0) / targetWords.length;
    const charSim = t.length === 0 && h.length === 0 ? 1 : 1 - levenshtein(t, h) / Math.max(t.length, h.length);
    let score = Math.max(0, 0.7 * mean + 0.3 * charSim - 0.05 * extras);
    let accepted = accepts.has(h);
    if (single && !accepted) {
      // A single word counts when any heard token is the target, an accepted alternative, or sounds the same.
      accepted = hTokens.some((tok) => accepts.has(tok) || alike(tok, t, lang));
    }
    if (accepted) {
      score = Math.max(score, accepts.has(h) || hTokens.some((tok) => accepts.has(tok)) ? 1 : 0.9);
    }
    const cand: Candidate = { text: h, score: Math.min(1, score), words, accepted };
    if (!best || cand.score > best.score) best = cand;
  }

  if (!best) {
    return { score: 0, passed: false, best: '', words: tTokens.map((w) => ({ target: w, status: 'missed' as const })), hint: pronunciationHint(tTokens.map((w) => ({ target: w, status: 'missed' as const })), { lang, track }) };
  }

  const min = opts.minScore ?? PRONUNCIATION_THRESHOLDS[track];
  let passed: boolean;
  if (single && opts.minScore === undefined) passed = best.accepted;
  else passed = best.accepted || best.score >= min;
  if (best.accepted) {
    // Show a clean transcript for accepted single words.
    best.words = best.words.map((w) => (w.status === 'extra' ? w : { ...w, status: 'ok' as const, sim: Math.max(w.sim ?? 0, 0.9) }));
  }
  const result: PronunciationResult = { score: round3(best.score), passed, best: best.text, words: best.words };
  const hint = passed ? undefined : pronunciationHint(best.words, { lang, track });
  if (hint) result.hint = hint;
  return result;
}

const round3 = (n: number) => Math.round(n * 1000) / 1000;
