import React, { useEffect } from 'react';
import { ScrollView, View } from 'react-native';
import type { ListenTapExercise } from '@/core';
import { useTheme } from '@/ui/theme';
import { SpeakerButton } from '../SpeakerButton';
import { useKidsSpeech } from '../useKidsSpeech';
import { PictureGrid } from './PictureGrid';
import type { ExerciseViewProps } from './types';

/** Audio only: a huge speaker button plays the word, child taps the picture. No text is shown. */
export function ListenTap({ exercise, onSubmit }: ExerciseViewProps<ListenTapExercise>) {
  const t = useTheme();
  const { sayWord } = useKidsSpeech();
  useEffect(() => {
    const id = setTimeout(() => sayWord(exercise.audioText), 350);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exercise.id]);
  return (
    <ScrollView contentContainerStyle={{ paddingVertical: t.spacing.md, paddingBottom: 220, gap: t.spacing.lg }} showsVerticalScrollIndicator={false}>
      <View style={{ alignItems: 'center' }}>
        <SpeakerButton size={128} accessibilityLabel="Listen again" onPress={() => sayWord(exercise.audioText)} />
      </View>
      <PictureGrid options={exercise.options} answerIndex={exercise.answerIndex} onSubmit={onSubmit} />
    </ScrollView>
  );
}
