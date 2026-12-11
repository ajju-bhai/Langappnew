/** Tap-to-pair board for synonym_match / antonym_match. Pure TS (no React). */
import { hashString } from './tiles';

export interface PairItem {
  id: string;
  label: string;
  /** Left items: index into `pairs`. Right items: the ORIGINAL right-hand index (what the engine grades; distractors are >= pairs.length). */
  index: number;
}

export interface PairBoard {
  left: PairItem[];
  right: PairItem[];
}

/** Number of distinct colour/icon slots the UI cycles through. */
export const PAIR_SLOTS = 5;

function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Left column keeps the content order, right column is shuffled (never left in the solved order). */
export function makePairBoard(pairs: ReadonlyArray<readonly [string, string]>, distractors: readonly string[] = [], seedKey: string = ''): PairBoard {
  const left: PairItem[] = pairs.map((p, i) => ({ id: `l${i}`, label: p[0], index: i }));
  const right: PairItem[] = [...pairs.map((p) => p[1]), ...distractors].map((label, i) => ({ id: `r${i}`, label, index: i }));
  const r = rng(hashString(seedKey || pairs.map((p) => p.join('|')).join(';')));
  for (let i = right.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [right[i], right[j]] = [right[j]!, right[i]!];
  }
  if (right.length > 1 && right.slice(0, pairs.length).every((it, i) => it.index === i)) right.push(right.shift()!);
  return { left, right };
}

/** assignment[leftIndex] = chosen right index (original), or undefined. */
export type Assignment = Array<number | undefined>;

export const emptyAssignment = (n: number): Assignment => Array.from({ length: n }, () => undefined);

/** Connect left item `l` to right item `r`. One-to-one: whoever held `r` before loses it. */
export function connect(a: Assignment, l: number, r: number): Assignment {
  const next = a.map((v, i) => (v === r && i !== l ? undefined : v));
  next[l] = r;
  return next;
}

export function disconnect(a: Assignment, l: number): Assignment {
  const next = [...a];
  next[l] = undefined;
  return next;
}

/** Left index currently holding right index `r`, or -1. */
export function holderOf(a: Assignment, r: number): number {
  return a.findIndex((v) => v === r);
}

export function isComplete(a: Assignment): boolean {
  return a.length > 0 && a.every((v) => v !== undefined);
}

/** The engine answer (`answer.pairs`) or null while some left item is unmatched. */
export function toMatches(a: Assignment): number[] | null {
  return isComplete(a) ? (a as number[]) : null;
}

/** Colour/icon slot of a left item. */
export const slotOf = (leftIndex: number): number => ((leftIndex % PAIR_SLOTS) + PAIR_SLOTS) % PAIR_SLOTS;

/** Per-left-item correctness for the feedback view (the right partner of pair i has original index i). */
export function pairCorrectness(a: Assignment): boolean[] {
  return a.map((v, i) => v === i);
}
