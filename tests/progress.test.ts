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

const mkUnit = (id: string, lessons: string[]): Unit => ({
  id, title: id, description: id, objectives: ['o'], skills: ['grammar'], goalTags: [], kind: 'core', status: 'available',
  lessons: lessons.map((l) => ({ id: l, title: l, objectives: ['o'], skill: 'grammar' as const, kind: 'practice' as const, estMinutes: 3, exercises: [] })),
});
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
  assert.equal(p.xp, 125, 'replaying a lesson already finished with 3 stars pays half (50 + 25 + 50)');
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

// ---------------------------------------------------------------- v2: unlock, placement, test-out, lessonAccess

import {
  unlockedFlags, lessonAccess, lessonAccessInfo, continueLesson, unitState, isUnitCompleted, isLevelCompleted, unitCompletion, flattenUnits, findLevel,
  recordPlacementResult, recordTestOutResult, saveWritingDraftText, submitWritingResult, recordPronunciationAttempt, normalizeProgress, defaultPrefs, defaultParental,
} from '../src/core';
import { makeCourse } from './fixtures/courses';

const course = makeCourse(); // A1: Alpha(3) Beta(2); A2: Gamma(4) Delta(2); B1: Epsilon(1) Zeta(1); B2 coming soon
const flat = flattenUnits(course);
const ids = (n: number) => flat[n]!.lessons.map((l) => l.id);
const doneLessons = (...unitIdx: number[]): Progress => {
  let p = emptyProgress();
  for (const u of unitIdx) for (const id of ids(u)) p = recordLessonResult(p, id, summary(1, 3), [], T0);
  return p;
};
const profile = (track: 'kids' | 'teen' | 'adult' = 'adult', allowFreeBrowse = false) => ({ track, parental: track === 'kids' ? { ...defaultParental(), allowFreeBrowse } : undefined });

test('unlock v2: fresh learner has only the first unit open; completion opens the next one', () => {
  const fresh = emptyProgress();
  assert.deepEqual(unlockedFlags(course, fresh), [true, false, false, false, false, false]);
  assert.deepEqual(unlockedFlags(course, doneLessons(0)).slice(0, 3), [true, true, false]);
  assert.deepEqual(unlockedFlags(course, doneLessons(0, 1, 2)).slice(0, 5), [true, true, true, true, false]);
  assert.equal(flat.length, 6);
  assert.equal(unlockedFlags(course, fresh).length, flat.length);
});

test('unlock v2: placement opens everything below the placed level and the first unit of it', () => {
  const p = recordPlacementResult(emptyProgress(), { courseId: course.id, levelCode: 'A2', score: 0.7, at: T0 });
  assert.deepEqual(unlockedFlags(course, p), [true, true, true, false, false, false]);
  const b1 = recordPlacementResult(emptyProgress(), { courseId: course.id, levelCode: 'B1', score: 0.8, at: T0 });
  assert.deepEqual(unlockedFlags(course, b1), [true, true, true, true, true, false]);
  // placement for another course does not count
  const other = recordPlacementResult(emptyProgress(), { courseId: 'other', levelCode: 'B1', score: 0.8, at: T0 });
  assert.deepEqual(unlockedFlags(course, other), unlockedFlags(course, emptyProgress()));
  // and the next unit of the placed level opens by finishing the first
  let q = b1;
  for (const id of ids(4)) q = recordLessonResult(q, id, summary(1, 3), [], T0);
  assert.equal(unlockedFlags(course, q)[5], true);
  assert.equal(continueLesson(course, b1)!.unitId, flat[4]!.id, 'continue starts at the placed level');
});

test('unlock v2: test-out marks a unit complete and opens the next; level test-out covers all its units', () => {
  const unit1 = flat[0]!;
  const p = recordTestOutResult(emptyProgress(), unit1.id, 0.9, true, T0);
  assert.equal(isUnitCompleted(unit1, p), true);
  assert.equal(unitState(unit1, p), 'tested_out');
  assert.equal(unitCompletion(unit1, p), 1);
  assert.deepEqual(unlockedFlags(course, p).slice(0, 3), [true, true, false]);
  assert.equal(continueLesson(course, p)!.unitId, flat[1]!.id, 'continue skips tested-out units');
  // a failed attempt changes nothing
  const failed = recordTestOutResult(emptyProgress(), unit1.id, 0.4, false, T0);
  assert.equal(isUnitCompleted(unit1, failed), false);
  assert.equal(failed.testOuts[unit1.id]!.passed, false);
  // level test: passing the level marks each unit
  const a1 = findLevel(course, 'A1')!;
  const lv = recordTestOutResult(emptyProgress(), a1.id, 0.85, true, T0, a1.units.map((u) => u.id));
  for (const u of a1.units) assert.equal(lv.testOuts[u.id]!.viaLevel, a1.id);
  assert.equal(isLevelCompleted(a1, lv), true);
  assert.deepEqual(unlockedFlags(course, lv).slice(0, 4), [true, true, true, false]);
  // level id alone (without per-unit marks) is honoured too
  const bare = recordTestOutResult(emptyProgress(), a1.id, 0.85, true, T0);
  assert.equal(isUnitCompleted(a1.units[1]!, bare, a1.id), true);
  assert.deepEqual(unlockedFlags(course, bare).slice(0, 3), [true, true, true]);
  // tested out unit stays tested_out; finishing its lessons later turns it into complete
  let both = p;
  for (const id of ids(0)) both = recordLessonResult(both, id, summary(1, 3), [], T0);
  assert.equal(unitState(unit1, both), 'complete');
  assert.equal(unitState(flat[1]!, emptyProgress()), 'not_started');
  assert.equal(unitState(flat[1]!, doneLessons().completedLessons ? recordLessonResult(emptyProgress(), ids(1)[0]!, summary(1, 3), [], T0) : emptyProgress()), 'in_progress');
});

