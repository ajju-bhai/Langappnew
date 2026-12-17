import React, { useState } from 'react';
import { View } from 'react-native';
import { answer } from '@/core';
import type { ClozeExercise, DictationExercise, TenseTransformExercise, TypeAnswerExercise } from '@/core';
import { Card, Text } from '@/components';
import { Icon } from '@/icons/Icon';
import { useTheme } from '@/design/theme';
import { useHaptics } from './feedback';
import { splitCloze } from './logic/cloze';
import { bestDiff, summarizeDiff } from './logic/dictation';
import { copy, tenseLabel } from './copy';
import { AnswerInput, Caption, Listen, OptionButton, PromptText, optionState } from './parts';
import { PictureById } from './pictures';
import type { ExerciseViewProps } from './types';

const stateOf = (locked: boolean, result: { correct: boolean } | null): 'idle' | 'correct' | 'wrong' => (locked && result ? (result.correct ? 'correct' : 'wrong') : 'idle');

export function ClozeView({ exercise, variant, locale, locked, onAnswer, result }: ExerciseViewProps<ClozeExercise>) {
  const theme = useTheme();
  const h = useHaptics();
  const [value, setValue] = useState('');
  const { before, after } = splitCloze(exercise.sentenceWithBlank);
  const options = exercise.options ?? [];
  const kids = variant === 'kids';
  const set = (v: string) => {
    setValue(v);
    onAnswer(v.trim() ? answer.text(v) : null);
  };
  const st = stateOf(locked, result);
  // On the primary-tinted card (teens and adults) a wrong blank uses the darker danger ink so it stays >= 4.5:1.
  const blankColor = st === 'wrong' ? (kids ? 'danger' : 'onDangerContainer') : 'primaryText';
  return (
    <View style={{ gap: 20 }}>
      <View style={{ gap: 8, alignItems: kids ? 'center' : 'flex-start' }}>
        <PictureById id={exercise.imageId} size={kids ? 112 : 80} />
        {kids ? <Listen text={`${before} ${exercise.answer} ${after}`} locale={locale} variant={variant} withSlow={false} /> : <Caption>{copy.prompts.fillBlank}</Caption>}
      </View>
      {options.length > 0 ? (
        <>
          <Card variant="filled" tint={kids ? undefined : 'primary'}>
            <Text variant={kids ? 'h2' : 'h3'} accessibilityLabel={`${before} blank ${after}`}>
              {before}
              <Text variant={kids ? 'h2' : 'h3'} color={blankColor} style={{ textDecorationLine: 'underline' }}>
                {value || '      '}
              </Text>
              {after}
            </Text>
          </Card>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
            {options.map((o, i) => (
              <OptionButton
                key={`${o}-${i}`}
                index={i}
                label={o}
                center
                variant={variant}
                disabled={locked}
                state={optionState(i, options.indexOf(value) >= 0 ? options.indexOf(value) : null, locked, options.indexOf(exercise.answer))}
                onPress={() => {
                  h.tap();
                  set(o);
                }}
                style={{ flexBasis: '30%', flexGrow: 1 }}
              />
            ))}
          </View>
        </>
      ) : (
        <View style={{ gap: theme.spacing.md }}>
          <Text variant={kids ? 'h2' : 'h3'}>
            {before}
            <Text variant={kids ? 'h2' : 'h3'} color="textSubtle">
              {' ____ '}
            </Text>
            {after}
          </Text>
          <AnswerInput value={value} onChangeText={set} variant={variant} locked={locked} label="Type the missing word" state={st} />
        </View>
      )}
    </View>
  );
}

export function TypeAnswerView({ exercise, variant, locale, locked, onAnswer, result }: ExerciseViewProps<TypeAnswerExercise>) {
  const [value, setValue] = useState('');
  const kids = variant === 'kids';
  return (
    <View style={{ gap: 20 }}>
      <View style={{ gap: 12, alignItems: kids ? 'center' : 'flex-start' }}>
        <PictureById id={exercise.imageId} size={kids ? 128 : 88} />
        {kids ? <Listen text={exercise.prompt} locale={locale} variant={variant} withSlow={false} /> : <Caption>{copy.prompts.typeAnswer}</Caption>}
        <PromptText variant={variant} align={kids ? 'center' : 'left'}>
          {exercise.prompt}
        </PromptText>
      </View>
      <AnswerInput
        value={value}
        onChangeText={(v) => {
          setValue(v);
          onAnswer(v.trim() ? answer.text(v) : null);
        }}
        variant={variant}
        locked={locked}
        label="Your answer"
        state={stateOf(locked, result)}
      />
    </View>
  );
}

