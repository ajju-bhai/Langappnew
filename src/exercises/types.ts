/**
 * TYPE-ONLY contracts shared by the exercise renderers and players. WP2 refines the generics.
 * Keep this file free of runtime code and of react-native imports.
 */

export type Variant = 'kids' | 'pro';

/** Props every exercise renderer receives. E = exercise, A = learner answer, R = grading result. */
export interface ExerciseViewProps<E = unknown, A = unknown, R = unknown> {
  exercise: E;
  variant: Variant;
  /** BCP-47 locale used for TTS and speech recognition, e.g. 'en-US'. */
  locale: string;
  /** True after the answer was checked; renderers must stop accepting input. */
  locked: boolean;
  /** Report the current answer; null means "no answer yet" (disables Check). */
  onAnswer: (answer: A | null) => void;
  /** Grading result once checked; null before. */
  result: R | null;
}

export type PlayerMode = 'lesson' | 'quiz';

/** Props of the shared lesson / quiz player. WP2 narrows L, Q and S. */
export interface LessonPlayerProps<L = unknown, Q = unknown, S = unknown> {
  /** Lesson to play (mode 'lesson'). */
  lesson?: L;
  /** Pre-built items for placement and test-out (mode 'quiz'). */
  quizItems?: Q[];
  mode: PlayerMode;
  onFinish: (summary: S) => void;
}
