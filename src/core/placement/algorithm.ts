import type { AgeTrack, PlacementBank, PlacementItem, Skill } from '../content/types';

/**
 * Staged adaptive placement (pure, seeded, serialisable apart from the bank reference).
 *
 *  - Each block draws 5 items (mixed skills) from one stage (= one level).
 *  - >= 4/5 pass the stage and move up; <= 2/5 fail it and move down; 3/5 draws 3 more items and passes with >= 2/3.
 *  - Stops when a pass/fail boundary is found, a stage would be visited a third time, or the item cap is hit (30; kids 16).
 *  - Kids use a one-way ladder: start at stage 1, move up on every pass, stop at the first failed stage.
 *  - Placed level = the first level above the highest passed stage (capped at the top stage).
 *  - "I don't know" is submitted as `{ correct: false }`.
 */
export const BLOCK_SIZE = 5;
export const EXTRA_SIZE = 3;
export const MAX_ITEMS = 30;
export const MAX_ITEMS_KIDS = 16;
export const MAX_VISITS_PER_STAGE = 2;

export interface PlacementOptions {
  /** Level code to start at (default: adult 'A2' when present, otherwise the first stage). */
  startLevelCode?: string;
  maxItems?: number;
}

interface Block {
  stage: number;
  /** Item ids still to ask. */
  queue: string[];
  /** Answers given in this block, in order. */
  results: boolean[];
  /** True once the 3 extra items were added. */
  extra: boolean;
  /** Number of results that belong to the first 5. */
  firstCount: number;
}

export interface PlacementState {
  bank: PlacementBank;
  track: AgeTrack;
  levelCodes: string[];
  /** Per stage: items still available. */
  rng: number;
  usedIds: string[];
  visits: number[];
  /** null = not decided yet. */
  passed: Array<boolean | null>;
  asked: number[];
  correct: number[];
  block: Block | null;
  total: number;
  correctTotal: number;
  maxItems: number;
  usedExtra: boolean;
  capped: boolean;
  done: boolean;
}

export interface PlacementResult {
  levelCode: string;
  perStage: Record<string, { asked: number; correct: number; passed: boolean | null }>;
  confidence: 'high' | 'medium';
  /** 0..1 share of all answers that were correct. */
  score: number;
}

/** One mulberry32 step. Returns [value in 0..1, next state]. */
function step(state: number): [number, number] {
  const a = (state + 0x6d2b79f5) >>> 0;
  let t = a;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return [((t ^ (t >>> 14)) >>> 0) / 4294967296, a];
}