export function TenseTransformView({ exercise, variant, locked, onAnswer, result }: ExerciseViewProps<TenseTransformExercise>) {
  const theme = useTheme();
  const h = useHaptics();
  const [value, setValue] = useState('');
  const [selected, setSelected] = useState<number | null>(null);
  const options = exercise.options;
  const answerIndex = options ? options.indexOf(exercise.acceptedAnswers[0] ?? '') : -1;
  return (
    <View style={{ gap: 20 }}>
      <View style={{ gap: 8 }}>
        <Caption>{copy.prompts.tense}</Caption>
        <Text variant="body" color="textMuted">
          {exercise.instruction}
        </Text>
      </View>
      <Card variant="filled" tint={variant === 'kids' ? undefined : 'primary'} style={{ gap: theme.spacing.sm }}>
        <Text variant="overline" color={variant === 'kids' ? 'textMuted' : 'onPrimaryContainer'}>
          {tenseLabel(exercise.from)}
        </Text>
        <Text variant="h3">{exercise.sentence}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Icon name="forward" size={18} color="primaryText" />
          <Text variant="label" color="primaryText">
            {tenseLabel(exercise.to)}
          </Text>
        </View>
      </Card>
      {options ? (
        <View style={{ gap: 12 }}>
          {options.map((o, i) => (
            <OptionButton
              key={`${o}-${i}`}
              index={i}
              label={o}
              variant={variant}
              disabled={locked}
              state={optionState(i, selected, locked, answerIndex)}
              onPress={() => {
                if (locked) return;
                h.tap();
                setSelected(i);
                onAnswer(answer.index(i));
              }}
            />
          ))}
        </View>
      ) : (
        <AnswerInput
          value={value}
          onChangeText={(v) => {
            setValue(v);
            onAnswer(v.trim() ? answer.text(v) : null);
          }}
          variant={variant}
          locked={locked}
          multiline
          label="Your new sentence"
          state={stateOf(locked, result)}
        />
      )}
    </View>
  );
}

/** Word-by-word comparison shown after a dictation was checked. Mistakes are marked with text and icons, not colour alone. */
function DictationDiff({ accepted, typed, variant }: { accepted: string[]; typed: string; variant: ExerciseViewProps['variant'] }) {
  const theme = useTheme();
  const { expected, items } = bestDiff(accepted, typed);
  const s = summarizeDiff(items);
  const bad = s.wrong + s.missing + s.extra;
  return (
    <Card variant="outlined" tint={bad === 0 ? 'success' : 'warning'} style={{ gap: theme.spacing.md }} accessibilityLabel={bad === 0 ? copy.dictation.perfect : copy.dictation.mistakes(bad)}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Icon name={bad === 0 ? 'check-circle' : 'bulb'} size={22} color={bad === 0 ? 'onSuccessContainer' : 'onWarningContainer'} />
        <Text variant="title">{bad === 0 ? copy.dictation.perfect : copy.dictation.mistakes(bad)}</Text>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {items.map((it, i) => {
          const same = it.kind === 'same';
          const bg = same ? theme.colors.surface : it.kind === 'extra' ? theme.colors.warningContainer : theme.colors.dangerContainer;
          const fg = same ? theme.colors.text : it.kind === 'extra' ? theme.colors.onWarningContainer : theme.colors.onDangerContainer;
          return (
            <View key={i} style={{ paddingHorizontal: 10, paddingVertical: 6, borderRadius: theme.radius.sm, backgroundColor: bg, gap: 2 }}>
              {it.kind === 'wrong' ? (
                <>
                  <Text variant={variant === 'kids' ? 'body' : 'bodySm'} color={fg} style={{ textDecorationLine: 'line-through' }}>
                    {it.got}
                  </Text>
                  <Text variant="label" color={fg}>
                    {it.expected}
                  </Text>
                </>
              ) : it.kind === 'missing' ? (
                <Text variant="label" color={fg}>
                  {`+ ${it.expected} (${copy.dictation.missing})`}
                </Text>
              ) : it.kind === 'extra' ? (
                <Text variant="bodySm" color={fg} style={{ textDecorationLine: 'line-through' }}>
                  {`${it.got} (${copy.dictation.extra})`}
                </Text>
              ) : (
                <Text variant="bodySm" color={fg}>
                  {it.got}
                </Text>
              )}
            </View>
          );
        })}
      </View>
      {bad > 0 ? (
        <Text variant="bodySm" color="onWarningContainer">
          {expected}
        </Text>
      ) : null}
    </Card>
  );
}

export function DictationView({ exercise, variant, locale, locked, onAnswer, result }: ExerciseViewProps<DictationExercise>) {
  const [value, setValue] = useState('');
  return (
    <View style={{ gap: 20 }}>
      <View style={{ alignItems: 'center', gap: 12 }}>
        <Caption>{copy.prompts.dictation}</Caption>
        <Listen text={exercise.audioText} locale={locale} variant={variant} autoPlay rate={exercise.rate} />
      </View>
      <AnswerInput
        value={value}
        onChangeText={(v) => {
          setValue(v);
          onAnswer(v.trim() ? answer.text(v) : null);
        }}
        variant={variant}
        locked={locked}
        multiline
        label={copy.dictation.yourAnswer}
        placeholder={copy.dictation.placeholder}
        state={stateOf(locked, result)}
      />
      {locked && result ? <DictationDiff accepted={exercise.acceptedAnswers} typed={value} variant={variant} /> : null}
    </View>
  );
}
