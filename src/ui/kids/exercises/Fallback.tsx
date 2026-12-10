import React from 'react';
import { Text, View } from 'react-native';
import { answer, type Exercise } from '@/core';
import { ChunkyButton } from '@/ui/components';
import { Illustration } from '@/ui/illustrations';
import { useTheme } from '@/ui/theme';
import type { ExerciseViewProps } from './types';

/**
 * Defensive fallback for exercise types the kids UI has no view for. The lesson screen filters these out before
 * starting the session (see `isKidsExercise`), so this should never show; if it does, it acks and moves on.
 */
export function Fallback({ onSubmit }: ExerciseViewProps<Exercise>) {
  const t = useTheme();
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: t.spacing.lg, padding: t.spacing.lg }}>
      <Illustration id="owl" size={160} />
      <Text style={{ fontFamily: t.fonts.headingBold, fontSize: t.text.title, color: t.colors.ink, textAlign: 'center' }}>Let's skip this one!</Text>
      <ChunkyButton label="Next" onPress={() => onSubmit(answer.ack())} />
    </View>
  );
}
