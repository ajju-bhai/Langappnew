import React, { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { answer, type ClozeExercise } from '../../../core';
import { useTheme } from '../../theme';
import { splitCloze } from '../logic/cloze';
import type { ExerciseProps } from './types';

export function Cloze({ exercise, locked, onAnswer }: ExerciseProps<ClozeExercise>) {
  const t = useTheme();
  const { before, after } = splitCloze(exercise.sentenceWithBlank);
  const [value, setValue] = useState('');
  const hasOptions = !!exercise.options && exercise.options.length > 0;
  const set = (v: string) => {
    setValue(v);
    onAnswer(v.trim() ? answer.text(v) : null);
  };
  const text = { fontFamily: t.fonts.heading, fontSize: t.text.title, color: t.colors.ink, lineHeight: t.text.title * 1.6 } as const;
  return (
    <View>
      <Text style={{ fontFamily: t.fonts.bodyMedium, fontSize: t.text.caption, color: t.colors.primary, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.6 }}>Fill in the blank</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', marginBottom: t.spacing.lg }}>
        <Text style={text}>{before}</Text>
        {hasOptions ? (
          <View style={{ minWidth: 88, minHeight: 40, paddingHorizontal: 10, borderBottomWidth: 3, borderColor: value ? t.colors.primary : t.colors.inkMuted, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ ...text, color: t.colors.primary }}>{value || ' '}</Text>
          </View>
        ) : (
          <TextInput
            accessibilityLabel="Type the missing word"
            value={value}
            onChangeText={set}
            editable={!locked}
            autoCapitalize="none"
            autoCorrect={false}
            style={{ minWidth: 110, minHeight: 44, paddingHorizontal: 8, borderBottomWidth: 3, borderColor: t.colors.primary, fontFamily: t.fonts.heading, fontSize: t.text.title, color: t.colors.primary, textAlign: 'center' }}
          />
        )}
        <Text style={text}>{after}</Text>
      </View>
      {hasOptions ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
          {exercise.options!.map((o) => {
            const sel = value === o;
            return (
              <Pressable
                key={o}
                accessibilityRole="button"
                accessibilityLabel={o}
                accessibilityState={{ selected: sel, disabled: locked }}
                disabled={locked}
                onPress={() => set(o)}
                style={{ minHeight: 48, minWidth: 80, paddingHorizontal: 18, alignItems: 'center', justifyContent: 'center', borderRadius: t.radius.md, borderWidth: 2, borderColor: sel ? t.colors.primary : t.colors.border, backgroundColor: sel ? t.colors.bgAlt : t.colors.surface }}
              >
                <Text style={{ fontFamily: t.fonts.bodyMedium, fontSize: t.text.body, color: t.colors.ink }}>{o}</Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}
