/** Words of a course: which review cards and met words belong to it, how strong each is, search and weak words. Pure TS. */
import type { Course, GlossaryEntry } from '../content/types';
import { flattenLessons, glossaryEntry } from '../content/query';
import { normalizeText } from '../engine/normalize';
import type { Progress } from '../engine/progress';
import { dueCards, isKnown, type SrsCard } from '../srs';

const key = (w: string): string => w.trim().toLowerCase();

const wordCache = new WeakMap<Course, { list: string[]; keys: Set<string> }>();

function courseWordData(course: Course): { list: string[]; keys: Set<string> } {
  let data = wordCache.get(course);
  if (!data) {
    const list: string[] = [];
    const keys = new Set<string>();
    for (const l of flattenLessons(course)) {
      for (const w of l.words ?? []) {
        const k = key(w);
        if (!k || keys.has(k)) continue;
        keys.add(k);
        list.push(w);
      }
    }
    data = { list, keys };
    wordCache.set(course, data);
  }
  return data;
}

/** Words the course's lessons introduce (review card ids), in course order, deduplicated (case-insensitive). */
export function courseWordList(course: Course): string[] {
  return courseWordData(course).list;
}

/** The course's words as lower-case keys, for membership checks. */
export function courseWordIds(course: Course): Set<string> {
  return courseWordData(course).keys;
}

/** Does a review card (or word) belong to this course? */
export function isCourseWord(course: Course, word: string): boolean {
  return courseWordData(course).keys.has(key(word));
}

/** Review cards of this course only (cards are stored per learner, across all their languages). */
export function courseCards(cards: readonly SrsCard[], course: Course): SrsCard[] {
  const keys = courseWordData(course).keys;
  return cards.filter((c) => keys.has(key(c.id)));
}

/** Cards of this course due now, most overdue first. */
export function courseDueCards(cards: readonly SrsCard[], course: Course, now: number): SrsCard[] {
  return dueCards(courseCards(cards, course), now);
}

/** Words of this course the learner has met and passed (in `progress.wordsKnown`), in course order. */
export function metWords(course: Course, progress: Pick<Progress, 'wordsKnown'>): string[] {
  const known = new Set(progress.wordsKnown.map(key));
  return courseWordData(course).list.filter((w) => known.has(key(w)));
}

/** Glossary entries of the met words that have one (words without a meaning are left out), in course order. */
export function metEntries(course: Course, progress: Pick<Progress, 'wordsKnown'>): GlossaryEntry[] {
  const out: GlossaryEntry[] = [];
  const seen = new Set<string>();
  for (const w of metWords(course, progress)) {
    const g = glossaryEntry(course, w);
    if (!g || seen.has(key(g.word))) continue;
    seen.add(key(g.word));
    out.push(g);
  }
  return out;
}

export type WordStrength = 'new' | 'learning' | 'strong' | 'known';

/** new: never reviewed; learning: reviewed, interval under 3 days; strong: 3 to 6 days; known: 7+ days (see `isKnown`). */
export function wordStrength(card?: SrsCard): WordStrength {
  if (!card || (card.reps === 0 && card.lapses === 0 && card.lastReviewed === undefined)) return 'new';
  if (isKnown(card)) return 'known';
  return card.intervalDays >= 3 ? 'strong' : 'learning';
}

export interface WordRow {
  word: string;
  /** Glossary meaning (full text), when the course has one. */
  meaning?: string;
  entry?: GlossaryEntry;
  card?: SrsCard;
  strength: WordStrength;
}

/** My words: met words and review cards of this course, in course order. */
export function courseWords(course: Course, progress: Pick<Progress, 'wordsKnown'>, cards: readonly SrsCard[]): WordRow[] {
  const byKey = new Map(courseCards(cards, course).map((c) => [key(c.id), c] as const));
  const met = new Set(metWords(course, progress).map(key));
  const rows: WordRow[] = [];
  for (const w of courseWordData(course).list) {
    const k = key(w);
    const card = byKey.get(k);
    if (!card && !met.has(k)) continue;
    const entry = glossaryEntry(course, w);
    rows.push({ word: w, ...(entry ? { meaning: entry.meaning, entry } : {}), ...(card ? { card } : {}), strength: wordStrength(card) });
  }
  return rows;
}

export type WordFilter = 'all' | 'weak' | 'known';

/** Weak = reviewed but not yet strong (or forgotten at least once and not known yet). */
export function isWeak(row: Pick<WordRow, 'strength' | 'card'>): boolean {
  return row.strength === 'learning' || (row.strength === 'strong' && (row.card?.lapses ?? 0) > 0);
}

/** Search (word or meaning, case and punctuation ignored) and filter the word list. */
export function filterWords(rows: readonly WordRow[], query: string, filter: WordFilter, lang: string): WordRow[] {
  const q = normalizeText(query, lang);
  return rows.filter((r) => {
    if (filter === 'weak' && !isWeak(r)) return false;
    if (filter === 'known' && r.strength !== 'known') return false;
    if (!q) return true;
    return normalizeText(r.word, lang).includes(q) || (!!r.meaning && normalizeText(r.meaning, 'en').includes(q));
  });
}

/** The n weakest review cards of this course: most lapses first, then shortest interval, then id. */
export function weakCards(cards: readonly SrsCard[], course: Course, n = 10): SrsCard[] {
  return courseCards(cards, course)
    .sort((a, b) => b.lapses - a.lapses || a.intervalDays - b.intervalDays || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
    .slice(0, Math.max(0, n));
}
