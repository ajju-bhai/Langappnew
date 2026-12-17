/** Pure helpers for Quick match, the Practice tools grid and My words (no React). */
import type { WordStrength } from '../../../core/play/words';
import type { IconName } from '../../../icons/names';
import { matchCopyFor, toolsCopy, wordsCopy } from '../copy';

/** The timer turns to the warning tone (teens and adults) in the last 10 seconds. */
export const MATCH_WARNING_MS = 10_000;
/** Kids: matches that fill the score ring (a full ring is a great round). */
export const KIDS_MATCH_GOAL = 12;

/** Whole seconds shown on the timer (rounded up, so "1 s" until time is really up). */
export function secondsLeft(ms: number): number {
  return Math.max(0, Math.ceil(ms / 1000));
}

/** Is the timer in its last 10 seconds? Kids never get the warning tone (no pressure). */
export function timerWarning(ms: number, kids: boolean): boolean {
  return !kids && ms > 0 && ms <= MATCH_WARNING_MS;
}

/**
 * Stars for a round. Teens/adults: 6, 12 and 18 matches, and a third star also needs 80% right.
 * Kids: 4, 8 and 12 matches; misses never count against them.
 */
export function matchStars(matches: number, misses: number, kids: boolean): number {
  const m = Math.max(0, matches);
  if (kids) return m >= 12 ? 3 : m >= 8 ? 2 : m >= 4 ? 1 : 0;
  const acc = m + misses > 0 ? m / (m + Math.max(0, misses)) : 0;
  const byCount = m >= 18 ? 3 : m >= 12 ? 2 : m >= 6 ? 1 : 0;
  return byCount === 3 && acc < 0.8 ? 2 : byCount;
}

/** Share of attempts that were right (0..1). Kids always read 1: misses are hidden. */
export function matchAccuracy(matches: number, misses: number, kids: boolean): number {
  if (kids) return 1;
  const total = Math.max(0, matches) + Math.max(0, misses);
  return total === 0 ? 0 : Math.max(0, matches) / total;
}

/** A new best for this course? Zero matches is never a best. */
export function isNewBest(matches: number, prevBest: number): boolean {
  return matches > 0 && matches > Math.max(0, prevBest);
}

export interface MatchResultView {
  stars: number;
  /** Ring fill 0..1. */
  ring: number;
  /** Big number in the ring. */
  big: string;
  /** Small line under it. */
  small: string;
  /** Screen reader text of the ring. */
  label: string;
  /** Results heading line ("You matched 14!" for kids). */
  headline: string;
  banner?: { tone: 'success'; title: string; message: string };
  accuracy: number;
}

/** What the results screen shows for a finished round. */
export function matchResultView(r: { matches: number; misses: number; bestCombo: number; prevBest: number; kids: boolean }): MatchResultView {
  const c = matchCopyFor(r.kids);
  const accuracy = matchAccuracy(r.matches, r.misses, r.kids);
  const pct = Math.round(accuracy * 100);
  const best = isNewBest(r.matches, r.prevBest);
  return {
    stars: matchStars(r.matches, r.misses, r.kids),
    ring: r.kids ? Math.min(1, Math.max(0, r.matches) / KIDS_MATCH_GOAL) : accuracy,
    big: String(Math.max(0, r.matches)),
    small: r.kids ? c.matchedSmall : c.percentRight(pct),
    label: r.kids ? c.headline(r.matches) : `${c.headline(r.matches)} ${c.percentRight(pct)}`,
    headline: c.headline(r.matches),
    ...(best ? { banner: { tone: 'success' as const, title: c.newBest, message: c.newBestBody(r.matches, r.prevBest) } } : {}),
    accuracy,
  };
}

/** "Learn 3 more words to unlock" (one word: "Learn 1 more word to unlock"). */
export function lockedLine(need: number, kids: boolean): string {
  return matchCopyFor(kids).locked(Math.max(1, need));
}

/** Screen reader label of one board tile. */
export function matchTileLabel(text: string, opts: { side: 'left' | 'right'; selected: boolean; kids: boolean }): string {
  const c = matchCopyFor(opts.kids);
  return `${opts.side === 'left' ? c.wordTile : c.matchTile}: ${text}${opts.selected ? `, ${c.selected}` : ''}`;
}

/** Split items into rows of `cols` (the last row may be shorter). */
export function gridRows<T>(items: readonly T[], cols = 2): T[][] {
  const out: T[][] = [];
  const n = Math.max(1, Math.floor(cols));
  for (let i = 0; i < items.length; i += n) out.push(items.slice(i, i + n));
  return out;
}

export type ToolKey = 'spelling' | 'speed' | 'words' | 'mistakes';
export type ToolTone = 'vocabulary' | 'speaking' | 'reading' | 'grammar';

export interface ToolTile {
  key: ToolKey;
  icon: IconName;
  tone: ToolTone;
  title: string;
  caption: string;
  /** The tile still opens; the screen behind it explains (Quick match locked, nothing to fix). */
  muted: boolean;
}

export interface ToolsInput {
  spelling: { due: number; known: number; total: number };
  speed: { ready: boolean; need: number; best: number };
  words: { count: number; weak: number };
  mistakes: number;
}

/** The four Practice tools tiles (teens and adults), in grid order. Spelling is left out when the course has no spelling words. */
export function practiceTools(input: ToolsInput): ToolTile[] {
  const c = toolsCopy;
  const tiles: ToolTile[] = [];
  if (input.spelling.total > 0) {
    tiles.push({ key: 'spelling', icon: 'pencil', tone: 'vocabulary', title: c.spelling, caption: input.spelling.due > 0 ? c.spellingDue(input.spelling.due) : c.spellingKnown(input.spelling.known, input.spelling.total), muted: false });
  }
  tiles.push({
    key: 'speed',
    icon: 'timer',
    tone: 'speaking',
    title: c.speed,
    caption: !input.speed.ready ? lockedLine(input.speed.need, false) : input.speed.best > 0 ? c.speedBest(input.speed.best) : c.speedNew,
    muted: !input.speed.ready,
  });
  tiles.push({ key: 'words', icon: 'cards', tone: 'reading', title: c.words, caption: input.words.weak > 0 ? c.wordsWeak(input.words.weak) : c.wordsCount(input.words.count), muted: input.words.count === 0 });
  tiles.push({ key: 'mistakes', icon: 'repeat', tone: 'grammar', title: c.mistakes, caption: input.mistakes > 0 ? c.mistakesCount(input.mistakes) : c.mistakesNone, muted: input.mistakes === 0 });
  return tiles;
}

/** Strength chip of a word in My words. */
export function strengthChip(s: WordStrength): { label: string; tone: 'neutral' | 'warning' | 'info' | 'success' } {
  const c = wordsCopy.strength;
  switch (s) {
    case 'new':
      return { label: c.new, tone: 'neutral' };
    case 'learning':
      return { label: c.learning, tone: 'warning' };
    case 'strong':
      return { label: c.strong, tone: 'info' };
    case 'known':
      return { label: c.known, tone: 'success' };
  }
}

/** Kids map: one or two game tiles in the row under the next adventure. */
export function kidsGames(opts: { hasSpelling: boolean; canMatch: boolean; need: number }): Array<{ key: 'spelling' | 'match'; locked: boolean; need: number }> {
  const out: Array<{ key: 'spelling' | 'match'; locked: boolean; need: number }> = [];
  if (opts.hasSpelling) out.push({ key: 'spelling', locked: false, need: 0 });
  out.push({ key: 'match', locked: !opts.canMatch, need: opts.canMatch ? 0 : Math.max(1, opts.need) });
  return out;
}
