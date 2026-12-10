import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  placement, mulberry32, buildTestOut, testOutQuiz, scoreTestOut, testOutAvailability, startSession, sessionReducer, answer, UNIT_TEST_SIZE, LEVEL_TEST_SIZE,
  UNIT_PASS_MARK, LEVEL_PASS_MARK, TESTOUT_COOLDOWN_MS, isAutoGradable, flattenUnits, findLevel, type PlacementBank, type PlacementState,
} from '../src/core';
import { makeBank, makeCourse } from './fixtures/courses';
import { correctAnswer } from './helpers';

const ADULT_CODES = ['A1', 'A2', 'B1', 'B2', 'C1'];

/** Run a whole placement for a simulated learner who knows every level below `trueIdx` (p right) and little above. */
function simulate(bank: PlacementBank, trueIdx: number, seed: number, pKnown = 0.95, pUnknown = 0.2) {
  const rnd = mulberry32(seed * 7919 + 13);
  let s: PlacementState = placement.createPlacement(bank, seed);
  const seen: string[] = [];
  let guard = 0;
  while (!placement.isDone(s) && guard++ < 100) {
    const item = placement.nextItem(s)!;
    seen.push(item.id);
    const stage = bank.stages.findIndex((st) => st.levelCode === item.levelCode);
    s = placement.submit(s, { correct: rnd() < (stage < trueIdx ? pKnown : pUnknown) });
  }
  return { s, seen, result: placement.result(s) };
}

test('placement: a simulated B1 learner is placed at B1 in >= 90% of 200 seeds', () => {
  const bank = makeBank(ADULT_CODES);
  let hits = 0;
  for (let seed = 1; seed <= 200; seed++) if (simulate(bank, 2, seed).result.levelCode === 'B1') hits++;
  assert.ok(hits >= 180, `only ${hits}/200`);
});

test('placement: other true levels converge too (A1, A2, B2, C1)', () => {
  const bank = makeBank(ADULT_CODES);
  for (const [idx, code] of [[0, 'A1'], [1, 'A2'], [3, 'B2'], [4, 'C1']] as const) {
    let hits = 0;
    for (let seed = 1; seed <= 100; seed++) if (simulate(bank, idx, seed).result.levelCode === code) hits++;
    assert.ok(hits >= 88, `${code}: ${hits}/100`);
  }
});

test('placement: bounds (<= 30 items, no repeats, <= 2 visits per stage) and determinism', () => {
  const bank = makeBank(ADULT_CODES);
  for (let seed = 1; seed <= 60; seed++) {
    for (const trueIdx of [0, 2, 4]) {
      const { s, seen } = simulate(bank, trueIdx, seed, 0.7, 0.45); // noisy learner
      assert.ok(seen.length <= 30, `seed ${seed}: ${seen.length}`);
      assert.equal(new Set(seen).size, seen.length);
      assert.ok(s.visits.every((v) => v <= 2));
      assert.ok(placement.isDone(s));
    }
  }
  assert.deepEqual(simulate(bank, 2, 5).seen, simulate(bank, 2, 5).seen);
  assert.notDeepEqual(simulate(bank, 2, 5).seen, simulate(bank, 2, 6).seen);
});

test('placement: adults start at A2; blocks mix skills; 5 items per block', () => {
  const bank = makeBank(ADULT_CODES);
  const s = placement.createPlacement(bank, 42);
  assert.equal(placement.nextItem(s)!.levelCode, 'A2');
  let t = s;
  const first5: string[] = [];
  for (let i = 0; i < 5; i++) {
    const item = placement.nextItem(t)!;
    assert.equal(item.levelCode, 'A2');
    first5.push(item.skill);
    t = placement.submit(t, true);
  }
  assert.ok(new Set(first5).size >= 4, first5.join());
  // 5/5 correct passes A2 and moves up to B1
  assert.equal(placement.nextItem(t)!.levelCode, 'B1');
  // teen and kids start at the first stage
  assert.equal(placement.nextItem(placement.createPlacement(makeBank(['T1', 'T2', 'T3', 'T4'], 'teen'), 1))!.levelCode, 'T1');
  assert.equal(placement.nextItem(placement.createPlacement(makeBank(['K1', 'K2', 'K3', 'K4'], 'kids', 6), 1))!.levelCode, 'K1');
});

