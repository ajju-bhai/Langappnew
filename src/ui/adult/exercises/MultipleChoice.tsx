import React, { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { answer, type MultipleChoiceExercise, type SoundDiscriminationExercise } from '../../../core';
import { speak } from '../../speech';
import { useTheme } from '../../theme';
import { SpeakButton } from '../kit';
import { Prompt } from './common';
import type { ExerciseProps } from './types';

interface ChoiceListProps {
  options: string[];
  correctIndex: number;
  locked: boolean;
  selected: number | null;
  onSelect: (i: number) => void;
}

export function ChoiceList({ options, correctIndex, locked, selected, onSelect }: ChoiceListProps) {
  const t = useTheme();
  return (
    <View style={{ gap: t.spacing.sm }}>
      {options.map((opt, i) => {
        const isSel = selected === i;
        const showRight = locked && i === correctIndex;
        const showWrong = locked && isSel && i !== correctIndex;
        const border = showRight ? t.colors.success : showWrong ? t.colors.danger : isSel ? t.colors.primary : t.colors.border;
        const bg = showRight ? '#dcfce7' : showWrong ? '#fee2e2' : isSel ? t.colors.bgAlt : t.colors.surface;
        return (
          <Pressable
            key={`${i}-${opt}`}
            accessibilityRole="radio"
            accessibilityLabel={opt}
            accessibilityState={{ selected: isSel, disabled: locked }}
            disabled={locked}
            onPress={() => onSelect(i)}
            style={({ pressed }) => ({
              minHeight: 56,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 12,
              paddingHorizontal: 14,
              paddingVertical: 10,
              borderRadius: t.radius.md,
              borderWidth: 2,
              borderColor: border,
              backgroundColor: bg,
              opacity: pressed ? 0.9 : 1,
            })}
          >
            <View style={{ width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: border, alignItems: 'center', justifyContent: 'center', backgroundColor: isSel ? border : 'transparent' }}>
              <Text style={{ fontFamily: t.fonts.bodyBold, fontSize: 13, color: isSel ? t.colors.onPrimary : t.colors.inkMuted }}>{String.fromCharCode(65 + i)}</Text>
            </View>
            <Text style={{ flex: 1, fontFamily: t.fonts.bodyMedium, fontSize: t.text.body, color: t.colors.ink }}>{opt}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function MultipleChoice({ exercise, locked, onAnswer }: ExerciseProps<MultipleChoiceExercise>) {
  const [sel, setSel] = useState<number | null>(null);
  return (
    <View>
      <Prompt caption="Choose the best answer">{exercise.prompt}</Prompt>
      <ChoiceList
        options={exercise.options}
        correctIndex={exercise.answerIndex}
        locked={locked}
        selected={sel}
        onSelect={(i) => {
          setSel(i);
          onAnswer(answer.index(i));
        }}
      />
    </View>
  );
}

/** Listen and pick the written option that was spoken. */
export function SoundPick({ exercise, locale, locked, onAnswer }: ExerciseProps<SoundDiscriminationExercise>) {
  const t = useTheme();
  const [sel, setSel] = useState<number | null>(null);
  useEffect(() => {
    speak(exercise.audioText, { language: locale });
  }, [exercise.audioText, locale]);
  return (
    <View>
      <Prompt caption="Listen">Which one did you hear?</Prompt>
      <View style={{ alignItems: 'center', marginBottom: t.spacing.lg }}>
        <SpeakButton text={exercise.audioText} language={locale} size={72} label="Play the audio again" />
      </View>
      <ChoiceList
        options={exercise.options}
        correctIndex={exercise.answerIndex}
        locked={locked}
        selected={sel}
        onSelect={(i) => {
          setSel(i);
          onAnswer(answer.index(i));
        }}
      />
    </View>
  );
}
