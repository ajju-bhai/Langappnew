import React from 'react';
import type { SpeakSentenceExercise, SpeakWordExercise } from '@/core';
import { SpeakPanel } from '@/speech/SpeakPanel';
import type { ExerciseViewProps } from './types';

export function SpeakWordView({ exercise, variant, locale, locked, onAnswer, result }: ExerciseViewProps<SpeakWordExercise>) {
  return (
    <SpeakPanel
      target={exercise.target}
      display={exercise.display}
      ipa={exercise.ipa}
      imageId={exercise.imageId}
      acceptAlso={exercise.acceptAlso}
      minScore={exercise.minScore}
      itemKey={exercise.id}
      locale={locale}
      variant={variant}
      locked={locked}
      onAnswer={onAnswer}
      result={result}
    />
  );
}

export function SpeakSentenceView({ exercise, variant, locale, locked, onAnswer, result }: ExerciseViewProps<SpeakSentenceExercise>) {
  return (
    <SpeakPanel
      target={exercise.target}
      display={exercise.display}
      ipa={exercise.ipa}
      imageId={exercise.imageId}
      acceptAlso={exercise.acceptAlso}
      minScore={exercise.minScore}
      itemKey={exercise.id}
      locale={locale}
      variant={variant}
      audioFirst={exercise.audioFirst}
      locked={locked}
      onAnswer={onAnswer}
      result={result}
    />
  );
}
