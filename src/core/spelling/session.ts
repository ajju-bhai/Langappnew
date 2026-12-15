import type { AgeTrack } from '../content/types';
import { distractorLetters, hashText, seededRandom, wrongSpellings } from './confusables';
import { scriptOf, spellingLetters } from './letters';
import type { SpellingWord } from './words';

/**
 * Spaced review with Leitner boxes. Box 0 = just missed (asked again soon); each first-try success moves a word
 * up one box and waits longer before it comes back; a miss sends it back to box 0. Box 4 and up counts as known.
 */
export interface SpellingRecord {
  box: number;
  /** UTC ms when the word is due again. */
  due: number;
  seen: number;
  right: number;
  missed: number;
  last: number;
}

export const SPELLING_BOX_DAYS = [0, 1, 3, 7, 14, 30] as const;
export const MAX_BOX = SPELLING_BOX_DAYS.length - 1;
export const KNOWN_BOX = 4;
const DAY_MS = 86_400_000;
const AGAIN_MS = 10 * 60_000;

export type SpellingMode = 'tiles' | 'typed' | 'choose' | 'gaps';

export interface SpellingItem {
  key: string;
  word: SpellingWord;
  mode: SpellingMode;
  /** Letters of the word in order. */
  letters: string[];
  /** tiles: the letters to build with (word letters + extras), shuffled. */
  tiles?: string[];
  /** choose: the spellings to pick from (the right one included), shuffled. */
  options?: string[];
  /** gaps: which letter positions are hidden. */
  gaps?: number[];
  /** gaps: choices for each hidden letter, in the same order as `gaps`. */
  gapOptions?: string[][];
  /** True when the word was missed before (shown as "Try this one again"). */
  review: boolean;
}

/** Stable key for a word's record: language + the word as written. */
export function spellingKey(lang: string, word: string): string {
  return `${lang}:${word.normalize('NFC')}`;
}

export function isWordKnown(r: SpellingRecord | undefined): boolean {
  return !!r && r.box >= KNOWN_BOX;
}

export function isDue(r: SpellingRecord | undefined, now: number): boolean {
  return !!r && r.due <= now;
}

/** A record after one word was answered. `firstTry` = right without help; `solved` = right in the end. */
export function nextSpellingRecord(prev: SpellingRecord | undefined, firstTry: boolean, solved: boolean, now: number): SpellingRecord {
  const base: SpellingRecord = prev ?? { box: 0, due: now, seen: 0, right: 0, missed: 0, last: now };
  let box: number;
  let due: number;
  if (firstTry) {
    box = Math.min(MAX_BOX, (prev ? base.box : 0) + 1);
    due = now + SPELLING_BOX_DAYS[box] * DAY_MS;
  } else if (solved) {
    box = 1;
    due = now + DAY_MS;
  } else {
    box = 0;
    due = now + AGAIN_MS;
  }
  return { box, due, seen: base.seen + 1, right: base.right + (firstTry ? 1 : 0), missed: base.missed + (firstTry ? 0 : 1), last: now };
}

export interface SpellingOverview {
  total: number;
  known: number;
  learning: number;
  due: number;
  fresh: number;
}

export function spellingOverview(words: readonly SpellingWord[], lang: string, records: Record<string, SpellingRecord>, now: number): SpellingOverview {
  let known = 0;
  let learning = 0;
  let due = 0;
  let fresh = 0;
  for (const w of words) {
    const r = records[spellingKey(lang, w.word)];
    if (!r) fresh++;
    else if (isWordKnown(r)) known++;
    else learning++;
    if (r && isDue(r, now)) due++;
  }
  return { total: words.length, known, learning, due, fresh };
}

export interface SpellingSessionOptions {
  lang: string;
  track: AgeTrack;
  now: number;
  /** Words in a session (default 10, kids 6). */
  size?: number;
  seed?: number;
  /** Only words that were missed before and are due again. */
  reviewOnly?: boolean;
}

