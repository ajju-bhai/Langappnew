import React, { useMemo, useState } from 'react';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';
import { answer, spellingLetters } from '@/core';
import type { SentenceOrderExercise, SpellWordExercise, TranslateTilesExercise } from '@/core';
import { PressableScale, Text } from '@/components';
import { Icon } from '@/icons/Icon';
import { useTheme } from '@/design/theme';
import { useTts } from '@/speech/tts';
import { useHaptics } from './feedback';
import { bankTiles, hashString, makeTiles, placedLabels, placeTile, removeTile, type Tile } from './logic/tiles';
import { copy } from './copy';
import { Caption, Listen, PromptText, optionTint, useTileEntering } from './parts';
import { PictureById } from './pictures';
import type { ExerciseViewProps, Variant } from './types';

interface BuilderProps {
  tiles: Tile[];
  variant: Variant;
  locked: boolean;
  correct: boolean | null;
  /** Minimum number of placed tiles before an answer is reported. */
  need: number;
  slots?: number;
  speakOnTap?: (label: string) => void;
  hint: string;
  onChange: (labels: string[] | null) => void;
}

/**
 * A word or letter tile. In the bank it sits on a soft tint picked by its own position in the shuffled set (so it keeps
 * its colour wherever it goes and colour never hints at the order); once placed it turns solid.
 */
function TileChip({ label, onPress, variant, disabled, placed, letter, index }: { label: string; onPress: () => void; variant: Variant; disabled: boolean; placed?: boolean; letter?: boolean; index: number }) {
  const theme = useTheme();
  const entering = useTileEntering();
  const kids = variant === 'kids';
  const tint = optionTint(theme, index, kids);
  return (
    <Animated.View entering={entering}>
      <PressableScale
        accessibilityRole="button"
        accessibilityLabel={placed ? `Remove ${label}` : `Add ${label}`}
        disabled={disabled}
        onPress={onPress}
        style={{
          minHeight: kids ? 64 : 48,
          minWidth: letter ? (kids ? 64 : 48) : 48,
          paddingHorizontal: letter ? 8 : theme.spacing.base,
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: theme.radius.md,
          borderWidth: 2,
          borderColor: placed ? (kids ? tint.edge : theme.colors.primaryPressed) : tint.bg,
          borderBottomWidth: kids ? 5 : 3,
          borderBottomColor: placed ? (kids ? tint.edge : theme.colors.primaryPressed) : tint.edge,
          backgroundColor: placed ? tint.solid : tint.bg,
        }}
      >
        <Text variant={kids ? 'h2' : 'title'} color={placed ? tint.onSolid : 'text'}>
          {label}
        </Text>
      </PressableScale>
    </Animated.View>
  );
}

/** Shared tap-to-build board: answer area on top, word bank below. */
export function TileBuilder({ tiles, variant, locked, correct, need, slots, speakOnTap, hint, onChange }: BuilderProps) {
  const theme = useTheme();
  const h = useHaptics();
  const [placed, setPlaced] = useState<string[]>([]);
  const update = (next: string[]) => {
    h.tap();
    setPlaced(next);
    const labels = placedLabels(tiles, next);
    onChange(next.length >= need ? labels : null);
  };
  const kids = variant === 'kids';
  const border = locked && correct !== null ? (correct ? theme.colors.success : theme.colors.danger) : theme.colors.borderStrong;
  const emptySlots = slots ? Math.max(0, slots - placed.length) : 0;
  return (
    <View style={{ gap: 20 }}>
      <View
        accessibilityLabel="Your answer"
        style={{
          minHeight: kids ? 88 : 72,
          flexDirection: 'row',
          flexWrap: 'wrap',
          gap: 8,
          padding: 12,
          borderRadius: theme.radius.md,
          borderWidth: locked ? 2.5 : 1.5,
          borderColor: border,
          // Teens and adults: the answer strip is a soft primary tint; placed tiles are solid on it.
          backgroundColor: kids ? theme.colors.surfaceAlt : theme.colors.primaryContainer,
          alignItems: 'center',
          alignContent: 'flex-start',
        }}
      >
        {placed.length === 0 && !slots ? (
          <Text variant="bodySm" color={kids ? 'textMuted' : 'onPrimaryContainer'} style={{ flex: 1 }}>
            {hint}
          </Text>
        ) : null}
        {placed.map((id) => {
          const tile = tiles.find((x) => x.id === id);
          return tile ? (
            <TileChip
              key={id}
              index={tiles.indexOf(tile)}
              label={tile.label}
              placed
              letter={!!slots}
              variant={variant}
              disabled={locked}
              onPress={() => {
                speakOnTap?.(tile.label);
                update(removeTile(placed, id));
              }}
            />
          ) : null;
        })}
        {Array.from({ length: emptySlots }).map((_, i) => (
          <View key={`s${i}`} style={{ width: kids ? 52 : 44, height: kids ? 60 : 48, borderBottomWidth: 3, borderColor: theme.colors.borderStrong }} />
        ))}
        {locked && correct !== null ? <Icon name={correct ? 'check-circle' : 'close-circle'} size={28} color={correct ? 'success' : 'danger'} accessibilityLabel={correct ? 'Correct' : 'Not correct'} /> : null}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
        {bankTiles(tiles, placed).map((tile) => (
          <TileChip
            key={tile.id}
            index={tiles.indexOf(tile)}
            label={tile.label}
            letter={!!slots}
            variant={variant}
            disabled={locked}
            onPress={() => {
              speakOnTap?.(tile.label);
              update(placeTile(placed, tile.id));
            }}
          />
        ))}
      </View>
    </View>
  );
}

