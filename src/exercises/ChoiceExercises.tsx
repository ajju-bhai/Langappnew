import React, { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';
import { answer, type PhonemeInfo } from '@/core';
import type {
  ListenTapExercise,
  MultipleChoiceExercise,
  PhonicsSoundExercise,
  PictureMatchExercise,
  PrepositionChoiceExercise,
  SoundDiscriminationExercise,
} from '@/core';
import { Card, Text } from '@/components';
import { useTheme } from '@/design/theme';
import { candyAt } from '@/design/tokens';
import { useCourse, usePrefs } from '@/state/hooks';
import { useTts } from '@/speech/tts';
import { useHaptics } from './feedback';
import { splitCloze } from './logic/cloze';
import { copy } from './copy';
import { Caption, Listen, OptionButton, PictureOption, PromptText, optionState } from './parts';
import { PictureById } from './pictures';
import type { ExerciseViewProps } from './types';
import { letterFace } from './logic/letterFace';

/** Single-choice state shared by every index-answer exercise. */
function useChoice(onAnswer: ExerciseViewProps['onAnswer'], locked: boolean) {
  const [selected, setSelected] = useState<number | null>(null);
  const h = useHaptics();
  const pick = useCallback(
    (i: number) => {
      if (locked) return;
      h.tap();
      setSelected(i);
      onAnswer(answer.index(i));
    },
    [locked, onAnswer, h],
  );
  return { selected, pick };
}

const grid = { flexDirection: 'row', flexWrap: 'wrap', gap: 12 } as const;

export function PictureMatchView({ exercise, variant, locale, locked, onAnswer }: ExerciseViewProps<PictureMatchExercise>) {
  const { selected, pick } = useChoice(onAnswer, locked);
  const kids = variant === 'kids';
  return (
    <View style={{ gap: 20 }}>
      <View style={{ alignItems: 'center', gap: 12 }}>
        {kids ? null : <Caption>{copy.prompts.tapPicture}</Caption>}
        <Listen text={exercise.audioText} locale={locale} variant={variant} autoPlay />
        <PromptText variant={variant} align="center">
          {exercise.promptWord}
        </PromptText>
      </View>
      <View style={grid}>
        {exercise.options.map((o, i) => (
          <PictureOption key={`${o.imageId}-${i}`} index={i} imageId={o.imageId} label={o.label} state={optionState(i, selected, locked, exercise.answerIndex)} onPress={() => pick(i)} disabled={locked} size={kids ? 96 : 80} />
        ))}
      </View>
    </View>
  );
}

export function ListenTapView({ exercise, variant, locale, locked, onAnswer }: ExerciseViewProps<ListenTapExercise>) {
  const { selected, pick } = useChoice(onAnswer, locked);
  const kids = variant === 'kids';
  return (
    <View style={{ gap: 20 }}>
      <View style={{ alignItems: 'center', gap: 12 }}>
        <Caption>{copy.prompts.listenTap}</Caption>
        <Listen text={exercise.audioText} locale={locale} variant={variant} autoPlay />
      </View>
      <View style={grid}>
        {exercise.options.map((o, i) => (
          <PictureOption key={`${o.imageId}-${i}`} index={i} imageId={o.imageId} label={o.label} showLabel={locked || !kids} state={optionState(i, selected, locked, exercise.answerIndex)} onPress={() => pick(i)} disabled={locked} size={kids ? 96 : 80} />
        ))}
      </View>
    </View>
  );
}

export function SoundDiscriminationView({ exercise, variant, locale, locked, onAnswer }: ExerciseViewProps<SoundDiscriminationExercise>) {
  const { selected, pick } = useChoice(onAnswer, locked);
  return (
    <View style={{ gap: 20 }}>
      <View style={{ alignItems: 'center', gap: 12 }}>
        <Caption>{copy.prompts.listenPick}</Caption>
        <Listen text={exercise.audioText} locale={locale} variant={variant} autoPlay />
        <PictureById id={exercise.imageId} size={variant === 'kids' ? 96 : 72} />
      </View>
      <View style={grid}>
        {exercise.options.map((o, i) => (
          <OptionButton key={`${o}-${i}`} index={i} label={o} center variant={variant} state={optionState(i, selected, locked, exercise.answerIndex)} onPress={() => pick(i)} disabled={locked} style={{ flexBasis: '46%', flexGrow: 1 }} />
        ))}
      </View>
    </View>
  );
}

export function MultipleChoiceView({ exercise, variant, locale, locked, onAnswer }: ExerciseViewProps<MultipleChoiceExercise>) {
  const { selected, pick } = useChoice(onAnswer, locked);
  const kids = variant === 'kids';
  return (
    <View style={{ gap: 20 }}>
      <View style={{ gap: 12, alignItems: kids ? 'center' : 'flex-start' }}>
        <PictureById id={exercise.imageId} size={kids ? 120 : 88} />
        {kids ? <Listen text={exercise.prompt} locale={locale} variant={variant} autoPlay withSlow={false} /> : null}
        <PromptText variant={variant} align={kids ? 'center' : 'left'}>
          {exercise.prompt}
        </PromptText>
      </View>
      <View style={{ gap: 12 }}>
        {exercise.options.map((o, i) => (
          <OptionButton key={`${o}-${i}`} index={i} label={o} variant={variant} state={optionState(i, selected, locked, exercise.answerIndex)} onPress={() => pick(i)} disabled={locked} />
        ))}
      </View>
    </View>
  );
}

export function PrepositionChoiceView({ exercise, variant, locale, locked, onAnswer }: ExerciseViewProps<PrepositionChoiceExercise>) {
  const theme = useTheme();
  const { selected, pick } = useChoice(onAnswer, locked);
  const kids = variant === 'kids';
  const { before, after } = splitCloze(exercise.sentenceWithBlank);
  const filled = selected !== null ? exercise.options[selected] : undefined;
  const full = `${before}${exercise.options[exercise.answerIndex] ?? ''}${after}`;
  return (
    <View style={{ gap: 20 }}>
      <View style={{ alignItems: 'center', gap: 12 }}>
        <PictureById id={exercise.imageId} size={kids ? 140 : 96} />
        {kids ? <Listen text={full} locale={locale} variant={variant} autoPlay withSlow={false} /> : <Caption>{copy.prompts.fillBlank}</Caption>}
      </View>
      <Card variant="filled" tint={kids ? undefined : 'primary'}>
        <Text variant={kids ? 'h2' : 'h3'} accessibilityLabel={`${before} blank ${after}`}>
          {before}
          <Text variant={kids ? 'h2' : 'h3'} color="primaryText" style={{ textDecorationLine: 'underline' }}>
            {filled ?? '      '}
          </Text>
          {after}
        </Text>
      </Card>
      <View style={grid}>
        {exercise.options.map((o, i) => (
          <OptionButton key={`${o}-${i}`} index={i} label={o} center variant={variant} state={optionState(i, selected, locked, exercise.answerIndex)} onPress={() => pick(i)} disabled={locked} style={{ flexBasis: '30%', flexGrow: 1 }} />
        ))}
      </View>
      <View style={{ height: theme.spacing.xs }} />
    </View>
  );
}

/** Phonics: learn card (not scored) or pick the letter that makes the sound. */
export function PhonicsSoundView({ exercise, variant, locale, locked, onAnswer }: ExerciseViewProps<PhonicsSoundExercise>) {
  const info = useCourse();
  const { prefs } = usePrefs();
  const tts = useTts(locale);
  const ph: PhonemeInfo | undefined = info?.course.phonics?.find((p) => p.grapheme === exercise.grapheme);
  const sound = ph?.ttsSound ?? exercise.grapheme;
  const learn = exercise.mode === 'learn';
  useEffect(() => {
    if (learn) onAnswer(answer.ack());
    if (prefs.autoplay) tts.speak(sound);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const { selected, pick } = useChoice(onAnswer, locked);
  const kids = variant === 'kids';
  const theme = useTheme();

  if (learn) {
    // One letter shows as "Aa"; a letter team ("ou", "eau") shows as written.
    const g = exercise.grapheme;
    const shown = letterFace(g);
    // French (and kids) letter cards are colourful: each letter gets a candy colour.
    const candy = theme.colourful && info?.course.targetLang !== 'en' ? candyAt(Array.from(g).reduce((n, ch) => n + ch.charCodeAt(0), 0), theme.scheme) : null;
    return (
      <View style={{ alignItems: 'center', gap: 16 }}>
        <Card variant="filled" style={[{ alignItems: 'center', alignSelf: 'stretch', gap: 8 }, candy ? { backgroundColor: candy.container, borderBottomWidth: 6, borderBottomColor: candy.edge } : null]}>
          <Text variant="display" color={candy ? candy.onContainer : undefined} style={{ fontSize: kids ? 96 : 72, lineHeight: kids ? 112 : 84 }} accessibilityLabel={g.length === 1 ? `The letter ${g}` : `The letters ${g}`}>
            {shown}
          </Text>
          {ph ? <PictureById id={ph.anchorImage} size={kids ? 120 : 88} label={ph.anchor} /> : null}
          {ph ? (
            <Text variant="h2" align="center" color={candy ? candy.onContainer : undefined}>
              {ph.anchor}
            </Text>
          ) : null}
        </Card>
        <Listen text={sound} locale={locale} variant={variant} withSlow={false} label="Hear the sound" />
        {ph?.mouthHint ? (
          <Text variant="body" color="textMuted" align="center">
            {ph.mouthHint}
          </Text>
        ) : null}
        {ph ? <Listen text={ph.anchor} locale={locale} variant={variant} withSlow={false} label={`Hear the word ${ph.anchor}`} /> : null}
      </View>
    );
  }

  const options = exercise.options ?? [];
  return (
    <View style={{ gap: 20 }}>
      <View style={{ alignItems: 'center', gap: 12 }}>
        <Caption>{copy.prompts.chooseSound}</Caption>
        <Listen text={sound} locale={locale} variant={variant} autoPlay withSlow={false} label="Hear the sound" />
      </View>
      <View style={grid}>
        {options.map((o, i) => (
          <OptionButton key={`${o}-${i}`} index={i} label={letterFace(o)} center variant={variant} state={optionState(i, selected, locked, exercise.answerIndex ?? options.indexOf(exercise.grapheme))} onPress={() => pick(i)} disabled={locked} style={{ flexBasis: '30%', flexGrow: 1, minHeight: kids ? 88 : 64 }} />
        ))}
      </View>
    </View>
  );
}