/** How a word is asked: new words are recognised first, then recalled; non-Latin scripts build from tiles. */
export function modeFor(track: AgeTrack, script: ReturnType<typeof scriptOf>, rec: SpellingRecord | undefined, index: number): SpellingMode {
  if (track === 'kids') return rec && rec.box >= 2 && index % 3 === 2 ? 'gaps' : 'tiles';
  const box = rec?.box ?? -1;
  if (script !== 'latin') {
    if (box < 0) return index % 2 === 0 ? 'choose' : 'tiles';
    if (box >= 2 && index % 3 === 1) return 'gaps';
    return 'tiles';
  }
  if (box < 0) return index % 2 === 0 ? 'choose' : 'gaps';
  if (box === 0) return 'gaps';
  return 'typed';
}

/** Build one question for a word. */
export function makeSpellingItem(word: SpellingWord, lang: string, track: AgeTrack, mode: SpellingMode, rec: SpellingRecord | undefined, seed: number): SpellingItem {
  const script = scriptOf(word.word);
  const letters = spellingLetters(word.word);
  const lower = script === 'latin';
  const key = spellingKey(lang, word.word);
  const review = !!rec && rec.missed > 0 && rec.box <= 1;
  const rnd = seededRandom(seed ^ hashText(key));
  const shuffle = <T,>(xs: T[]): T[] =>
    xs
      .map((x) => ({ x, r: rnd() }))
      .sort((a, b) => a.r - b.r)
      .map((p) => p.x);
  if (mode === 'choose') {
    const wrong = wrongSpellings(word.word, track === 'kids' ? 1 : 2, word.known, seed ^ hashText(key), lang);
    if (wrong.length > 0) return { key, word, mode, letters, options: shuffle([word.word, ...wrong]), review };
    mode = script === 'latin' && track !== 'kids' ? 'typed' : 'tiles';
  }
  if (mode === 'gaps' && letters.length >= 3) {
    const count = letters.length >= 7 ? 3 : letters.length >= 5 ? 2 : 1;
    // Prefer the letters people get wrong: vowels and doubled letters in Latin words, vowel signs elsewhere.
    const weight = (l: string, i: number) => {
      if (lower) return (/[aeiouy]/i.test(l) ? 2 : 0) + (letters[i - 1] === l || letters[i + 1] === l ? 2 : 0) + rnd();
      return (Array.from(l).length > 1 ? 2 : 0) + rnd();
    };
    const positions = letters
      .map((l, i) => ({ i, w: i === 0 ? -1 : weight(l, i) }))
      .sort((a, b) => b.w - a.w)
      .slice(0, count)
      .map((p) => p.i)
      .sort((a, b) => a - b);
    const gapOptions = positions.map((i) => {
      const right = lower ? letters[i].toLowerCase() : letters[i];
      const extra = distractorLetters(right, 2, seed ^ i, lang).filter((x) => x !== right);
      return shuffle([right, ...extra.slice(0, 2)]);
    });
    return { key, word, mode: 'gaps', letters, gaps: positions, gapOptions, review };
  }
  if (mode === 'typed') return { key, word, mode, letters, review };
  const extras = track === 'kids' ? (letters.length <= 3 ? 2 : 3) : Math.min(5, 2 + (rec?.box ?? 0));
  const own = letters.map((l) => (lower ? l.toLowerCase() : l));
  const tiles = shuffle([...own, ...distractorLetters(word.word, extras, seed ^ hashText(key), lang)]);
  return { key, word, mode: 'tiles', letters, tiles, review };
}

/**
 * The words for one session: missed and due words first (oldest due first), then new words in stage order,
 * then the least known words. A word is never asked twice in the opening round.
 */
