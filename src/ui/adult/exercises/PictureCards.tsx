import React, { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { answer, type ListenTapExercise, type PictureMatchExercise } from '../../../core';
import { Illustration } from '../../illustrations';
import { speak } from '../../speech';
import { useTheme } from '../../theme';
import { SpeakButton } from '../kit';
import { Prompt } from './common';
import type { ExerciseProps } from './types';

interface GridProps {
  options: { imageId: string; label: string }[];
  answerIndex: number;
  locked: boolean;
  selected: number | null;
  hideLabels: boolean;
  onSelect: (i: number) => void;
}

function Grid({ options, answerIndex, locked, selected, hideLabels, onSelect }: GridProps) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: t.spacing.sm, justifyContent: 'center' }}>
      {options.map((o, i) => {
        const sel = selected === i;
        const right = locked && i === answerIndex;
        const wrong = locked && sel && i !== answerIndex;
        const border = right ? t.colors.success : wrong ? t.colors.danger : sel ? t.colors.primary : t.colors.border;
        return (
          <Pressable
            key={`${o.imageId}-${i}`}
            accessibilityRole="button"
            accessibilityLabel={hideLabels && !locked ? `Picture option ${i + 1}` : o.label}
            accessibilityState={{ selected: sel, disabled: locked }}
            disabled={locked}
            onPress={() => onSelect(i)}
            style={({ pressed }) => ({
              width: '47%',
              minHeight: 124,
              alignItems: 'center',
              justifyContent: 'center',
              paddingVertical: 10,
              borderRadius: t.radius.md,
              borderWidth: 2,
              borderColor: border,
              backgroundColor: right ? '#dcfce7' : wrong ? '#fee2e2' : sel ? t.colors.bgAlt : t.colors.surface,
              opacity: pressed ? 0.88 : 1,
            })}
          >
            <Illustration id={o.imageId} size={72} />
            {!hideLabels || locked ? <Text style={{ marginTop: 6, fontFamily: t.fonts.bodyMedium, fontSize: t.text.caption + 1, color: t.colors.ink }}>{o.label}</Text> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

export function PictureMatch({ exercise, locale, locked, onAnswer }: ExerciseProps<PictureMatchExercise>) {
  const t = useTheme();
  const [sel, setSel] = useState<number | null>(null);
  useEffect(() => {
    speak(exercise.audioText, { language: locale });
  }, [exercise.audioText, locale]);
  return (
    <View>
      <Prompt caption="Match the picture">{exercise.promptWord}</Prompt>
      <View style={{ alignItems: 'flex-start', marginBottom: t.spacing.md }}>
        <SpeakButton text={exercise.audioText} language={locale} size={48} label={`Play audio: ${exercise.promptWord}`} />
      </View>
      <Grid options={exercise.options} answerIndex={exercise.answerIndex} locked={locked} selected={sel} hideLabels={false} onSelect={(i) => { setSel(i); onAnswer(answer.index(i)); }} />
    </View>
  );
}

export function ListenTap({ exercise, locale, locked, onAnswer }: ExerciseProps<ListenTapExercise>) {
  const t = useTheme();
  const [sel, setSel] = useState<number | null>(null);
  useEffect(() => {
    speak(exercise.audioText, { language: locale });
  }, [exercise.audioText, locale]);
  return (
    <View>
      <Prompt caption="Listen">Tap what you hear</Prompt>
      <View style={{ alignItems: 'center', marginBottom: t.spacing.lg }}>
        <SpeakButton text={exercise.audioText} language={locale} size={72} label="Play the audio again" />
      </View>
      <Grid options={exercise.options} answerIndex={exercise.answerIndex} locked={locked} selected={sel} hideLabels onSelect={(i) => { setSel(i); onAnswer(answer.index(i)); }} />
    </View>
  );
}
