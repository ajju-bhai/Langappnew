import React, { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { answer, type TranslateTilesExercise } from '../../../core';
import { useTheme } from '../../theme';
import { bankTiles, hashString, makeTiles, placedLabels, placeTile, removeTile } from '../logic/tiles';
import { Prompt } from './common';
import type { ExerciseProps } from './types';

export function TranslateTiles({ exercise, locked, onAnswer }: ExerciseProps<TranslateTilesExercise>) {
  const t = useTheme();
  const tiles = useMemo(() => makeTiles(exercise.answer, exercise.distractors, hashString(exercise.id)), [exercise]);
  const [placed, setPlaced] = useState<string[]>([]);

  const update = (next: string[]) => {
    setPlaced(next);
    onAnswer(next.length > 0 ? answer.tiles(placedLabels(tiles, next)) : null);
  };

  const chip = (label: string, key: string, onPress: () => void, ghost?: boolean) => (
    <Pressable
      key={key}
      accessibilityRole="button"
      accessibilityLabel={ghost ? `Remove ${label}` : `Add ${label}`}
      disabled={locked}
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: 44,
        paddingHorizontal: 14,
        justifyContent: 'center',
        borderRadius: t.radius.md,
        borderWidth: 2,
        borderColor: ghost ? t.colors.primary : t.colors.border,
        backgroundColor: ghost ? t.colors.bgAlt : t.colors.surface,
        opacity: pressed ? 0.8 : 1,
      })}
    >
      <Text style={{ fontFamily: t.fonts.bodyMedium, fontSize: t.text.body, color: t.colors.ink }}>{label}</Text>
    </Pressable>
  );

  return (
    <View>
      <Prompt caption="Translate this sentence">{exercise.source}</Prompt>
      <View
        accessibilityLabel="Your answer"
        style={{ minHeight: 76, flexDirection: 'row', flexWrap: 'wrap', gap: 8, padding: 10, borderRadius: t.radius.md, backgroundColor: t.colors.surface, borderWidth: 1, borderColor: t.colors.border, alignItems: 'flex-start', alignContent: 'flex-start' }}
      >
        {placed.length === 0 ? <Text style={{ fontFamily: t.fonts.body, fontSize: t.text.body, color: t.colors.inkMuted, alignSelf: 'center' }}>Tap words below to build the sentence</Text> : null}
        {placed.map((id) => {
          const tile = tiles.find((x) => x.id === id);
          return tile ? chip(tile.label, id, () => update(removeTile(placed, id)), true) : null;
        })}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: t.spacing.lg, justifyContent: 'center' }}>
        {bankTiles(tiles, placed).map((tile) => chip(tile.label, tile.id, () => update(placeTile(placed, tile.id))))}
      </View>
    </View>
  );
}
