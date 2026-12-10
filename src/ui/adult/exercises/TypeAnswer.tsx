import React, { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { answer, type TypeAnswerExercise } from '../../../core';
import { useTheme } from '../../theme';
import { Prompt } from './common';
import type { ExerciseProps } from './types';

export function TypeAnswer({ exercise, locked, onAnswer, result }: ExerciseProps<TypeAnswerExercise>) {
  const t = useTheme();
  const [value, setValue] = useState('');
  const near = locked && result?.correct && result.near;
  return (
    <View>
      <Prompt caption="Type your answer">{exercise.prompt}</Prompt>
      <TextInput
        accessibilityLabel="Your answer"
        value={value}
        editable={!locked}
        onChangeText={(v) => {
          setValue(v);
          onAnswer(v.trim() ? answer.text(v) : null);
        }}
        autoCapitalize="none"
        autoCorrect={false}
        spellCheck={false}
        placeholder="Type here"
        placeholderTextColor={t.colors.inkMuted}
        style={{
          minHeight: 56,
          paddingHorizontal: 14,
          borderRadius: t.radius.md,
          borderWidth: 2,
          borderColor: t.colors.primary,
          backgroundColor: t.colors.surface,
          fontFamily: t.fonts.bodyMedium,
          fontSize: t.text.body + 2,
          color: t.colors.ink,
        }}
      />
      {near ? (
        <View style={{ marginTop: t.spacing.md, padding: 12, borderRadius: t.radius.md, backgroundColor: '#fef3c7' }}>
          <Text style={{ fontFamily: t.fonts.bodyBold, fontSize: t.text.body, color: '#92400e' }}>Watch the spelling</Text>
          <Text style={{ fontFamily: t.fonts.body, fontSize: t.text.caption + 1, color: '#92400e', marginTop: 2 }}>{result?.feedback}</Text>
        </View>
      ) : null}
    </View>
  );
}
