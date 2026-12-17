/**
 * TYPE-ONLY contracts shared by the exercise renderers and players.
 * Keep this file free of runtime code and of react-native imports.
 */
import type { Answer, Exercise, ExerciseType, GradeResult, SessionSummary } from '@/core';

export type Variant = 'kids' | 'pro';

/** Props every exercise renderer receives. `E` narrows the exercise type. */
export interface ExerciseViewProps<E extends Exercise = Exercise> {
  exercise: E;
  /** 'kids': big pictures, audio first, 64dp targets. 'pro': clean professional layout. */
  variant: Variant;
  /** BCP-47 locale used for TTS and speech recognition, e.g. 'en-US'. */
  locale: string;
  /** True after the answer was checked; renderers must stop accepting input. */
  locked: boolean;
  /** Report the current answer; null means "no answer yet" (disables Check). */
  onAnswer: (answer: Answer | null) => void;
  /** Grading result once checked (lesson mode); null before and in quiz mode. */
  result: GradeResult | null;
}

/** Renderer for one exercise type. */
export type ExerciseViewFor<T extends ExerciseType> = ExerciseViewProps<Extract<Exercise, { type: T }>>;

export type PlayerMode = 'lesson' | 'quiz';

export interface FinishInfo {
  lessonId: string;
  /** Whole minutes spent in the player (1 to 60). */
  minutes: number;
}

/** Props of the shared lesson / quiz player. */
export interface LessonPlayerProps {
  /** Lesson to play (mode 'lesson'), or a pseudo-lesson such as `testOutQuiz(plan)`. */
  lesson?: { id: string; exercises: readonly Exercise[] };
  /** Pre-built items for placement and test-out (mode 'quiz'). */
  quizItems?: readonly Exercise[];
  /** Id used for the session when `quizItems` is given. Default 'quiz'. */
  quizId?: string;
  mode: PlayerMode;
  /** Called once when the last exercise was answered. */
  onFinish: (summary: SessionSummary, info: FinishInfo) => void;
  /** Called after the learner confirmed leaving. Default: router.back(). */
  onClose?: () => void;
  /** Shows an "I don't know" button (counts as wrong). Used by placement. */
  allowDontKnow?: boolean;
  /** Extra exercise types to leave out. */
  exclude?: readonly ExerciseType[];
  /** Optional heading under the progress bar (e.g. "Fix mistakes"), for practice rounds that are not a lesson. */
  title?: string;
  /** Short status beside the heading (e.g. "6 to fix"). */
  subtitle?: string;
}