test('placement: 3/5 draws 3 more items and needs 2/3 to pass; max visits stop the loop', () => {
  const bank = makeBank(ADULT_CODES);
  let s = placement.createPlacement(bank, 3);
  for (const ok of [true, true, true, false, false]) s = placement.submit(s, ok);
  assert.equal(placement.isDone(s), false);
  assert.equal(s.block!.extra, true);
  assert.equal(s.block!.queue.length, 3);
  assert.equal(placement.nextItem(s)!.levelCode, 'A2');
  for (const ok of [true, true, false]) s = placement.submit(s, ok); // 2/3 -> pass
  assert.equal(s.passed[1], true);
  assert.equal(placement.nextItem(s)!.levelCode, 'B1');
  // same borderline block but 1/3 -> fail, drops to A1
  let f = placement.createPlacement(bank, 3);
  for (const ok of [true, true, true, false, false]) f = placement.submit(f, ok);
  for (const ok of [true, false, false]) f = placement.submit(f, ok);
  assert.equal(f.passed[1], false);
  assert.equal(placement.nextItem(f)!.levelCode, 'A1');
  assert.equal(placement.result(f).confidence, 'medium');
});

test('placement: "I don\'t know" (wrong) all the way places at the lowest level; passing everything caps at the top level', () => {
  const bank = makeBank(ADULT_CODES);
  let s = placement.createPlacement(bank, 9);
  while (!placement.isDone(s)) s = placement.submit(s, { correct: false });
  const low = placement.result(s);
  assert.equal(low.levelCode, 'A1');
  assert.equal(low.score, 0);
  assert.equal(low.confidence, 'high');
  let t = placement.createPlacement(bank, 9);
  while (!placement.isDone(t)) t = placement.submit(t, true);
  const top = placement.result(t);
  assert.equal(top.levelCode, 'C1');
  assert.equal(top.score, 1);
  assert.deepEqual(Object.keys(top.perStage), ADULT_CODES);
  assert.equal(top.perStage['A1']!.asked, 0);
  assert.equal(top.perStage['C1']!.passed, true);
  assert.ok(t.total <= 30);
  const p = placement.placementProgress(t);
  assert.equal(p.answered, t.total);
  assert.equal(p.max, 30);
});

test('placement: kids use a one-way ladder (stop at first failed stage, max 16 items)', () => {
  const bank = makeBank(['K1', 'K2', 'K3', 'K4'], 'kids', 6);
  let s = placement.createPlacement(bank, 4);
  for (let i = 0; i < 6 && !placement.isDone(s); i++) s = placement.submit(s, true); // K1 passes (6 items => at least 5/5 first block)
  assert.equal(placement.nextItem(s)?.levelCode, 'K2');
  // fail K2 -> done, placed at K2
  while (!placement.isDone(s)) s = placement.submit(s, false);
  assert.equal(placement.result(s).levelCode, 'K2');
  assert.ok(s.total <= 16);
  let all = placement.createPlacement(bank, 4);
  while (!placement.isDone(all)) all = placement.submit(all, true);
  assert.equal(placement.result(all).levelCode, 'K4');
  assert.ok(all.total <= 16);
});

test('placement: empty (stub) banks finish immediately; submit after done is a no-op', () => {
  const empty = placement.createPlacement({ id: 'e', track: 'adult', stages: [{ levelCode: 'A1', items: [] }] }, 1);
  assert.equal(placement.isDone(empty), true);
  assert.equal(placement.nextItem(empty), undefined);
  assert.equal(placement.result(empty).levelCode, '');
  assert.equal(placement.submit(empty, true), empty);
});

// ------------------------------------------------------------------ test-out

test('test-out: unit check has 10 gradable items with at least one per lesson', () => {
  const course = makeCourse();
  const unit = flattenUnits(course)[2]!; // Gamma: 4 lessons
  const plan = buildTestOut({ kind: 'unit', unitId: unit.id }, course, 11)!;
  assert.equal(plan.items.length, UNIT_TEST_SIZE);
  assert.equal(plan.scopeId, unit.id);
  assert.equal(plan.passMark, UNIT_PASS_MARK);
  assert.ok(plan.items.every(isAutoGradable));
  assert.deepEqual([...new Set(plan.sourceLessonIds)].sort(), unit.lessons.map((l) => l.id).sort());
  assert.equal(new Set(plan.items.map((e) => e.id)).size, plan.items.length);
  assert.deepEqual(buildTestOut({ kind: 'unit', unitId: unit.id }, course, 11)!.items.map((e) => e.id), plan.items.map((e) => e.id));
  assert.notDeepEqual(buildTestOut({ kind: 'unit', unitId: unit.id }, course, 12)!.items.map((e) => e.id), plan.items.map((e) => e.id));
  assert.equal(buildTestOut({ kind: 'unit', unitId: 'nope' }, course, 1), undefined);
});

