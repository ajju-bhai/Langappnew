import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  createCard, review, dueCards, DAY_MS, MINUTE_MS, emptyProgress, updateStreak, currentStreak, localDay, awardSticker, awardNextSticker,
  isUnitUnlocked, unlocked, recordLessonResult, generateChallenge, checkChallenge, mulberry32, nextLesson, STICKERS,
  type Unit, type Progress, type SessionSummary,
} from '../src/core';

const T0 = Date.UTC(2026, 0, 1, 12, 0, 0);

test('SRS: new card is due immediately', () => {
  const c = createCard('w', T0);
  assert.equal(c.due, T0);
  assert.equal(c.ease, 2.5);
  assert.equal(dueCards([c], T0).length, 1);
});

test('SRS: good, good, good sequence 1 -> 3 -> 8 days', () => {
  let c = createCard('w', T0);
  c = review(c, 'good', T0);
  assert.equal(c.intervalDays, 1);
  assert.equal(c.due, T0 + DAY_MS);
  assert.equal(c.reps, 1);
  c = review(c, 'good', c.due);
  assert.equal(c.intervalDays, 3);
  c = review(c, 'good', c.due);
  assert.equal(c.intervalDays, 8); // round(3 * 2.5)
  assert.equal(c.ease, 2.5);
  assert.equal(c.reps, 3);
  assert.equal(c.lapses, 0);
});

test('SRS: again resets and lowers ease, floors at 1.3', () => {
  let c = createCard('w', T0);
  c = review(review(c, 'good', T0), 'good', T0);
  c = review(c, 'again', T0);
  assert.equal(c.reps, 0);
  assert.equal(c.lapses, 1);
  assert.equal(c.ease, 2.3);
  assert.equal(c.due, T0 + 10 * MINUTE_MS);
  assert.equal(dueCards([c], T0).length, 0);
  assert.equal(dueCards([c], T0 + 10 * MINUTE_MS).length, 1);
  for (let i = 0; i < 10; i++) c = review(c, 'again', T0);
  assert.equal(c.ease, 1.3);
  assert.equal(c.lapses, 11);
});

test('SRS: hard and easy', () => {
  let c = review(createCard('w', T0), 'hard', T0);
  assert.equal(c.intervalDays, 1);
  assert.equal(c.ease, 2.35);
  c = review(c, 'hard', T0);
  assert.equal(c.intervalDays, 1); // max(1, round(1.2))
  let e = review(createCard('e', T0), 'easy', T0);
  assert.equal(e.intervalDays, 3);
  assert.equal(e.ease, 2.65);
  e = review(e, 'easy', T0);
  assert.equal(e.intervalDays, 7);
  e = review(e, 'easy', T0);
  assert.equal(e.intervalDays, Math.round(7 * 2.8 * 1.3));
});

test('SRS: review is pure and dueCards sorts most overdue first', () => {
  const c = createCard('a', T0);
  const r = review(c, 'good', T0);
  assert.equal(c.reps, 0);
  assert.notEqual(r, c);
  const cards = [
    { ...createCard('b', T0), due: T0 - 1000 },
    { ...createCard('a', T0), due: T0 - 5000 },
    { ...createCard('c', T0), due: T0 + 1000 },
  ];
  assert.deepEqual(dueCards(cards, T0).map((x) => x.id), ['a', 'b']);
});

test('streak: first lesson, same day, next day, gap', () => {
  let p = emptyProgress();
  p = updateStreak(p, T0, 0);
  assert.equal(p.streak.count, 1);
  const same = updateStreak(p, T0 + 3 * 3600_000, 0);
  assert.equal(same.streak.count, 1);
  const next = updateStreak(p, T0 + DAY_MS, 0);
  assert.equal(next.streak.count, 2);
  const gap = updateStreak(next, T0 + 4 * DAY_MS, 0);
  assert.equal(gap.streak.count, 1);
  assert.equal(currentStreak(next, T0 + DAY_MS + 3600_000, 0), 2);
  assert.equal(currentStreak(next, T0 + 3 * DAY_MS, 0), 0);
});

test('streak: day boundary depends on timezone offset (minutes east of UTC)', () => {
  // 20:00 UTC and 21:00 UTC on 5 Jan.
  const a = Date.UTC(2026, 0, 5, 20, 0);
  const b = Date.UTC(2026, 0, 5, 21, 0);
  // In IST (+330) these are 01:30 and 02:30 on 6 Jan: same local day.
  assert.equal(localDay(a, 330), localDay(b, 330));
  // At UTC+4 they are 00:00 and 01:00 on 6 Jan but 19:59 UTC is still 5 Jan local day +4 => boundary check:
  const before = Date.UTC(2026, 0, 5, 19, 59);
  const after = Date.UTC(2026, 0, 5, 20, 0);
  assert.equal(localDay(after, 240) - localDay(before, 240), 1);
  assert.equal(localDay(after, 0) - localDay(before, 0), 0);
  // Learning at 23:30 and 00:30 local (IST) counts as consecutive days although only 1h apart.
  const ist = 330;
  const lateNight = Date.UTC(2026, 0, 5, 18, 0); // 23:30 IST on 5 Jan
  const justAfter = Date.UTC(2026, 0, 5, 19, 0); // 00:30 IST on 6 Jan
  let p = updateStreak(emptyProgress(), lateNight, ist);
  p = updateStreak(p, justAfter, ist);
  assert.equal(p.streak.count, 2);
  // Same two instants viewed in UTC are the same day.
  let q = updateStreak(emptyProgress(), lateNight, 0);
  q = updateStreak(q, justAfter, 0);
  assert.equal(q.streak.count, 1);
  // Negative offsets (New York -300): 03:00 UTC is still the previous local day.
  assert.equal(localDay(Date.UTC(2026, 0, 6, 3, 0), -300), localDay(Date.UTC(2026, 0, 5, 12, 0), -300));
});

