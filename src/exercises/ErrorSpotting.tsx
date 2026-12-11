import React, { useState } from 'react';
import { View } from 'react-native';
import { answer } from '@/core';
import type { ErrorSpottingExercise } from '@/core';
import { Card, PressableScale, Text } from '@/components';
import { Icon } from '@/icons/Icon';
import { useTheme } from '@/design/theme';
import { useHaptics } from './feedback';
import { copy } from './copy';
import { Caption } from './parts';
import type { ExerciseViewProps } from './types';

export function ErrorSpottingView({ exercise, variant, locked, onAnswer }: ExerciseViewProps<ErrorSpottingExercise>) {
  const theme = useTheme();
  const h = useHaptics();
  const [selected, setSelected] = useState<number | null>(null);
  const kids = variant === 'kids';
  return (
    <View style={{ gap: 20 }}>
      <View style={{ gap: 4 }}>
        <Caption>{copy.prompts.findMistake}</Caption>
        <Text variant="bodySm" color="textMuted">
          {copy.error.tapHint}
        </Text>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {exercise.tokens.map((tok, i) => {
          const isError = i === exercise.errorIndex;
          const picked = i === selected;
          let bg: string = theme.colors.surface;
          let fg: string = theme.colors.text;
          let border: string = theme.colors.borderStrong;
          let icon: 'close-circle' | 'check-circle' | undefined;
          if (locked) {
            if (isError) {
              bg = theme.colors.dangerContainer;
              fg = theme.colors.onDangerContainer;
              border = theme.colors.danger;
              icon = 'close-circle';
            } else if (picked) {
              bg = theme.colors.warningContainer;
              fg = theme.colors.onWarningContainer;
              border = theme.colors.warning;
            }
          } else if (picked) {
            bg = theme.colors.primaryContainer;
            fg = theme.colors.onPrimaryContainer;
            border = theme.colors.primary;
          }
          return (
            <PressableScale
              key={`${tok}-${i}`}
              accessibilityRole="button"
              accessibilityLabel={locked && isError ? `${tok}, this is the mistake` : tok}
              accessibilityState={{ selected: picked, disabled: locked }}
              disabled={locked}
              onPress={() => {
                h.tap();
                setSelected(i);
                onAnswer(answer.index(i));
              }}
              style={{
                minHeight: kids ? 64 : 48,
                minWidth: 48,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 4,
                paddingHorizontal: 14,
                borderRadius: theme.radius.md,
                borderWidth: picked || (locked && isError) ? 2.5 : 1.5,
                borderColor: border,
                backgroundColor: bg,
              }}
            >
              <Text variant={kids ? 'h3' : 'title'} color={fg} style={locked && isError ? { textDecorationLine: 'line-through' } : undefined}>
                {tok}
              </Text>
              {icon ? <Icon name={icon} size={20} color={fg} /> : null}
            </PressableScale>
          );
        })}
      </View>
      {locked ? (
        <Card variant="filled" tone="success" style={{ gap: 4 }}>
          <Text variant="overline" color="onSuccessContainer">
            {copy.error.correction}
          </Text>
          <Text variant="h3" color="onSuccessContainer">
            {exercise.correction}
          </Text>
          <Text variant="bodySm" color="onSuccessContainer">
            {exercise.explanation}
          </Text>
        </Card>
      ) : null}
    </View>
  );
}
