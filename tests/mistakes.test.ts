import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  getCourse, flattenLessons, emptyProgress, recordLessonResult, trimMistakes, mistakesQuiz, fixedIds, courseMistakeCount, isFixable, MAX_MISTAKES, type Exercise, type SessionSummary,
} from '../src/core';

const T0 = Date.UTC(2026, 5, 10, 9);
const fr = getCourse('fr-adult')!;
const en = getCourse('en-adult')!;
const exercises = (c = fr): Exercise[] => flattenLessons(c).flatMap((l) => l.exercises);

test('trimMistakes keeps the newest 80', () => {
  const m: Record<string, number> = {};
  for (let i = 0; i < 100; i++) m[`e${i}`] = T0 + i;
  const t = trimMistakes(m);
  assert.equal(Object.keys(t).length, MAX_MISTAKES);
  assert.ok('e99' in t && !('e0' in t));
  const small = { a: 1 };
  assert.equal(trimMistakes(small), small);
});

test('lesson results add wrong answers and remove ones answered right', () => {
  const [a, b, c] = exercises().filter(isFixable);
  const s1: SessionSummary = { total: 3, correct: 1, accuracy: 0.33, xp: 10, stars: 0, skipped: 0, mistakes: [a!.id, b!.id], entries: [] };
  let p = recordLessonResult(emptyProgress(), 'L', s1, [], T0);
  assert.deepEqual(Object.keys(p.mistakes!).sort(), [a!.id, b!.id].sort());
  const s2: SessionSummary = {
    total: 2, correct: 1, accuracy: 0.5, xp: 10, stars: 1, skipped: 0, mistakes: [c!.id],
    entries: [{ exerciseId: a!.id, correct: true, scored: true, score: 1 }, { exerciseId: c!.id, correct: false, scored: true, score: 0 }],
  };
  p = recordLessonResult(p, 'L', s2, [], T0 + 1000);
  assert.deepEqual(Object.keys(p.mistakes!).sort(), [b!.id, c!.id].sort());
  assert.equal(p.mistakes![c!.id], T0 + 1000);
  const clean = recordLessonResult(emptyProgress(), 'L', { ...s2, mistakes: [], entries: [] }, [], T0);
  assert.equal(clean.mistakes, undefined, 'no mistakes field on a clean save');
});

test('the Fix mistakes quiz: this course only, newest first, auto-gradable, at most 10', () => {
  const fixable = exercises().filter(isFixable);
  const speaking = exercises().find((e) => e.type === 'speak_word' || e.type === 'speak_sentence');
  const mistakes: Record<string, number> = {};
  fixable.slice(0, 14).forEach((e, i) => (mistakes[e.id] = T0 + i));
  if (speaking) mistakes[speaking.id] = T0 + 100;
  mistakes[exercises(en).find(isFixable)!.id] = T0 + 200;
  const p = { ...emptyProgress(), mistakes };
  assert.equal(courseMistakeCount(fr, p), 14);
  const q = mistakesQuiz(fr, p, 10, 5);
  assert.equal(q.id, 'mistakes:fr-adult');
  assert.equal(q.exercises.length, 10);
  const newest = new Set(fixable.slice(4, 14).map((e) => e.id));
  assert.ok(q.exercises.every((e) => newest.has(e.id)), 'the 10 newest');
  assert.deepEqual(mistakesQuiz(fr, p, 10, 5), q, 'deterministic for a seed');
  assert.ok(q.exercises.every((e) => e.type !== 'speak_word' && e.type !== 'speak_sentence'));
  assert.deepEqual(mistakesQuiz(fr, emptyProgress()).exercises, []);
  assert.equal(courseMistakeCount(en, p), 1);
});

test('fixedIds lists the exercises answered right', () => {
  assert.deepEqual(
    fixedIds({ entries: [{ exerciseId: 'a', correct: true, scored: true, score: 1 }, { exerciseId: 'b', correct: false, scored: true, score: 0 }, { exerciseId: 'c', correct: true, scored: false, score: 1 }] }),
    ['a'],
  );
  assert.deepEqual(fixedIds({}), []);
});
