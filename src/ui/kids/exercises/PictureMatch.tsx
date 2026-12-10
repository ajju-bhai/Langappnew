import React, { useEffect } from 'react';
import { ScrollView, Text, View } from 'react-native';
import type { PictureMatchExercise } from '@/core';
import { useTheme } from '@/ui/theme';
import { SpeakerButton } from '../SpeakerButton';
import { useKidsSpeech } from '../useKidsSpeech';
import { PictureGrid } from './PictureGrid';
import type { ExerciseViewProps } from './types';

/** Shows the word big, speaks it, child taps the matching picture. */
export function PictureMatch({ exercise, onSubmit }: ExerciseViewProps<PictureMatchExercise>) {
  const t = useTheme();
  const { sayWord } = useKidsSpeech();
  useEffect(() => {
    const id = setTimeout(() => sayWord(exercise.audioText), 350);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exercise.id]);
  return (
    <ScrollView contentContainerStyle={{ paddingVertical: t.spacing.md, paddingBottom: 220, gap: t.spacing.lg }} showsVerticalScrollIndicator={false}>
      <View style={{ alignItems: 'center', gap: t.spacing.sm }}>
        <Text accessibilityRole="header" style={{ fontFamily: t.fonts.headingBold, fontSize: 56, color: t.colors.secondary }}>
          {exercise.promptWord}
        </Text>
        <SpeakerButton size={72} accessibilityLabel={`Hear the word ${exercise.promptWord}`} onPress={() => sayWord(exercise.audioText)} />
      </View>
      <PictureGrid options={exercise.options} answerIndex={exercise.answerIndex} onSubmit={onSubmit} />
    </ScrollView>
  );
}
