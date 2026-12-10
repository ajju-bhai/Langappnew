import type { Answer, GradeResult } from '../../../core';

/** Shared props of every adult exercise component. Remount (key) per exercise. */
export interface ExerciseProps<E> {
  exercise: E;
  /** TTS locale of the target language. */
  locale: string;
  /** True once the answer was checked (feedback phase). */
  locked: boolean;
  /** Report the current answer, or null when nothing (valid) is entered yet. */
  onAnswer: (a: Answer | null) => void;
  /** Result of grading, available while locked. */
  result?: GradeResult;
}
