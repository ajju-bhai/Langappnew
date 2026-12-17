/** Streak calendar: one month as Monday-first weeks of day cells. Pure TS. */
import { localDay, MAX_FREEZES, REVIEWS_FOR_STREAK, type Progress } from '../engine/progress';
import { mondayIndex } from './random';

const DAY_MS = 86_400_000;

/**
 * practised: the learner practised that day. frozen: a freeze covered it. pending_freeze: a missed day since the last
 * practice that a held freeze will cover once the learner practises again. missed: a past day with nothing.
 * today: today, not practised yet. future: later this month. outside: padding from the next/previous month.
 */
export type CalendarState = 'practised' | 'frozen' | 'pending_freeze' | 'missed' | 'today' | 'future' | 'outside';

export interface CalendarCell {
  /** Epoch-day index (see `localDay`). */
  day: number;
  /** Day of the month, 1..31 (of the neighbouring month for 'outside' cells). */
  date: number;
  state: CalendarState;
  isToday: boolean;
}

/** Epoch-day index of a calendar date. */
export function epochDayOf(year: number, month0: number, date: number): number {
  return Math.floor(Date.UTC(year, month0, date) / DAY_MS);
}

/** Calendar date of an epoch-day index. */
export function dateOfEpochDay(day: number): { year: number; month0: number; date: number } {
  const d = new Date(day * DAY_MS);
  return { year: d.getUTCFullYear(), month0: d.getUTCMonth(), date: d.getUTCDate() };
}

/**
 * Did the learner practise that day in a way that keeps a streak going (a lesson, spelling, a quick match round,
 * Fix mistakes, or 5+ reviews)? A few reviews or the chest bonus alone do not count.
 */
export function practisedOn(progress: Progress, day: number): boolean {
  if (progress.streak.lastDayUTC === day) return true;
  const a = progress.activity[String(day)];
  if (!a) return false;
  const reviews = a.reviews ?? 0;
  if (a.lessons > 0 || (a.rounds ?? 0) > 0 || (a.fixed ?? 0) > 0 || (a.spelled ?? 0) > 0 || reviews >= REVIEWS_FOR_STREAK) return true;
  return a.minutes - Math.floor(reviews / 3) > 0 || a.xp - (a.reviewXp ?? 0) - (a.bonusXp ?? 0) > 0;
}

/** One month (month0 = 0..11) as weeks of 7 cells, Monday first. */
export function streakCalendar(progress: Progress, year: number, month0: number, nowUTC: number, tzOffsetMinutes: number): CalendarCell[][] {
  const today = localDay(nowUTC, tzOffsetMinutes);
  const first = epochDayOf(year, month0, 1);
  const nextFirst = epochDayOf(year, month0 + 1, 1);
  const frozen = new Set(progress.frozenDays ?? []);
  const last = progress.streak.lastDayUTC;
  const held = Math.min(MAX_FREEZES, progress.freezes ?? 0);
  const pendingFrom = last !== null && progress.streak.count > 0 && today - last - 1 >= 1 && today - last - 1 <= held ? last + 1 : null;
  const start = first - mondayIndex(first);
  const end = nextFirst + ((7 - mondayIndex(nextFirst)) % 7);
  const weeks: CalendarCell[][] = [];
  for (let d = start; d < end; d += 7) {
    const week: CalendarCell[] = [];
    for (let k = 0; k < 7; k++) {
      const day = d + k;
      const date = dateOfEpochDay(day).date;
      let state: CalendarState;
      if (day < first || day >= nextFirst) state = 'outside';
      else if (day > today) state = 'future';
      else if (practisedOn(progress, day)) state = 'practised';
      else if (frozen.has(day)) state = 'frozen';
      else if (day === today) state = 'today';
      else if (pendingFrom !== null && day >= pendingFrom && day < today) state = 'pending_freeze';
      else state = 'missed';
      week.push({ day, date, state, isToday: day === today });
    }
    weeks.push(week);
  }
  return weeks;
}

/** Year and month of a local day, and of the month `offset` months before it (for the calendar arrows). */
export function monthOf(nowUTC: number, tzOffsetMinutes: number, offset = 0): { year: number; month0: number } {
  const { year, month0 } = dateOfEpochDay(localDay(nowUTC, tzOffsetMinutes));
  const m = year * 12 + month0 - offset;
  return { year: Math.floor(m / 12), month0: ((m % 12) + 12) % 12 };
}