test('test-out: excludeTypes and small units', () => {
  const course = makeCourse();
  const unit = flattenUnits(course)[1]!; // Beta: 2 lessons x 6 gradable = 12
  const plan = buildTestOut({ kind: 'unit', unitId: unit.id }, course, 3, { excludeTypes: ['cloze', 'type_answer'] })!;
  assert.ok(plan.items.every((e) => e.type === 'multiple_choice'));
  assert.equal(plan.items.length, 8); // only 4 + 4 multiple choice exist
  assert.deepEqual(new Set(plan.sourceLessonIds).size, 2);
});

test('test-out: level test has 20 items spread over its units in proportion to lesson counts', () => {
  const course = makeCourse();
  const level = findLevel(course, 'A2')!; // Gamma 4 lessons, Delta 2 lessons
  const plan = buildTestOut({ kind: 'level', levelId: level.id }, course, 5)!;
  assert.equal(plan.items.length, LEVEL_TEST_SIZE);
  assert.equal(plan.passMark, LEVEL_PASS_MARK);
  assert.deepEqual(plan.unitIds, level.units.map((u) => u.id));
  const perUnit = level.units.map((u) => plan.sourceLessonIds.filter((id) => u.lessons.some((l) => l.id === id)).length);
  assert.deepEqual(perUnit, [13, 7]);
  assert.ok(plan.items.every(isAutoGradable));
  const cs = buildTestOut({ kind: 'level', levelId: 'B2' }, course, 5)!;
  assert.equal(cs.items.length, 0, 'coming_soon level has nothing to test');
});

test('test-out: quiz session defers feedback, scoring uses 80% (unit) and 75% (level)', () => {
  const course = makeCourse();
  const unit = flattenUnits(course)[0]!;
  const plan = buildTestOut({ kind: 'unit', unitId: unit.id }, course, 2)!;
  const run = (wrong: number) => {
    let s = startSession(testOutQuiz(plan), { mode: 'quiz' });
    let i = 0;
    while (s.status === 'active') {
      assert.equal(s.phase, 'question');
      const e = s.exercises[s.index]!;
      s = sessionReducer(s, { type: 'answer', answer: i++ < wrong ? answer.index(1) : correctAnswer(e) });
      if (s.status === 'active') assert.equal(s.lastResult, undefined, 'no per-item feedback in quiz mode');
    }
    assert.equal(s.status, 'finished');
    return s.status === 'finished' ? s.summary : undefined;
  };
  const perfect = run(0)!;
  assert.deepEqual(scoreTestOut(plan, perfect), { score: 1, passed: true });
  assert.equal(scoreTestOut(plan, run(2)!).passed, true); // 8/10 = 0.8
  assert.equal(scoreTestOut(plan, run(3)!).passed, false); // 7/10
  const levelPlan = buildTestOut({ kind: 'level', levelId: findLevel(course, 'A1')!.id }, course, 2)!;
  assert.equal(scoreTestOut(levelPlan, { accuracy: 0.75, total: 20 }).passed, true);
  assert.equal(scoreTestOut(levelPlan, { accuracy: 0.7, total: 20 }).passed, false);
  assert.equal(scoreTestOut(levelPlan, { accuracy: 1, total: 0 }).passed, false);
});

test('test-out: 10-minute cooldown after a failed attempt', () => {
  const t0 = 1_000_000;
  assert.deepEqual(testOutAvailability(undefined, t0), { allowed: true, remainingMs: 0 });
  assert.deepEqual(testOutAvailability({ score: 0.9, passed: true, at: t0 }, t0 + 1), { allowed: true, remainingMs: 0 });
  const fail = { score: 0.5, passed: false, at: t0 };
  const early = testOutAvailability(fail, t0 + 60_000);
  assert.equal(early.allowed, false);
  assert.equal(early.retryAt, t0 + TESTOUT_COOLDOWN_MS);
  assert.equal(early.remainingMs, TESTOUT_COOLDOWN_MS - 60_000);
  assert.equal(testOutAvailability(fail, t0 + TESTOUT_COOLDOWN_MS).allowed, true);
});
