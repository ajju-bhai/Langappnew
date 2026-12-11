import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  getCourse, flattenLessons, englishPack, validatePack, PICTURE_IDS, placementBankFor, STICKERS, type Course,
} from '../src/core';

/** PLAN section 3 v1 minimums. These fail if content is removed or shrinks below what the app promises. */
function stats(course: Course) {
  const lessons = flattenLessons(course);
  const ex = lessons.flatMap((l) => l.exercises);
  return {
    lessons: lessons.length,
    exercises: ex.length,
    essays: ex.filter((e) => e.type === 'essay').length,
    guided: ex.filter((e) => e.type === 'guided_writing').length,
  };
}

const bankItems = (course: Course) => placementBankFor(course)!.stages.reduce((n, s) => n + s.items.length, 0);

test('volume: kids course (K1-K3 complete, K4 U1-U4)', () => {
  const c = getCourse('en-kids')!;
  const s = stats(c);
  assert.ok(s.lessons >= 61, `kids lessons ${s.lessons}`);
  assert.ok(s.exercises >= 450, `kids exercises ${s.exercises}`);
  assert.ok(bankItems(c) >= 24, 'kids placement items');
});

test('volume: young learner course (T1, T2 and most of T3)', () => {
  const c = getCourse('en-teen')!;
  const s = stats(c);
  assert.ok(s.lessons >= 77, `teen lessons ${s.lessons}`);
  assert.ok(s.exercises >= 800, `teen exercises ${s.exercises}`);
  assert.ok(s.essays >= 6, `teen essays ${s.essays}`);
  assert.ok(s.guided >= 8, `teen guided writing ${s.guided}`);
  assert.ok(bankItems(c) >= 48, 'teen placement items');
});

test('volume: adult course (A1, A2, B1 complete, B2 core, C1 sample)', () => {
  const c = getCourse('en-adult')!;
  const s = stats(c);
  assert.ok(s.lessons >= 130, `adult lessons ${s.lessons}`);
  assert.ok(s.exercises >= 1400, `adult exercises ${s.exercises}`);
  assert.ok(s.essays + s.guided >= 15, `adult writing tasks ${s.essays + s.guided}`);
  assert.ok(bankItems(c) >= 60, 'adult placement items');
});

test('volume: whole pack validates with no errors; pictures and stickers', () => {
  const result = validatePack(englishPack);
  assert.deepEqual(result.errors, []);
  assert.ok(PICTURE_IDS.length >= 180, `pictures ${PICTURE_IDS.length}`);
  assert.equal(STICKERS.length, 40);
});
