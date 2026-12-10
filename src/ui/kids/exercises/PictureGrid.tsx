import React from 'react';
import { useWindowDimensions, View } from 'react-native';
import type { ImageOption } from '@/core';
import { useTheme } from '@/ui/theme';
import { PictureCard } from '../PictureCard';
import { useChoiceRound } from './useChoiceRound';
import type { ExerciseViewProps } from './types';

interface Props extends Pick<ExerciseViewProps<unknown>, 'onSubmit'> {
  options: ImageOption[];
  answerIndex: number;
}

/** Responsive 2-column grid of big picture cards with retry logic. */
export function PictureGrid({ options, answerIndex, onSubmit }: Props) {
  const t = useTheme();
  const { width } = useWindowDimensions();
  const gap = t.spacing.md;
  const size = Math.min(190, Math.floor((width - t.spacing.md * 2 - gap) / 2));
  const { press, stateFor, shakes, solved } = useChoiceRound({ answerIndex, count: options.length, onSubmit });
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap, paddingHorizontal: t.spacing.md }}>
      {options.map((o, i) => (
        <PictureCard key={`${o.imageId}-${i}`} imageId={o.imageId} size={size} state={stateFor(i)} shakeKey={shakes[i]} disabled={solved} onPress={() => press(i)} />
      ))}
    </View>
  );
}
