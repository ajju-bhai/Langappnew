import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  emptyProgress, updateStreak, currentStreak, streakStatus, streakMilestone, streakCalendar, localDay, MAX_FREEZES, STREAK_MILESTONES,
  epochDayOf, monthOf, recordLessonResult, type Progress,
} from '../src/core';

const DAY = 86_400_000;
const T0 = Date.UTC(2026, 0, 5, 12); // Monday 5 Jan 2026
const day0 = localDay(T0, 0);
const at = (n: number) => T0 + n * DAY;
const withStreak = (count: number, lastOffset: number, freezes?: number): Progress => ({
  ...emptyProgress(),
  streak: { count, lastDayUTC: day0 + lastOffset },
  ...(freezes !== undefined ? { freezes } : {}),
});

test('a one-day gap with one freeze keeps the streak and uses the freeze', () => {
  const p = updateStreak(withStreak(5, 0, 1), at(2), 0);
  assert.equal(p.streak.count, 6);
  assert.equal(p.freezes, 0);
  assert.deepEqual(p.frozenDays, [day0 + 1]);
  assert.equal(p.bestStreak, 6);
});

test('a two-day gap with one freeze resets; with two freezes it goes on', () => {
  const reset = updateStreak(withStreak(5, 0, 1), at(3), 0);
  assert.equal(reset.streak.count, 1);
  assert.equal(reset.freezes, 1, 'freezes are kept when they cannot bridge the gap');
  assert.equal(reset.bestStreak, 5, 'the best streak remembers the run that ended');
  const kept = updateStreak(withStreak(5, 0, 2), at(3), 0);
  assert.equal(kept.streak.count, 6);
  assert.equal(kept.freezes, 0);
  assert.deepEqual(kept.frozenDays, [day0 + 1, day0 + 2]);
});

test('clock going backwards changes nothing; next day still +1 without using freezes', () => {
  const p = withStreak(3, 5, 2);
  assert.equal(updateStreak(p, at(1), 0), p);
  const next = updateStreak(p, at(6), 0);
  assert.equal(next.streak.count, 4);
  assert.equal(next.freezes, 2);
  assert.equal(next.frozenDays, undefined);
});

test('currentStreak keeps the streak while a held freeze can cover the missed days', () => {
  assert.equal(currentStreak(withStreak(4, 0, 1), at(2), 0), 4);
  assert.equal(currentStreak(withStreak(4, 0, 1), at(3), 0), 0);
  assert.equal(currentStreak(withStreak(4, 0), at(2), 0), 0);
  assert.equal(currentStreak(withStreak(4, 0, 2), at(3), 0), 4);
  const s = streakStatus(withStreak(4, 0, 2), at(3), 0);
  assert.deepEqual(s, { days: 4, practisedToday: false, freezes: 2, usingFreezes: 2, best: 4 });
  assert.equal(streakStatus(withStreak(4, 3, 2), at(3), 0).practisedToday, true);
  assert.equal(streakStatus(withStreak(4, 3, 2), at(3), 0).usingFreezes, 0);
});

test('old streak rules still hold without freezes', () => {
  let p = updateStreak(emptyProgress(), T0, 0);
  p = updateStreak(p, at(1), 0);
  assert.equal(p.streak.count, 2);
  assert.equal(updateStreak(p, at(4), 0).streak.count, 1);
  assert.equal(currentStreak(p, at(3), 0), 0);
});

test('streak milestones', () => {
  assert.deepEqual([...STREAK_MILESTONES], [3, 7, 14, 30, 50, 100, 200, 365]);
  assert.equal(streakMilestone(6, 7), 7);
  assert.equal(streakMilestone(7, 7), undefined);
  assert.equal(streakMilestone(0, 1), undefined);
  assert.equal(streakMilestone(2, 3), 3);
  assert.equal(streakMilestone(0, 0), undefined);
});

test('calendar: Monday-first weeks with practised, frozen, pending, missed, today and future days', () => {
  // January 2026 starts on a Thursday.
  let p = recordLessonResult(emptyProgress(), 'a', { total: 4, correct: 4, accuracy: 1, xp: 40, stars: 3, skipped: 0, mistakes: [] }, [], at(-3), { tzOffsetMinutes: 0 });
  p = { ...p, streak: { count: 3, lastDayUTC: day0 - 1 }, freezes: 1, frozenDays: [day0 - 2] };
  const now = at(1); // Tuesday 6 Jan, last practice Sunday 4 Jan: Monday 5 Jan is pending a freeze
  const weeks = streakCalendar(p, 2026, 0, now, 0);
  assert.equal(weeks.length, 5);
  assert.ok(weeks.every((w) => w.length === 7));
  const cells = weeks.flat();
  const first = cells.find((c) => c.state !== 'outside')!;
  assert.equal(first.date, 1);
  assert.equal(cells.indexOf(first), 3, '1 Jan is a Thursday: the 4th column');
  const of = (date: number) => cells.find((c) => c.state !== 'outside' && c.date === date)!;
  assert.equal(of(2).state, 'practised');
  assert.equal(of(3).state, 'frozen');
  assert.equal(of(4).state, 'practised', 'the streak day counts as practised');
  assert.equal(of(5).state, 'pending_freeze');
  assert.equal(of(6).state, 'today');
  assert.equal(of(6).isToday, true);
  assert.equal(of(7).state, 'future');
  assert.equal(of(1).state, 'missed');
  assert.equal(cells[0]!.state, 'outside');
  assert.equal(of(31).day, epochDayOf(2026, 0, 31));
  assert.deepEqual(monthOf(now, 0), { year: 2026, month0: 0 });
  assert.deepEqual(monthOf(now, 0, 1), { year: 2025, month0: 11 });
  assert.deepEqual(monthOf(now, 0, 12), { year: 2025, month0: 0 });
});

test('freezes never go above the maximum', () => {
  assert.equal(MAX_FREEZES, 2);
  const p = updateStreak(withStreak(3, 0, 5), at(3), 0);
  assert.equal(p.streak.count, 4);
  assert.equal(p.freezes, 0, 'held freezes are counted at the maximum of 2');
  assert.equal(streakStatus(withStreak(3, 0, 9), at(0), 0).freezes, 2);
});