function shuffled<T>(arr: readonly T[], rng: number): [T[], number] {
  const out = [...arr];
  let r = rng;
  for (let i = out.length - 1; i > 0; i--) {
    const [v, n] = step(r);
    r = n;
    const j = Math.floor(v * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return [out, r];
}

/** Draw up to `count` unused items from a stage, rotating through skills so the block is mixed. */
function draw(state: PlacementState, stage: number, count: number): { ids: string[]; rng: number } {
  const used = new Set(state.usedIds);
  const pool = state.bank.stages.filter((s) => s.items.length > 0)[stage]!.items.filter((i) => !used.has(i.id));
  let rng = state.rng;
  const bySkill = new Map<Skill, PlacementItem[]>();
  for (const it of pool) bySkill.set(it.skill, [...(bySkill.get(it.skill) ?? []), it]);
  let skills = [...bySkill.keys()];
  [skills, rng] = shuffled(skills, rng);
  const groups: PlacementItem[][] = [];
  for (const s of skills) {
    let g: PlacementItem[];
    [g, rng] = shuffled(bySkill.get(s)!, rng);
    groups.push(g);
  }
  const ids: string[] = [];
  let k = 0;
  while (ids.length < count && groups.some((g) => g.length > 0)) {
    const g = groups[k % groups.length]!;
    const it = g.shift();
    if (it) ids.push(it.id);
    k++;
  }
  return { ids, rng };
}

function startBlock(state: PlacementState, stage: number): PlacementState {
  const { ids, rng } = draw(state, stage, BLOCK_SIZE);
  const visits = [...state.visits];
  visits[stage] = (visits[stage] ?? 0) + 1;
  if (ids.length === 0) return { ...state, rng, visits, block: null, done: true };
  return {
    ...state,
    rng,
    visits,
    usedIds: [...state.usedIds, ...ids],
    block: { stage, queue: ids, results: [], extra: false, firstCount: ids.length },
  };
}

/** Create a placement run. Stages without items are ignored. */
export function createPlacement(bank: PlacementBank, seed: number, opts: PlacementOptions = {}): PlacementState {
  const stages = bank.stages.filter((s) => s.items.length > 0);
  const levelCodes = stages.map((s) => s.levelCode);
  const kidsLike = bank.track === 'kids';
  let start = 0;
  if (opts.startLevelCode) start = Math.max(0, levelCodes.indexOf(opts.startLevelCode));
  else if (bank.track === 'adult') start = Math.max(0, levelCodes.indexOf('A2'));
  const base: PlacementState = {
    bank,
    track: bank.track,
    levelCodes,
    rng: seed >>> 0,
    usedIds: [],
    visits: levelCodes.map(() => 0),
    passed: levelCodes.map(() => null),
    asked: levelCodes.map(() => 0),
    correct: levelCodes.map(() => 0),
    block: null,
    total: 0,
    correctTotal: 0,
    maxItems: opts.maxItems ?? (kidsLike ? MAX_ITEMS_KIDS : MAX_ITEMS),
    usedExtra: false,
    capped: false,
    done: levelCodes.length === 0,
  };
  return base.done ? base : startBlock(base, start);
}

/** The item to show next, or undefined when the placement is finished. */
export function nextItem(state: PlacementState): PlacementItem | undefined {
  if (state.done || !state.block || state.block.queue.length === 0) return undefined;
  const id = state.block.queue[0]!;
  const stage = state.bank.stages.filter((s) => s.items.length > 0)[state.block.stage]!;
  return stage.items.find((i) => i.id === id);
}

export function isDone(state: PlacementState): boolean {
  return state.done;
}

/** Items answered so far and the maximum that can still be asked (for a progress bar). */
export function placementProgress(state: PlacementState): { answered: number; max: number } {
  return { answered: state.total, max: state.maxItems };
}

function decide(state: PlacementState, pass: boolean): PlacementState {
  const b = state.block!;
  const stage = b.stage;
  const passed = [...state.passed];
  passed[stage] = pass;
  const last = state.levelCodes.length - 1;
  let next: PlacementState = { ...state, block: null, passed, usedExtra: state.usedExtra || b.extra };
  if (state.track === 'kids') {
    if (!pass || stage >= last) return { ...next, done: true };
    return startBlock(next, stage + 1);
  }
  if (pass) {
    if (stage >= last) return { ...next, done: true };
    const up = stage + 1;
    if (passed[up] === false || next.visits[up]! >= MAX_VISITS_PER_STAGE) return { ...next, done: true };
    return startBlock(next, up);
  }
  if (stage === 0) return { ...next, done: true };
  const down = stage - 1;
  if (passed[down] === true || next.visits[down]! >= MAX_VISITS_PER_STAGE) return { ...next, done: true };
  next = { ...next };
  return startBlock(next, down);
}

/** Submit the grade of the current item (a GradeResult, or just `{correct}`; "I don't know" = `{correct:false}`). */
export function submit(state: PlacementState, grade: { correct: boolean; score?: number } | boolean): PlacementState {
  if (state.done || !state.block || state.block.queue.length === 0) return state;
  const ok = typeof grade === 'boolean' ? grade : grade.correct;
  const b = state.block;
  const stage = b.stage;
  const asked = [...state.asked];
  const correct = [...state.correct];
  asked[stage]! += 1;
  if (ok) correct[stage]! += 1;
  const block: Block = { ...b, queue: b.queue.slice(1), results: [...b.results, ok] };
  let s: PlacementState = { ...state, asked, correct, total: state.total + 1, correctTotal: state.correctTotal + (ok ? 1 : 0), block };

  const atCap = s.total >= s.maxItems;
  if (block.queue.length > 0 && !atCap) return s;

  // Block (or cap) reached: evaluate.
  const finish = (pass: boolean): PlacementState => {
    const out = decide(s, pass);
    return atCap ? { ...out, done: true, block: null, capped: true } : out;
  };
  if (!block.extra) {
    const n = block.results.length;
    const c = block.results.filter(Boolean).length;
    const ratio = n === 0 ? 0 : c / n;
    if (atCap) return finish(ratio >= 0.6);
    if (ratio >= 0.8) return finish(true);
    if (ratio <= 0.4) return finish(false);
    // Borderline (3 of 5): ask a few more.
    const { ids, rng } = draw(s, stage, EXTRA_SIZE);
    if (ids.length === 0) return finish(ratio >= 0.6);
    return { ...s, rng, usedIds: [...s.usedIds, ...ids], block: { ...block, queue: ids, extra: true, firstCount: n } };
  }
  const extraResults = block.results.slice(block.firstCount);
  const extraRatio = extraResults.length === 0 ? 0 : extraResults.filter(Boolean).length / extraResults.length;
  return finish(extraRatio >= 2 / 3 - 1e-9);
}

/** The placement result (call when `isDone`; also valid mid-way as a best guess). */
export function result(state: PlacementState): PlacementResult {
  const last = state.levelCodes.length - 1;
  let highest = -1;
  state.passed.forEach((p, i) => {
    if (p === true) highest = Math.max(highest, i);
  });
  const idx = Math.max(0, Math.min(highest + 1, last));
  const perStage: PlacementResult['perStage'] = {};
  state.levelCodes.forEach((code, i) => {
    perStage[code] = { asked: state.asked[i]!, correct: state.correct[i]!, passed: state.passed[i]! };
  });
  const closed = highest === last || state.passed[highest + 1] === false;
  return {
    levelCode: state.levelCodes[idx] ?? '',
    perStage,
    confidence: closed && !state.usedExtra && !state.capped ? 'high' : 'medium',
    score: state.total === 0 ? 0 : state.correctTotal / state.total,
  };
}