test('unlock v2: coming_soon levels and units are never open; units after them keep working', () => {
  const all = doneLessons(0, 1, 2, 3, 4, 5);
  assert.equal(unlockedFlags(course, all).every(Boolean), true);
  assert.equal(continueLesson(course, all), undefined);
  const hole = makeCourse();
  hole.levels[0]!.units[1] = { ...hole.levels[0]!.units[1]!, status: 'coming_soon', lessons: [] };
  const flags = unlockedFlags(hole, doneLessons(0));
  assert.equal(flags[1], false, 'coming_soon unit');
  assert.equal(flags[2], true, 'the unit after a coming_soon unit opens when the last playable one is done');
});

test('lessonAccess: open / soft_locked / blocked for teen, adult and kids', () => {
  const fresh = emptyProgress();
  const first = ids(0)[0]!;
  const later = ids(2)[0]!;
  assert.equal(lessonAccess(course, first, fresh, profile('adult')), 'open');
  assert.equal(lessonAccess(course, later, fresh, profile('adult')), 'soft_locked');
  assert.equal(lessonAccess(course, later, fresh, profile('teen')), 'soft_locked');
  assert.equal(lessonAccess(course, later, fresh, profile('kids')), 'blocked');
  assert.equal(lessonAccess(course, later, fresh, profile('kids', true)), 'soft_locked');
  assert.equal(lessonAccess(course, 'nope', fresh, profile('adult')), 'blocked');
  assert.equal(lessonAccess(course, later, doneLessons(0, 1), profile('kids')), 'open');
  const info = lessonAccessInfo(course, later, fresh, profile('adult'));
  assert.equal(info.access, 'soft_locked');
  assert.equal(info.buildsOn!.id, flat[1]!.id);
  assert.equal(lessonAccessInfo(course, first, fresh, profile('adult')).buildsOn, undefined);
  // coming soon content cannot be opened even when free browsing is allowed
  const soon = makeCourse();
  soon.levels[3]!.units = [{ ...flat[0]!, id: 'soon.u', status: 'coming_soon', lessons: [] }];
  assert.equal(lessonAccess(soon, 'whatever', fresh, profile('adult')), 'blocked');
  // with placement the placed level is open
  const placed = recordPlacementResult(emptyProgress(), { courseId: course.id, levelCode: 'B1', score: 1, at: T0 });
  assert.equal(lessonAccess(course, ids(4)[0]!, placed, profile('kids')), 'open');
});

test('recordLessonResult writes per-day activity (xp, lessons, minutes) in the learner\'s local day', () => {
  const late = Date.UTC(2026, 0, 1, 20, 0, 0); // 2026-01-02 01:30 in IST
  let p = recordLessonResult(emptyProgress(), 'a', summary(0.8), [], late, { tzOffsetMinutes: 330, minutes: 4 });
  p = recordLessonResult(p, 'b', summary(0.9), [], late + 60_000, { tzOffsetMinutes: 330 });
  const day = String(localDay(late, 330));
  assert.deepEqual(p.activity[day], { xp: 100, lessons: 2, minutes: 4 + 5 }); // default minutes = round(total / 2)
  assert.equal(Object.keys(p.activity).length, 1);
  assert.notEqual(day, String(localDay(late, 0)));
});

test('progress v2 helpers: draft, submit, pronunciation, placement; normalizeProgress fills old shapes', () => {
  let p = saveWritingDraftText(emptyProgress(), 'e1', 'Hello');
  assert.deepEqual(p.writing['e1'], { draft: 'Hello' });
  p = submitWritingResult(p, 'e1', 82, T0);
  assert.deepEqual(p.writing['e1'], { lastScore: 82, submittedAt: T0 });
  p = recordPronunciationAttempt(p, 'x1', 0.6);
  p = recordPronunciationAttempt(p, 'x1', 0.9);
  p = recordPronunciationAttempt(p, 'x1', 0.4);
  assert.deepEqual(p.pronunciation['x1'], { best: 0.9, attempts: 3 });
  assert.equal(recordPronunciationAttempt(p, 'x1', 1, true), p, 'self-assessed attempts are ignored');
  const old = normalizeProgress({ completedLessons: {}, stars: 1, xp: 5, streak: { count: 1, lastDayUTC: 3 }, stickers: ['s'], wordsKnown: [] });
  assert.deepEqual([old.testOuts, old.activity, old.pronunciation, old.writing], [{}, {}, {}, {}]);
  assert.equal(old.placement, undefined);
  assert.equal(normalizeProgress(undefined).xp, 0);
  assert.equal(defaultPrefs('kids').speechRate, 0.85);
  assert.equal(defaultPrefs('adult').speechRate, 1);
  assert.deepEqual(defaultParental(), { allowSkip: false, allowFreeBrowse: false, dailyLimitMinutes: null, speakingEnabled: true });
});

test('recordLessonResult: replays of 3-star lessons pay half, perfect lessons are counted, wrong answers are kept to fix', () => {
  let p = recordLessonResult(emptyProgress(), 'a', { ...summary(1, 3), mistakes: [] }, [], T0);
  p = recordLessonResult(p, 'a', { ...summary(0.8, 2), mistakes: ['a.e1'] }, [], T0 + 1);
  const day = String(localDay(T0, 0));
  assert.equal(p.xp, 75);
  assert.equal(p.activity[day]!.xp, 75);
  assert.equal(p.activity[day]!.perfect, 1);
  assert.deepEqual(p.mistakes, { 'a.e1': T0 + 1 });
  assert.equal(p.completedLessons['a']!.stars, 3);
});