test('streak: clock moving backwards does not reset', () => {
  let p = updateStreak(emptyProgress(), T0 + 5 * DAY_MS, 0);
  p = updateStreak(p, T0 + 6 * DAY_MS, 0);
  const back = updateStreak(p, T0, 0);
  assert.equal(back.streak.count, 2);
});

test('stickers are idempotent and sequential', () => {
  let p = emptyProgress();
  p = awardSticker(p, 'sticker-sun');
  assert.equal(awardSticker(p, 'sticker-sun'), p);
  const r = awardNextSticker(p);
  assert.equal(r.sticker?.id, STICKERS[1]!.id);
  assert.equal(r.progress.stickers.length, 2);
});

const mkUnit = (id: string, lessons: string[]): Unit => ({ id, title: id, goalTags: [], lessons: lessons.map((l) => ({ id: l, title: l, exercises: [] })) });
const units = [mkUnit('u0', ['a', 'b']), mkUnit('u1', ['c', 'd']), mkUnit('u2', ['e'])];
const summary = (accuracy: number, stars: 0 | 1 | 2 | 3 = 2): SessionSummary => ({ total: 10, correct: Math.round(accuracy * 10), accuracy, xp: 50, stars, skipped: 0, mistakes: [] });

test('unlock rule: first unit open, next needs >=80% average or completion', () => {
  let p: Progress = emptyProgress();
  assert.equal(isUnitUnlocked(units, 0, p), true);
  assert.equal(isUnitUnlocked(units, 1, p), false);
  p = recordLessonResult(p, 'a', summary(0.7), [], T0);
  assert.equal(isUnitUnlocked(units, 1, p), false); // 70% and unit not complete
  p = recordLessonResult(p, 'a', summary(0.9), [], T0); // best accuracy 0.9
  assert.equal(isUnitUnlocked(units, 1, p), true); // 90% on attempted lessons
  assert.equal(unlocked(units, 2, p), false);
  // completion with a low score also unlocks
  let q: Progress = emptyProgress();
  q = recordLessonResult(q, 'a', summary(0.5, 1), [], T0);
  q = recordLessonResult(q, 'b', summary(0.6, 1), [], T0);
  assert.equal(isUnitUnlocked(units, 1, q), true);
  assert.equal(isUnitUnlocked(units, 99, q), false);
  assert.equal(isUnitUnlocked(units, -1, q), false);
});

test('unlock rule is chained: unit 2 needs unit 1 unlocked too', () => {
  let p: Progress = emptyProgress();
  p = recordLessonResult(p, 'c', summary(1, 3), [], T0);
  p = recordLessonResult(p, 'd', summary(1, 3), [], T0);
  assert.equal(isUnitUnlocked(units, 2, p), false); // unit 1 itself locked (unit 0 untouched)
  p = recordLessonResult(p, 'a', summary(0.85), [], T0);
  assert.equal(isUnitUnlocked(units, 2, p), true);
});

test('recordLessonResult keeps best values, sums stars, dedupes words', () => {
  let p = emptyProgress();
  p = recordLessonResult(p, 'a', summary(0.9, 3), ['sun', 'apple'], T0);
  p = recordLessonResult(p, 'a', summary(0.5, 1), ['sun'], T0 + 1);
  p = recordLessonResult(p, 'b', summary(0.7, 2), ['pig'], T0 + 2);
  assert.equal(p.completedLessons['a']!.stars, 3);
  assert.equal(p.completedLessons['a']!.attempts, 2);
  assert.equal(p.stars, 5);
  assert.equal(p.xp, 150);
  assert.deepEqual(p.wordsKnown, ['sun', 'apple', 'pig']);
  assert.deepEqual(nextLesson(units, p), { unitIndex: 1, lessonId: 'c' });
});

test('parent gate: challenges are deterministic for a seed and checkable', () => {
  const c1 = generateChallenge(mulberry32(42));
  const c2 = generateChallenge(mulberry32(42));
  assert.deepEqual(c1, c2);
  assert.match(c1.question, /^What is \d+ [+x-] \d+\?$/);
  assert.equal(checkChallenge(c1, c1.answer), true);
  assert.equal(checkChallenge(c1, String(c1.answer)), true);
  assert.equal(checkChallenge(c1, ` ${c1.answer} `), true);
  assert.equal(checkChallenge(c1, c1.answer + 1), false);
  assert.equal(checkChallenge(c1, ''), false);
  assert.equal(checkChallenge(c1, 'abc'), false);
  // fixed rng values
  assert.deepEqual(generateChallenge(() => 0), { question: 'What is 6 + 5?', answer: 11 });
  assert.equal(generateChallenge(() => 0.999).answer, 81);
  for (let seed = 0; seed < 200; seed++) {
    const c = generateChallenge(mulberry32(seed));
    assert.ok(Number.isInteger(c.answer) && c.answer > 0);
  }
});