export function TranslateTilesView({ exercise, variant, locale, locked, onAnswer, result }: ExerciseViewProps<TranslateTilesExercise>) {
  const tiles = useMemo(() => makeTiles(exercise.answer, exercise.distractors, hashString(exercise.id)), [exercise]);
  const tts = useTts(locale);
  const kids = variant === 'kids';
  return (
    <View style={{ gap: 20 }}>
      <View style={{ gap: 8, alignItems: kids ? 'center' : 'flex-start' }}>
        <PictureById id={exercise.imageId} size={kids ? 112 : 80} />
        <Caption>{copy.prompts.translate}</Caption>
        <PromptText variant={variant} align={kids ? 'center' : 'left'}>
          {exercise.source}
        </PromptText>
      </View>
      <TileBuilder tiles={tiles} variant={variant} locked={locked} correct={result ? result.correct : null} need={1} hint={copy.prompts.tapWords} speakOnTap={kids ? (l) => tts.speak(l) : undefined} onChange={(l) => onAnswer(l ? answer.tiles(l) : null)} />
    </View>
  );
}

export function SentenceOrderView({ exercise, variant, locale, locked, onAnswer, result }: ExerciseViewProps<SentenceOrderExercise>) {
  const tiles = useMemo(() => makeTiles(exercise.tokens, exercise.distractors ?? [], hashString(exercise.id)), [exercise]);
  const tts = useTts(locale);
  const kids = variant === 'kids';
  return (
    <View style={{ gap: 20 }}>
      <View style={{ gap: 12, alignItems: kids ? 'center' : 'flex-start' }}>
        <PictureById id={exercise.imageId} size={kids ? 128 : 88} />
        {kids ? <Listen text={exercise.tokens.join(' ')} locale={locale} variant={variant} autoPlay /> : null}
        <Caption>{copy.prompts.buildSentence}</Caption>
      </View>
      <TileBuilder tiles={tiles} variant={variant} locked={locked} correct={result ? result.correct : null} need={1} hint={copy.prompts.tapWords} speakOnTap={kids ? (l) => tts.speak(l) : undefined} onChange={(l) => onAnswer(l ? answer.tiles(l) : null)} />
    </View>
  );
}

export function SpellWordView({ exercise, variant, locale, locked, onAnswer, result }: ExerciseViewProps<SpellWordExercise>) {
  // Indic letters keep their vowel signs (कि, கா), so split by letter, not by character.
  const letters = useMemo(() => spellingLetters(exercise.word), [exercise.word]);
  const tiles = useMemo(() => makeTiles(letters, exercise.letters, hashString(exercise.id)), [exercise, letters]);
  const kids = variant === 'kids';
  return (
    <View style={{ gap: 20 }}>
      <View style={{ gap: 12, alignItems: 'center' }}>
        <PictureById id={exercise.imageId} size={kids ? 144 : 104} label={exercise.word} />
        <Listen text={exercise.word} locale={locale} variant={variant} autoPlay />
        <Caption>{copy.prompts.tapLetters}</Caption>
      </View>
      <TileBuilder tiles={tiles} variant={variant} locked={locked} correct={result ? result.correct : null} need={letters.length} slots={letters.length} hint={copy.prompts.tapLetters} onChange={(l) => onAnswer(l ? answer.tiles(l) : null)} />
    </View>
  );
}