export function buildSpellingSession(words: readonly SpellingWord[], records: Record<string, SpellingRecord>, opts: SpellingSessionOptions): SpellingItem[] {
  const size = opts.size ?? (opts.track === 'kids' ? 6 : 10);
  const seed = opts.seed ?? Math.floor(opts.now / 60_000);
  const keyOf = (w: SpellingWord) => spellingKey(opts.lang, w.word);
  const unique: SpellingWord[] = [];
  const seenKeys = new Set<string>();
  for (const w of words) if (!seenKeys.has(keyOf(w))) (seenKeys.add(keyOf(w)), unique.push(w));
  const due = unique.filter((w) => isDue(records[keyOf(w)], opts.now)).sort((a, b) => records[keyOf(a)].box - records[keyOf(b)].box || records[keyOf(a)].due - records[keyOf(b)].due);
  const picked: SpellingWord[] = [...due.slice(0, opts.reviewOnly ? size : Math.max(1, Math.ceil(size * 0.6)))];
  if (!opts.reviewOnly) {
    for (const w of unique) {
      if (picked.length >= size) break;
      if (!records[keyOf(w)]) picked.push(w);
    }
    for (const w of due) {
      if (picked.length >= size) break;
      if (!picked.includes(w)) picked.push(w);
    }
    const rest = unique.filter((w) => !picked.includes(w) && !isWordKnown(records[keyOf(w)])).sort((a, b) => (records[keyOf(a)]?.due ?? 0) - (records[keyOf(b)]?.due ?? 0));
    for (const w of rest) {
      if (picked.length >= size) break;
      picked.push(w);
    }
    const known = unique.filter((w) => !picked.includes(w)).sort((a, b) => (records[keyOf(a)]?.due ?? 0) - (records[keyOf(b)]?.due ?? 0));
    for (const w of known) {
      if (picked.length >= size) break;
      picked.push(w);
    }
  }
  return picked.map((w, i) => {
    const rec = records[keyOf(w)];
    return makeSpellingItem(w, opts.lang, opts.track, modeFor(opts.track, scriptOf(w.word), rec, i), rec, seed + i);
  });
}

/** Compare spellings: same letters, ignoring case, spaces and curly quotes. Hindi treats ँ/ं and the nukta as the same. */
export function normalizeSpelling(s: string, lang: string): string {
  let t = s.normalize('NFC').trim().replace(/[’‘`]/g, "'").replace(/\s+/g, '');
  if (scriptOf(t) === 'latin') t = t.toLowerCase();
  if (lang === 'hi') t = t.replace(/ँ/g, 'ं').replace(/़/g, '');
  return t;
}

export function checkSpellingAnswer(target: string, attempt: string, lang: string): boolean {
  return normalizeSpelling(target, lang) === normalizeSpelling(attempt, lang);
}

export type LetterMark = 'ok' | 'fix';

/**
 * The right spelling, letter by letter, marking the letters the attempt got wrong or left out
 * (longest common run of letters counts as right).
 */
export function spellingDiff(target: string, attempt: string, lang: string): Array<{ letter: string; mark: LetterMark }> {
  const t = spellingLetters(target);
  const a = spellingLetters(attempt);
  const norm = (l: string) => normalizeSpelling(l, lang);
  const m = t.length;
  const n = a.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i--) for (let j = n - 1; j >= 0; j--) dp[i][j] = norm(t[i]) === norm(a[j]) ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const ok = new Set<number>();
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (norm(t[i]) === norm(a[j])) {
      ok.add(i);
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) i++;
    else j++;
  }
  return t.map((letter, k) => ({ letter, mark: ok.has(k) ? 'ok' : 'fix' }));
}

/** The word typed into gaps: the shown letters with each hidden one replaced by the pick. */
export function fillGaps(item: SpellingItem, picks: readonly string[]): string {
  const out = [...item.letters];
  (item.gaps ?? []).forEach((pos, k) => {
    out[pos] = picks[k] ?? '';
  });
  return out.join('');
}

export interface SpellingResult {
  key: string;
  firstTry: boolean;
  solved: boolean;
}

export interface SpellingSummary {
  total: number;
  firstTry: number;
  solved: number;
  /** 0..1 share right on the first try. */
  accuracy: number;
  stars: 1 | 2 | 3;
  xp: number;
  /** Longest run of words right on the first try. */
  bestRun: number;
}

export function summarizeSpelling(results: readonly SpellingResult[]): SpellingSummary {
  const total = results.length;
  const firstTry = results.filter((r) => r.firstTry).length;
  const solved = results.filter((r) => r.solved).length;
  const accuracy = total ? firstTry / total : 0;
  const stars: 1 | 2 | 3 = accuracy >= 0.9 ? 3 : accuracy >= 0.7 ? 2 : 1;
  let run = 0;
  let bestRun = 0;
  for (const r of results) {
    run = r.firstTry ? run + 1 : 0;
    bestRun = Math.max(bestRun, run);
  }
  const xp = total ? firstTry * 10 + (solved - firstTry) * 5 + 10 : 0;
  return { total, firstTry, solved, accuracy, stars, xp, bestRun };
}
