/** Quick match: a timed round matching met words to meanings (teens/adults) or pictures (kids). Pure TS. */
import type { AgeTrack, Course } from '../content/types';
import type { Progress } from '../engine/progress';
import { rngFrom, shuffleWith } from './random';
import { metEntries } from './words';

/** Met words (with a meaning, or a picture for kids) needed before Quick match opens. */
export const SPEED_MIN_PAIRS = 8;
/** XP per round is the number of matches up to this. */
export const SPEED_ROUND_XP_CAP = 20;
/** Quick match XP per day. */
export const SPEED_DAILY_XP_CAP = 60;

export interface SpeedConfig {
  boardSize: number;
  durationMs: number;
}

/** Teens/adults: 60 s with 5 pairs on the board. Kids: 90 s with 4 pairs. */
export function speedConfig(track: AgeTrack): SpeedConfig {
  return track === 'kids' ? { boardSize: 4, durationMs: 90_000 } : { boardSize: 5, durationMs: 60_000 };
}

export interface SpeedPair {
  /** The word (also the pair id). */
  word: string;
  /** Meaning text (pro) or picture id (kids). */
  match: string;
  kind: 'text' | 'picture';
}

/** Longest meaning shown on a Speed round tile: about three wrapped lines on a small phone. */
export const SPEED_MEANING_MAX = 44;

const stripStops = (s: string): string => s.replace(/\s*\.+$/, '').trim();

/**
 * A meaning short enough for a tile, never cut mid-thought: the first sense (before ";" or "("), else the part before
 * ":" or the first comma item when that is short enough. Trailing full stops are dropped. Undefined when no whole
 * clause fits in `max` characters (the entry is then left out of the deck).
 */
