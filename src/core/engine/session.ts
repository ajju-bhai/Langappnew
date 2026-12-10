import type { Exercise, ExerciseType } from '../content/types';
import { gradeAnswer, isKnownExercise, isScored, scoreOf, type Answer, type GradeContext, type GradeResult } from './grade';

export interface AnsweredEntry {
  exerciseId: string;
  /** Correct enough to count (comprehension/writing: score >= 0.6). */
  correct: boolean;
  scored: boolean;
  near?: boolean;
  /** 0..1 partial credit. */
  score: number;
  /** Speaking exercise passed with "I said it" (excluded from pronunciation stats). */
  selfAssessed?: boolean;
}

export interface SessionSummary {
  total: number; // scored exercises
  correct: number;
  /** Mean score over scored exercises, 0..1 (sum of partial credits / total). */
  accuracy: number;
  xp: number;
  stars: 0 | 1 | 2 | 3;
  skipped: number; // unknown or excluded exercises that were skipped
  mistakes: string[]; // exercise ids answered wrongly
  /** Per-exercise record (optional so hand-built summaries stay valid). */
  entries?: AnsweredEntry[];
}

export type SessionMode = 'lesson' | 'quiz';

export type SessionState =
  | { status: 'idle' }
  | {
      status: 'active';
      lessonId: string;
      mode: SessionMode;
      ctx: GradeContext;
      exercises: Exercise[]; // known, non-excluded types only
      skipped: number;
      index: number;
      /** 'question' = waiting for an answer; 'pending' = async grading (writing); 'feedback' = answered, waiting for next. Quiz mode never shows 'feedback'. */
      phase: 'question' | 'pending' | 'feedback';
      lastResult?: GradeResult;
      answered: AnsweredEntry[];
    }
  | { status: 'finished'; lessonId: string; mode: SessionMode; answered: AnsweredEntry[]; summary: SessionSummary };

export interface StartOptions {
  mode?: SessionMode;
  /** Exercise types to leave out (e.g. ['speak_word','speak_sentence'] when the mic is off). */
  exclude?: readonly ExerciseType[];
  ctx?: GradeContext;
}

export type SessionAction =
  | ({ type: 'start'; lesson: { id: string; exercises: readonly Exercise[] } } & StartOptions)
  | { type: 'answer'; answer: Answer }
  /** Deliver the result of async grading (writing) while phase is 'pending'. */
  | { type: 'answerGraded'; result: GradeResult }
  | { type: 'next' }
  | { type: 'finish' };

export const XP_PER_CORRECT = 10;
export const XP_PERFECT_BONUS = 10;

export const initialSession: SessionState = { status: 'idle' };

export function starsFor(accuracy: number, total: number): 0 | 1 | 2 | 3 {
  if (total === 0) return 3; // teaching-only lessons
  if (accuracy >= 0.9) return 3;
  if (accuracy >= 0.7) return 2;
  if (accuracy >= 0.5) return 1;
  return 0;
}

export function summarize(answered: AnsweredEntry[], skipped: number): SessionSummary {
  const scored = answered.filter((a) => a.scored);
  const correct = scored.filter((a) => a.correct).length;
  const total = scored.length;
  const accuracy = total === 0 ? 1 : scored.reduce((s, a) => s + a.score, 0) / total;
  const stars = starsFor(accuracy, total);
  const xp = Math.round(scored.reduce((s, a) => s + a.score * XP_PER_CORRECT, 0)) + (total > 0 && correct === total ? XP_PERFECT_BONUS : 0);
  return { total, correct, accuracy, xp, stars, skipped, mistakes: scored.filter((a) => !a.correct).map((a) => a.exerciseId), entries: answered };
}

/** Build the state for a new session (same as dispatching `start` on the idle state). */
export function startSession(lesson: { id: string; exercises: readonly Exercise[] }, opts: StartOptions = {}): SessionState {
  return sessionReducer(initialSession, { type: 'start', lesson, ...opts });
}

type Active = Extract<SessionState, { status: 'active' }>;

function entryFor(ex: Exercise, result: GradeResult): AnsweredEntry {
  return {
    exerciseId: ex.id,
    correct: result.correct,
    scored: isScored(ex),
    score: isScored(ex) ? scoreOf(result) : 1,
    ...(result.near ? { near: true } : {}),
    ...(result.detail?.selfAssessed ? { selfAssessed: true } : {}),
  };
}

function record(state: Active, result: GradeResult): SessionState {
  const ex = state.exercises[state.index]!;
  const answered = [...state.answered, entryFor(ex, result)];
  if (state.mode === 'quiz') {
    const nextIndex = state.index + 1;
    const base: Active = { ...state, answered, phase: 'question', lastResult: undefined };
    return nextIndex >= state.exercises.length ? finishState(base) : { ...base, index: nextIndex };
  }
  return { ...state, phase: 'feedback', lastResult: result, answered };
}

export function sessionReducer(state: SessionState, action: SessionAction): SessionState {
  switch (action.type) {
    case 'start': {
      const mode = action.mode ?? 'lesson';
      const excluded = new Set<string>(action.exclude ?? []);
      const known = action.lesson.exercises.filter((e) => isKnownExercise(e) && !excluded.has(e.type));
      const skipped = action.lesson.exercises.length - known.length;
      if (known.length === 0) {
        return { status: 'finished', lessonId: action.lesson.id, mode, answered: [], summary: summarize([], skipped) };
      }
      return { status: 'active', lessonId: action.lesson.id, mode, ctx: action.ctx ?? {}, exercises: known, skipped, index: 0, phase: 'question', answered: [] };
    }
    case 'answer': {
      if (state.status !== 'active' || state.phase !== 'question') return state;
      const ex = state.exercises[state.index]!;
      const result = gradeAnswer(ex, action.answer, state.ctx);
      if (result.pending) return { ...state, phase: 'pending', lastResult: result };
      return record(state, result);
    }
    case 'answerGraded': {
      if (state.status !== 'active' || state.phase !== 'pending') return state;
      return record(state, { ...action.result, pending: undefined });
    }
    case 'next': {
      if (state.status !== 'active' || state.phase !== 'feedback') return state;
      const nextIndex = state.index + 1;
      if (nextIndex >= state.exercises.length) return finishState(state);
      return { ...state, index: nextIndex, phase: 'question', lastResult: undefined };
    }
    case 'finish':
      return state.status === 'active' ? finishState(state) : state;
  }
}

function finishState(state: Active): SessionState {
  return { status: 'finished', lessonId: state.lessonId, mode: state.mode, answered: state.answered, summary: summarize(state.answered, state.skipped) };
}

export function currentExercise(state: SessionState): Exercise | undefined {
  return state.status === 'active' ? state.exercises[state.index] : undefined;
}

/** 0..1 progress through the lesson for a ProgressBar. */
export function sessionProgress(state: SessionState): number {
  if (state.status === 'finished') return 1;
  if (state.status !== 'active') return 0;
  return state.answered.length / state.exercises.length;
}
