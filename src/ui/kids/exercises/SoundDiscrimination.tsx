import React from 'react';
import type { SoundDiscriminationExercise } from '@/core';
import { WordChoice } from './WordChoice';
import type { ExerciseViewProps } from './types';

/** Hear a word, pick the matching written word. */
export function SoundDiscrimination({ exercise, onSubmit }: ExerciseViewProps<SoundDiscriminationExercise>) {
  return (
    <WordChoice
      exerciseId={exercise.id}
      speakText={exercise.audioText}
      options={exercise.options}
      answerIndex={exercise.answerIndex}
      onSubmit={onSubmit}
    />
  );
}
