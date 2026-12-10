/**
 * Small SM-2 style spaced-repetition scheduler. Deterministic and pure:
 * all times are UTC epoch milliseconds, so timezones never matter.
 */
export type Grade = 'again' | 'hard' | 'good' | 'easy';

export const DAY_MS = 86_400_000;
export const MINUTE_MS = 60_000;
export const MIN_EASE = 1.3;
export const START_EASE = 2.5;
/** After "again" the card comes back after this many minutes (relearning step). */
export const RELEARN_MINUTES = 10;

export interface SrsCard {
  id: string;
  /** Ease factor (interval multiplier), >= 1.3. */
  ease: number;
  /** Current interval in days (0 while relearning). */
  intervalDays: number;
  /** Next due time, UTC ms. */
  due: number;
  /** Consecutive successful reviews. */
  reps: number;
  /** Number of times the card was forgotten ("again"). */
  lapses: number;
  lastReviewed?: number;
}

export function createCard(id: string, now: number): SrsCard {
  return { id, ease: START_EASE, intervalDays: 0, due: now, reps: 0, lapses: 0 };
}

const round2 = (n: number) => Math.round(n * 100) / 100;

/**
 * Review a card, returning a new card (input is not mutated).
 *
 * again: reps=0, lapses+1, ease-0.20, due in 10 minutes
 * hard : ease-0.15, interval = max(1, round(interval*1.2)) (1 day if new)
 * good : interval 1 -> 3 -> round(interval*ease)
 * easy : interval 3 -> 7 -> round(interval*ease*1.3), ease+0.15
 */
export function review(card: SrsCard, grade: Grade, now: number): SrsCard {
  let { ease, intervalDays, reps, lapses } = card;
  let due: number;

  if (grade === 'again') {
    reps = 0;
    lapses += 1;
    ease = Math.max(MIN_EASE, ease - 0.2);
    intervalDays = 0;
    due = now + RELEARN_MINUTES * MINUTE_MS;
  } else {
    if (grade === 'hard') {
      ease = Math.max(MIN_EASE, ease - 0.15);
      intervalDays = reps === 0 ? 1 : Math.max(1, Math.round(intervalDays * 1.2));
    } else if (grade === 'good') {
      intervalDays = reps === 0 ? 1 : reps === 1 ? 3 : Math.max(1, Math.round(intervalDays * ease));
    } else {
      intervalDays = reps === 0 ? 3 : reps === 1 ? 7 : Math.max(1, Math.round(intervalDays * ease * 1.3));
      ease = ease + 0.15;
    }
    reps += 1;
    due = now + intervalDays * DAY_MS;
  }
  return { ...card, ease: round2(ease), intervalDays, reps, lapses, due, lastReviewed: now };
}

/** Cards due at `now`, most overdue first (ties broken by id for determinism). */
export function dueCards(cards: readonly SrsCard[], now: number): SrsCard[] {
  return cards
    .filter((c) => c.due <= now)
    .sort((a, b) => a.due - b.due || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
}

/** A card counts as "known" once it has a >= 7 day interval. */
export function isKnown(card: SrsCard): boolean {
  return card.intervalDays >= 7;
}
