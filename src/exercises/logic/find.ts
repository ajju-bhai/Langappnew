/** Lookups used by the writing and results screens. Pure TS (no React). */
import type { Course, Exercise, Lesson, Level, Unit } from '../../core/content/types';

export interface ExerciseLocation {
  exercise: Exercise;
  lesson: Lesson;
  unit: Unit;
  level: Level;
}

/** Find an exercise anywhere in a course by its id. */
export function findExercise(course: Course, exerciseId: string): ExerciseLocation | undefined {
  for (const level of course.levels) {
    for (const unit of level.units) {
      for (const lesson of unit.lessons) {
        const exercise = lesson.exercises.find((e) => e.id === exerciseId);
        if (exercise) return { exercise, lesson, unit, level };
      }
    }
  }
  return undefined;
}
