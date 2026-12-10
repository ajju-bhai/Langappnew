import type { Answer } from '@/core';

export interface SubmitMeta {
  /** The child needed more than one try before answering correctly (the engine is sent the first wrong pick). */
  retried: boolean;
}

/** Props shared by every kids exercise view. The lesson screen mounts each with `key={exercise.id}`. */
export interface ExerciseViewProps<E> {
  exercise: E;
  /** Send the final answer to the session engine (call at most once). */
  onSubmit: (answer: Answer, meta?: SubmitMeta) => void;
}
