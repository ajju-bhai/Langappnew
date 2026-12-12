import type { Course, Exercise, ExerciseType, Unit } from '../content/types';
import { findLevel, findUnit, isPlayableUnit, levelOfUnit } from '../content/query';
import { isAutoGradable } from '../engine/grade';
import type { SessionSummary } from '../engine/session';
import type { TestOutRecord } from '../engine/progress';

export const UNIT_TEST_SIZE = 10;
export const LEVEL_TEST_SIZE = 20;
export const UNIT_PASS_MARK = 0.8;
export const LEVEL_PASS_MARK = 0.75;
/** After a failed attempt the learner waits this long before retrying the same scope. */
export const TESTOUT_COOLDOWN_MS = 10 * 60_000;

export type TestOutScope = { kind: 'unit'; unitId: string } | { kind: 'level'; levelId: string };

export interface TestOutPlan {
  /** Unit id or level id: the key used in `progress.testOuts`. */
  scopeId: string;
  kind: 'unit' | 'level';
  passMark: number;
  /** Auto-gradable exercises to ask (play them with a quiz-mode session). */
  items: Exercise[];
  /** Lessons each item came from, aligned with `items`. */
  sourceLessonIds: string[];
  /** Units that become "tested out" when the plan is passed. */
  unitIds: string[];
}

export interface BuildOptions {
  excludeTypes?: readonly ExerciseType[];
}

function rngFrom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(arr: readonly T[], rnd: () => number): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

interface Picked {
  ex: Exercise;
  lessonId: string;
  order: number;
}

/** Choose `n` exercises from a unit: at least one per lesson (while n allows), the rest random. */
function sampleUnit(unit: Unit, n: number, rnd: () => number, exclude: ReadonlySet<string>): Picked[] {
  const pools = unit.lessons.map((l, li) => ({
    lesson: l,
    li,
    items: l.exercises
      .map((ex, ei) => ({ ex, lessonId: l.id, order: li * 1000 + ei }))
      .filter((p) => isAutoGradable(p.ex) && !exclude.has(p.ex.type)),
  }));
  const withItems = pools.filter((p) => p.items.length > 0);
  const chosen: Picked[] = [];
  const taken = new Set<string>();
  const firsts = withItems.length <= n ? withItems : shuffle(withItems, rnd).slice(0, n);
  for (const p of firsts) {
    const it = shuffle(p.items, rnd)[0]!;
    chosen.push(it);
    taken.add(it.ex.id);
  }
  const rest = shuffle(
    withItems.flatMap((p) => p.items).filter((p) => !taken.has(p.ex.id)),
    rnd,
  );
  for (const it of rest) {
    if (chosen.length >= n) break;
    chosen.push(it);
  }
  return chosen.sort((a, b) => a.order - b.order);
}

/** Split `total` over weights (largest remainder), giving every positive weight at least 1 when `total` allows. */
function allocate(weights: number[], total: number): number[] {
  const sum = weights.reduce((s, w) => s + w, 0);
  if (sum === 0) return weights.map(() => 0);
  const raw = weights.map((w) => (w / sum) * total);
  const base = raw.map((r, i) => (weights[i]! > 0 && total >= weights.filter((x) => x > 0).length ? Math.max(1, Math.floor(r)) : Math.floor(r)));
  let left = total - base.reduce((s, b) => s + b, 0);
  const order = raw.map((r, i) => ({ i, frac: r - Math.floor(r) })).sort((a, b) => b.frac - a.frac);
  for (let k = 0; left > 0 && order.length > 0; k = (k + 1) % order.length) {
    if (weights[order[k]!.i]! > 0) {
      base[order[k]!.i]! += 1;
      left--;
    }
  }
  while (left < 0) {
    const i = base.indexOf(Math.max(...base));
    base[i]! -= 1;
    left++;
  }
  return base;
}

/**
 * Build a test-out: unit check = 10 items (>= 1 per lesson), level test = 20 items spread over the level's units.
 * Returns undefined for an unknown scope. `items` can be shorter than the nominal size when the content has fewer
 * gradable exercises; an empty list means "no test available".
 */
export function buildTestOut(scope: TestOutScope, course: Course, seed: number, opts: BuildOptions = {}): TestOutPlan | undefined {
  const rnd = rngFrom(seed);
  const exclude = new Set<string>(opts.excludeTypes ?? []);
  if (scope.kind === 'unit') {
    const unit = findUnit(course, scope.unitId);
    if (!unit) return undefined;
    const picks = sampleUnit(unit, UNIT_TEST_SIZE, rnd, exclude);
    return { scopeId: unit.id, kind: 'unit', passMark: UNIT_PASS_MARK, items: picks.map((p) => p.ex), sourceLessonIds: picks.map((p) => p.lessonId), unitIds: [unit.id] };
  }
  const level = findLevel(course, scope.levelId);
  if (!level) return undefined;
  const units = level.units.filter((u) => isPlayableUnit(level, u));
  const alloc = allocate(units.map((u) => u.lessons.length), LEVEL_TEST_SIZE);
  const picks: Picked[] = [];
  units.forEach((u, i) => picks.push(...sampleUnit(u, alloc[i]!, rnd, exclude).map((p) => ({ ...p, order: p.order }))));
  return { scopeId: level.id, kind: 'level', passMark: LEVEL_PASS_MARK, items: picks.map((p) => p.ex), sourceLessonIds: picks.map((p) => p.lessonId), unitIds: units.map((u) => u.id) };
}

/** The plan as a pseudo-lesson for `startSession(..., { mode: 'quiz' })`. */
export function testOutQuiz(plan: TestOutPlan): { id: string; exercises: Exercise[] } {
  return { id: `testout:${plan.scopeId}`, exercises: plan.items };
}

/** Score a finished quiz session against the plan. */
export function scoreTestOut(plan: TestOutPlan, summary: Pick<SessionSummary, 'accuracy' | 'total'>): { score: number; passed: boolean } {
  const score = summary.total === 0 ? 0 : summary.accuracy;
  return { score, passed: summary.total > 0 && score >= plan.passMark };
}

/** Can the learner start (or retry) this test now? A failed attempt locks the scope for 10 minutes. */
export function testOutAvailability(record: TestOutRecord | undefined, now: number, opts: { testerMode?: boolean } = {}): { allowed: boolean; retryAt?: number; remainingMs: number } {
  if (opts.testerMode || !record || record.passed) return { allowed: true, remainingMs: 0 };
  const retryAt = record.at + TESTOUT_COOLDOWN_MS;
  return now >= retryAt ? { allowed: true, remainingMs: 0 } : { allowed: false, retryAt, remainingMs: retryAt - now };
}

/** Level that owns a unit (convenience for the UI). */
export function levelIdOfUnit(course: Course, unitId: string): string | undefined {
  return levelOfUnit(course, unitId)?.id;
}
