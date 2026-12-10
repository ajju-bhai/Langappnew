import React from 'react';
import type { Exercise } from '@/core';
import { LetterTrace } from './LetterTrace';
import { PictureMatch } from './PictureMatch';
import { ListenTap } from './ListenTap';
import { SoundDiscrimination } from './SoundDiscrimination';
import { WordChoice } from './WordChoice';
import { Fallback } from './Fallback';
import type { ExerciseViewProps } from './types';

export * from './types';
export { LetterTrace, PictureMatch, ListenTap, SoundDiscrimination, WordChoice, Fallback };

/** Exercise types the kids UI can render. Everything else is dropped before the session starts. */
const SUPPORTED: readonly Exercise['type'][] = ['letter_trace', 'picture_match', 'listen_tap', 'sound_discrimination', 'multiple_choice', 'grammar_note'];

export function isKidsExercise(ex: Exercise): boolean {
  return SUPPORTED.includes(ex.type);
}

/** Picks the right view for an exercise. Mount with `key={exercise.id}` so state resets between exercises. */
export function KidsExercise({ exercise, onSubmit }: ExerciseViewProps<Exercise>) {
  switch (exercise.type) {
    case 'letter_trace':
      return <LetterTrace exercise={exercise} onSubmit={onSubmit} />;
    case 'picture_match':
      return <PictureMatch exercise={exercise} onSubmit={onSubmit} />;
    case 'listen_tap':
      return <ListenTap exercise={exercise} onSubmit={onSubmit} />;
    case 'sound_discrimination':
      return <SoundDiscrimination exercise={exercise} onSubmit={onSubmit} />;
    case 'multiple_choice':
      return (
        <WordChoice
          exerciseId={exercise.id}
          speakText={exercise.prompt}
          headline={exercise.prompt}
          options={exercise.options}
          answerIndex={exercise.answerIndex}
          speakOptions
          onSubmit={onSubmit}
        />
      );
    default:
      return <Fallback exercise={exercise} onSubmit={onSubmit} />;
  }
}
