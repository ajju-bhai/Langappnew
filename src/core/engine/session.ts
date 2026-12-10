import type { Exercise, Lesson } from '../content/types';
import { gradeAnswer, isKnownExercise, isScored, type Answer, type GradeResult } from './grade';

export interface AnsweredEntry {
  exerciseId: string;
  correct: boolean;
  scored: boolean;
  near?: boolean;
}

export interface SessionSummary {
  total: number; // scored exercises
  correct: number;
  accuracy: number; // 0..1
  xp: number;
  stars: 0 | 1 | 2 | 3;
  skipped: number; // unknown exercise types that were skipped
  mistakes: string[]; // exercise ids answered wrongly
}

export type SessionState =
  | { status: 'idle' }
  | {
      status: 'active';
      lessonId: string;
      exercises: Exercise[]; // known types only
      skipped: number;
      index: number;
      /** 'question' = waiting for an answer; 'feedback' = answered, waiting for next. */
      phase: 'question' | 'feedback';
      lastResult?: GradeResult;
      answered: AnsweredEntry[];
    }
  | { status: 'finished'; lessonId: string; answered: AnsweredEntry[]; summary: SessionSummary };

export type SessionAction =
  | { type: 'start'; lesson: Lesson }
  | { type: 'answer'; answer: Answer }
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
  const accuracy = total === 0 ? 1 : correct / total;
  const stars = starsFor(accuracy, total);
  const xp = correct * XP_PER_CORRECT + (total > 0 && correct === total ? XP_PERFECT_BONUS : 0);
  return { total, correct, accuracy, xp, stars, skipped, mistakes: scored.filter((a) => !a.correct).map((a) => a.exerciseId) };
}

export function sessionReducer(state: SessionState, action: SessionAction): SessionState {
  switch (action.type) {
    case 'start': {
      const known = action.lesson.exercises.filter(isKnownExercise);
      const skipped = action.lesson.exercises.length - known.length;
      if (known.length === 0) {
        return { status: 'finished', lessonId: action.lesson.id, answered: [], summary: summarize([], skipped) };
      }
      return { status: 'active', lessonId: action.lesson.id, exercises: known, skipped, index: 0, phase: 'question', answered: [] };
    }
    case 'answer': {
      if (state.status !== 'active' || state.phase !== 'question') return state;
      const ex = state.exercises[state.index]!;
      const result = gradeAnswer(ex, action.answer);
      const entry: AnsweredEntry = { exerciseId: ex.id, correct: result.correct, scored: isScored(ex), ...(result.near ? { near: true } : {}) };
      return { ...state, phase: 'feedback', lastResult: result, answered: [...state.answered, entry] };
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

function finishState(state: Extract<SessionState, { status: 'active' }>): SessionState {
  return { status: 'finished', lessonId: state.lessonId, answered: state.answered, summary: summarize(state.answered, state.skipped) };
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
