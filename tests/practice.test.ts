import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  emptyProgress, recordPracticeResult, recordReviewTick, practiceXpAllowed, recordLessonResult, recordSpellingSession, lessonXpAwarded, localDay, mergeProgress,
  type Progress, type SessionSummary,
} from '../src/core';

const T0 = Date.UTC(2026, 5, 10, 9);
const DAY = 86_400_000;
const day = (t = T0) => String(localDay(t, 0));

test('quick match rounds: XP ceiling 60 a day, counters, best per course, streak', () => {
  let p = emptyProgress();
  p = recordPracticeResult(p, { kind: 'speed', courseId: 'fr-adult', xp: 20, minutes: 1, matches: 24 }, T0, 0);
  p = recordPracticeResult(p, { kind: 'speed', courseId: 'fr-adult', xp: 20, minutes: 1, matches: 18 }, T0 + 1, 0);
  p = recordPracticeResult(p, { kind: 'speed', courseId: 'fr-adult', xp: 20, minutes: 1, matches: 30 }, T0 + 2, 0);
  assert.equal(practiceXpAllowed(p, 'speed', 20, T0 + 3, 0), 0);
  p = recordPracticeResult(p, { kind: 'speed', courseId: 'de-adult', xp: 20, minutes: 1, matches: 9 }, T0 + 3, 0);
  const a = p.activity[day()]!;
  assert.equal(p.xp, 60);
  assert.equal(a.xp, 60);
  assert.equal(a.roundXp, 60);
  assert.equal(a.rounds, 4);
  assert.equal(a.minutes, 4);
  assert.deepEqual(p.speedBest, { 'fr-adult': 30, 'de-adult': 9 });
  assert.equal(p.streak.count, 1, 'a round keeps the streak going');
  const next = recordPracticeResult(p, { kind: 'speed', courseId: 'fr-adult', xp: 20, minutes: 1, matches: 5 }, T0 + DAY, 0);
  assert.equal(next.xp, 80, 'a new day has a new ceiling');
  assert.equal(next.streak.count, 2);
});

test('Fix mistakes sessions: XP ceiling, fixed counter, fixed ids leave the list', () => {
  let p: Progress = { ...emptyProgress(), mistakes: { a: T0, b: T0, c: T0 } };
  p = recordPracticeResult(p, { kind: 'mistakes', courseId: 'fr-adult', xp: 50, minutes: 3, fixedIds: ['a', 'b', 'a'] }, T0, 0);
  assert.deepEqual(p.mistakes, { c: T0 });
  assert.equal(p.activity[day()]!.fixed, 2);
  assert.equal(p.activity[day()]!.fixXp, 50);
  p = recordPracticeResult(p, { kind: 'mistakes', courseId: 'fr-adult', xp: 50, minutes: 3, fixedIds: [] }, T0 + 1, 0);
  assert.equal(p.xp, 60);
  assert.equal(p.activity[day()]!.fixXp, 60);
  assert.equal(practiceXpAllowed(p, 'speed', 20, T0, 0), 20, 'each kind has its own ceiling');
});

test('review ticks: +1 XP unless "again", 20 a day, a minute per 3 reviews, streak from the 5th', () => {
  let p = emptyProgress();
  for (let i = 0; i < 4; i++) p = recordReviewTick(p, 'good', T0 + i, 0);
  assert.equal(p.streak.lastDayUTC, null, 'four reviews do not move the streak');
  p = recordReviewTick(p, 'again', T0 + 5, 0);
  assert.equal(p.streak.count, 1, 'the 5th review keeps the streak going');
  const a = p.activity[day()]!;
  assert.deepEqual([a.reviews, a.reviewXp, a.xp, a.minutes], [5, 4, 4, 1]);
  for (let i = 0; i < 30; i++) p = recordReviewTick(p, 'easy', T0 + 10 + i, 0);
  assert.equal(p.activity[day()]!.reviewXp, 20);
  assert.equal(p.xp, 20);
  assert.equal(p.activity[day()]!.minutes, 11);
});

const sum = (stars: 0 | 1 | 2 | 3, xp = 40, total = 4): SessionSummary => ({ total, correct: total, accuracy: 1, xp, stars, skipped: 0, mistakes: [] });

test('lesson replays of a 3-star lesson pay half; perfect lessons are counted', () => {
  assert.equal(lessonXpAwarded(40), 40);
  assert.equal(lessonXpAwarded(40, { stars: 2 }), 40);
  assert.equal(lessonXpAwarded(45, { stars: 3 }), 22);
  let p = recordLessonResult(emptyProgress(), 'L', sum(2), [], T0);
  p = recordLessonResult(p, 'L', sum(3), [], T0);
  p = recordLessonResult(p, 'L', sum(3), [], T0);
  assert.equal(p.xp, 100);
  assert.equal(p.activity[day()]!.xp, 100, 'every XP grant writes the day');
  assert.equal(p.activity[day()]!.perfect, 2);
  const teach = recordLessonResult(emptyProgress(), 'T', sum(3, 0, 0), [], T0);
  assert.equal(teach.activity[day()]!.perfect, undefined, 'teaching-only lessons are not perfect lessons');
});

test('spelling counts solved words for the spelling quest', () => {
  const p = recordSpellingSession(emptyProgress(), [{ key: 'fr:a', firstTry: true, solved: true }, { key: 'fr:b', firstTry: false, solved: true }, { key: 'fr:c', firstTry: false, solved: false }],
    { total: 3, firstTry: 1, solved: 2, accuracy: 0.33, stars: 1, xp: 25, bestRun: 1 }, T0);
  assert.equal(p.activity[day()]!.spelled, 2);
});

test('mergeProgress joins play fields', () => {
  const a: Progress = {
    ...emptyProgress(), freezes: 1, frozenDays: [3, 5], bestStreak: 9, speedBest: { fr: 12 }, mistakes: { x: 5, y: 9 },
    quests: { day: 10, items: [{ kind: 'lessons', target: 2 }] }, activity: { '10': { xp: 10, lessons: 1, minutes: 2, reviews: 3, perfect: 1 } },
  };
  const b: Progress = { ...emptyProgress(), freezes: 2, frozenDays: [4, 5], bestStreak: 4, speedBest: { fr: 20, de: 3 }, mistakes: { x: 7 }, activity: { '10': { xp: 5, lessons: 0, minutes: 1, reviews: 2, rounds: 1 } } };
  const m = mergeProgress(a, b);
  assert.equal(m.freezes, 2);
  assert.deepEqual(m.frozenDays, [3, 4, 5]);
  assert.equal(m.bestStreak, 9);
  assert.deepEqual(m.speedBest, { fr: 20, de: 3 });
  assert.deepEqual(m.mistakes, { x: 7, y: 9 });
  assert.deepEqual(m.quests, a.quests);
  assert.deepEqual(m.activity['10'], { xp: 15, lessons: 1, minutes: 3, reviews: 5, perfect: 1, rounds: 1 });
  const plain = mergeProgress(emptyProgress(), emptyProgress());
  for (const k of ['freezes', 'frozenDays', 'bestStreak', 'speedBest', 'mistakes', 'quests'] as const) assert.equal(plain[k], undefined, k);
});
