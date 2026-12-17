import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { answer } from '@/core';
import type { ComprehensionQuestion, ListeningComprehensionExercise, ReadingComprehensionExercise } from '@/core';
import { Button, Card, Text } from '@/components';
import { Icon } from '@/icons/Icon';
import { useTheme } from '@/design/theme';
import { usePrefs } from '@/state/hooks';
import { playScript, stopSpeech } from '@/speech/tts';
import { useHaptics } from './feedback';
import { effectiveRate } from './logic/speak';
import { copy } from './copy';
import { Caption, OptionButton, Listen, optionState } from './parts';
import type { ExerciseViewProps } from './types';

function QuestionList({ questions, variant, locked, result, onPicks }: { questions: ComprehensionQuestion[]; variant: ExerciseViewProps['variant']; locked: boolean; result: ExerciseViewProps['result']; onPicks: (picks: number[] | null) => void }) {
  const h = useHaptics();
  const [picks, setPicks] = useState<Array<number | undefined>>(() => questions.map(() => undefined));
  const set = (q: number, i: number) => {
    if (locked) return;
    h.tap();
    const next = [...picks];
    next[q] = i;
    setPicks(next);
    onPicks(next.every((p) => p !== undefined) ? (next as number[]) : null);
  };
  return (
    <View style={{ gap: 24 }}>
      {questions.map((q, qi) => {
        const ok = locked ? result?.detail?.perItem?.[qi] : undefined;
        return (
          <View key={qi} style={{ gap: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Text variant="overline" color="textMuted">
                {copy.comprehension.question(qi + 1, questions.length)}
              </Text>
              {ok === true ? <Icon name="check-circle" size={18} color="success" accessibilityLabel="Correct" /> : ok === false ? <Icon name="close-circle" size={18} color="danger" accessibilityLabel="Wrong" /> : null}
            </View>
            <Text variant={variant === 'kids' ? 'h3' : 'title'}>{q.prompt}</Text>
            {q.options.map((o, i) => (
              <OptionButton key={`${o}-${i}`} index={i} label={o} variant={variant} disabled={locked} state={optionState(i, picks[qi] ?? null, locked, q.answerIndex)} onPress={() => set(qi, i)} />
            ))}
          </View>
        );
      })}
    </View>
  );
}

export function ReadingComprehensionView({ exercise, variant, locale, locked, onAnswer, result }: ExerciseViewProps<ReadingComprehensionExercise>) {
  const kids = variant === 'kids';
  return (
    <View style={{ gap: 20 }}>
      <View>
        <Caption>{copy.prompts.reading}</Caption>
        <Text variant="h2" accessibilityRole="header">
          {exercise.title}
        </Text>
      </View>
      <Card variant="filled" tint={kids ? undefined : 'reading'} padding="lg" style={{ gap: 12 }}>
        <Text variant="body" style={{ lineHeight: variant === 'kids' ? 32 : 26 }}>
          {exercise.passage}
        </Text>
        <Listen text={exercise.passage} locale={locale} variant={variant} withSlow={false} label={copy.comprehension.readAloud} />
      </Card>
      <QuestionList questions={exercise.questions} variant={variant} locked={locked} result={result} onPicks={(p) => onAnswer(p ? answer.picks(p) : null)} />
    </View>
  );
}

export function ListeningComprehensionView({ exercise, variant, locale, locked, onAnswer, result }: ExerciseViewProps<ListeningComprehensionExercise>) {
  const theme = useTheme();
  const { prefs } = usePrefs();
  const [line, setLine] = useState<number | null>(null);
  const [plays, setPlays] = useState(0);
  const cancel = useRef<(() => void) | null>(null);
  const rate = effectiveRate(exercise.rate ?? prefs.speechRate);

  const play = useCallback(
    (slow: boolean) => {
      cancel.current?.();
      setPlays((n) => n + 1);
      cancel.current = playScript(exercise.script, {
        lang: locale,
        rate: slow ? effectiveRate(rate, true) : rate,
        onLine: setLine,
        onDone: () => setLine(null),
      });
    },
    [exercise.script, locale, rate],
  );
  useEffect(() => {
    if (prefs.autoplay) play(false);
    return () => {
      cancel.current?.();
      stopSpeech();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const playing = line !== null;
  return (
    <View style={{ gap: 20 }}>
      <View style={{ gap: 12, alignItems: 'center' }}>
        <Caption>{copy.prompts.listening}</Caption>
        <View style={{ flexDirection: 'row', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
          <Button label={playing ? copy.audio.playing : plays === 0 ? copy.comprehension.playScript : copy.comprehension.replay} icon="volume" variant="primary" size="lg" disabled={playing} onPress={() => play(false)} />
          <Button label={copy.audio.slow} icon="repeat" variant="tonal" size="lg" disabled={playing} onPress={() => play(true)} />
        </View>
      </View>
      <QuestionList questions={exercise.questions} variant={variant} locked={locked} result={result} onPicks={(p) => onAnswer(p ? answer.picks(p) : null)} />
      {locked && exercise.transcriptAfter ? (
        <Card variant="filled" tint={variant === 'kids' ? undefined : 'listening'} style={{ gap: theme.spacing.sm }}>
          <Text variant="overline" color={variant === 'kids' ? 'textMuted' : theme.skills.listening.fg}>
            {copy.comprehension.transcript}
          </Text>
          {exercise.script.map((l, i) => (
            <Text key={i} variant="bodySm">
              {l.speaker ? `${l.speaker}: ` : ''}
              {l.text}
            </Text>
          ))}
        </Card>
      ) : null}
    </View>
  );
}