export function shortMeaning(meaning: string, max = SPEED_MEANING_MAX): string | undefined {
  const whole = meaning.trim();
  const first = stripStops(whole.split(/[;(]/)[0]!.trim()) || stripStops(whole);
  if (!first) return undefined;
  if (first.length <= max) return first;
  for (const sep of [':', ',']) {
    const head = stripStops(first.split(sep)[0]!.trim());
    if (head && head.length <= max && head.split(/\s+/).length >= 2) return head;
  }
  return undefined;
}

/** Meanings that open with vague phrasing ("Used to say...", "A word used...") say little on a small tile. */
const GENERIC_MEANING = /^(used\b|an? (word|phrase|way) used\b|words used\b)/i;

/** Does a short meaning open with generic phrasing? Such pairs only fill a deck that is short of clear ones. */
export function isGenericMeaning(text: string): boolean {
  return GENERIC_MEANING.test(text.trim());
}

/** Colour pictures are paint blobs or plain discs: hard to tell apart at tile size. */
const COLOUR_PICTURES = new Set(['red', 'blue', 'green', 'yellow', 'black', 'white', 'purple', 'pink', 'brown', 'grey']);

/** Number dots and colour swatches are abstract; Quick match prefers pictures of things (animals, food, toys...). */
export function isAbstractPicture(id: string): boolean {
  return /^num\d+$/.test(id) || COLOUR_PICTURES.has(id);
}

const lower = (s: string): string => s.trim().toLowerCase();

function deckPairs(course: Course, progress: Pick<Progress, 'wordsKnown'>, track: AgeTrack): SpeedPair[] {
  const clear: SpeedPair[] = [];
  const vague: SpeedPair[] = [];
  const seenMatch = new Set<string>();
  const seenWord = new Set<string>();
  for (const g of metEntries(course, progress)) {
    const match = track === 'kids' ? g.imageId : shortMeaning(g.meaning);
    if (!match || lower(match) === lower(g.word) || seenMatch.has(lower(match)) || seenWord.has(lower(g.word))) continue;
    seenMatch.add(lower(match));
    seenWord.add(lower(g.word));
    const pair: SpeedPair = { word: g.word, match, kind: track === 'kids' ? 'picture' : 'text' };
    const unclear = track === 'kids' ? isAbstractPicture(match) : isGenericMeaning(match);
    (unclear ? vague : clear).push(pair);
  }
  // Clear meanings (and pictures of things) first; vague ones only top the deck up to the minimum.
  return clear.length >= SPEED_MIN_PAIRS ? clear : [...clear, ...vague.slice(0, SPEED_MIN_PAIRS - clear.length)];
}

/**
 * Pairs for a round from words met in this course, shuffled by `seed`. Kids get only words with a picture; others get
 * a short, whole meaning (clear ones preferred over "Used to..." ones). No two pairs share the same match text or
 * picture. Empty when fewer than SPEED_MIN_PAIRS.
 */
export function speedDeck(course: Course, progress: Pick<Progress, 'wordsKnown'>, track: AgeTrack, seed = 1): SpeedPair[] {
  const pairs = deckPairs(course, progress, track);
  return pairs.length < SPEED_MIN_PAIRS ? [] : shuffleWith(pairs, rngFrom(seed));
}

/** Is Quick match open, and how many more words are needed when it is not? */
export function speedReadiness(course: Course, progress: Pick<Progress, 'wordsKnown'>, track: AgeTrack): { ready: boolean; have: number; need: number } {
  const have = deckPairs(course, progress, track).length;
  return { ready: have >= SPEED_MIN_PAIRS, have, need: Math.max(0, SPEED_MIN_PAIRS - have) };
}

export type SpeedSide = 'left' | 'right';

export interface SpeedState {
  deck: SpeedPair[];
  /** Deck indexes shown in the word column (null = empty slot, only when the deck is smaller than the board). */
  left: Array<number | null>;
  /** Deck indexes shown in the meaning/picture column. */
  right: Array<number | null>;
  selected: { side: SpeedSide; slot: number } | null;
  /** Next deck index to bring onto the board (cycles through the deck). */
  cursor: number;
  matches: number;
  misses: number;
  combo: number;
  bestCombo: number;
  startedAt: number;
  endsAt: number;
  done: boolean;
  /** The last pairing attempt, for the match/miss animation. */
  last: { kind: 'match' | 'miss'; left: number; right: number; at: number } | null;
  /** Random state for refills. */
  rng: number;
}

function step(rng: number): [number, number] {
  const next = (rng + 0x6d2b79f5) >>> 0;
  let t = next;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return [((t ^ (t >>> 14)) >>> 0) / 4294967296, next];
}

/** Start a round. The meaning column is never in the same order as the word column. */
export function startSpeed(deck: readonly SpeedPair[], opts: SpeedConfig & { seed?: number; now: number }): SpeedState {
  const size = Math.min(opts.boardSize, deck.length);
  const rnd = rngFrom(opts.seed ?? 1);
  const onBoard = Array.from({ length: size }, (_, i) => i);
  const left = shuffleWith(onBoard, rnd);
  let right = shuffleWith(onBoard, rnd);
  if (size > 1 && right.every((v, i) => v === left[i])) right = [...right.slice(1), right[0]!];
  return {
    deck: [...deck],
    left,
    right,
    selected: null,
    cursor: size % Math.max(1, deck.length),
    matches: 0,
    misses: 0,
    combo: 0,
    bestCombo: 0,
    startedAt: opts.now,
    endsAt: opts.now + opts.durationMs,
    done: deck.length === 0,
    last: null,
    rng: (opts.seed ?? 1) >>> 0,
  };
}

/** Milliseconds left in the round. */
export function speedRemainingMs(state: SpeedState, now: number): number {
  return state.done ? 0 : Math.max(0, state.endsAt - now);
}

/** End the round once time is up. */
export function tickSpeed(state: SpeedState, now: number): SpeedState {
  if (state.done || now < state.endsAt) return state;
  return { ...state, done: true, selected: null };
}

/** The next deck item not on the board (cycling through the deck). */
function nextFromDeck(state: SpeedState, onBoard: ReadonlySet<number>): { index: number | null; cursor: number } {
  const n = state.deck.length;
  for (let k = 0; k < n; k++) {
    const i = (state.cursor + k) % n;
    if (!onBoard.has(i)) return { index: i, cursor: (i + 1) % n };
  }
  return { index: null, cursor: state.cursor };
}

/** Tap a tile. Tapping one in each column checks the pair: a match refills both slots from the deck, a miss resets the combo. */
export function tapSpeed(state: SpeedState, side: SpeedSide, slot: number, now: number): SpeedState {
  const s = tickSpeed(state, now);
  if (s.done) return s;
  const column = side === 'left' ? s.left : s.right;
  if (slot < 0 || slot >= column.length || column[slot] === null || column[slot] === undefined) return s;
  const sel = s.selected;
  if (!sel || sel.side === side) {
    if (sel && sel.slot === slot) return { ...s, selected: null };
    return { ...s, selected: { side, slot } };
  }
  const leftSlot = side === 'left' ? slot : sel.slot;
  const rightSlot = side === 'right' ? slot : sel.slot;
  const a = s.left[leftSlot];
  const b = s.right[rightSlot];
  if (a === null || a === undefined || a !== b) {
    return { ...s, selected: null, misses: s.misses + 1, combo: 0, last: { kind: 'miss', left: leftSlot, right: rightSlot, at: now } };
  }
  const left = [...s.left];
  const right = [...s.right];
  left[leftSlot] = null;
  right[rightSlot] = null;
  const onBoard = new Set(left.filter((v): v is number => v !== null));
  const { index, cursor } = nextFromDeck(s, onBoard);
  left[leftSlot] = index;
  right[rightSlot] = index;
  let rng = s.rng;
  if (index !== null && leftSlot === rightSlot && right.length > 1) {
    // Do not put the new word straight across from its own meaning: swap with another meaning tile.
    const [r, nextRng] = step(rng);
    rng = nextRng;
    let other = Math.floor(r * (right.length - 1));
    if (other >= rightSlot) other++;
    [right[rightSlot], right[other]] = [right[other]!, right[rightSlot]!];
  }
  const combo = s.combo + 1;
  return { ...s, left, right, cursor, rng, selected: null, matches: s.matches + 1, combo, bestCombo: Math.max(s.bestCombo, combo), last: { kind: 'match', left: leftSlot, right: rightSlot, at: now } };
}

/** XP for a round: one per match up to 20, and no more than what is left of the 60 a day. */
export function speedXp(matches: number, roundXpToday: number): number {
  return Math.max(0, Math.min(Math.min(Math.max(0, matches), SPEED_ROUND_XP_CAP), SPEED_DAILY_XP_CAP - Math.max(0, roundXpToday)));
}
