import React, { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { answer, gradeConversationChoice, type ConversationScenarioExercise, type GradeResult } from '@/core';
import { Button, IconButton, PressableScale, Text } from '@/components';
import { Icon } from '@/icons/Icon';
import { useTheme } from '@/design/theme';
import { speakText, stopSpeech } from '@/speech/tts';
import { useHaptics } from './feedback';
import { choiceTurnCount, conversationCursor, isChoiceTurn } from './logic/conversation';
import { copy } from './copy';
import { Caption, optionTint } from './parts';
import type { ExerciseViewProps } from './types';

export function ConversationView({ exercise, variant, locale, locked, onAnswer }: ExerciseViewProps<ConversationScenarioExercise>) {
  const theme = useTheme();
  const h = useHaptics();
  const [picks, setPicks] = useState<number[]>([]);
  const [results, setResults] = useState<GradeResult[]>([]);
  const [shown, setShown] = useState<Record<number, boolean>>({});
  const cursor = conversationCursor(exercise.turns, picks.length);
  const spokenUpTo = useRef(0);
  const kids = variant === 'kids';

  useEffect(() => {
    const fresh: string[] = [];
    for (let i = spokenUpTo.current; i < cursor.visible; i++) {
      const turn = exercise.turns[i]!;
      if (turn.speaker === 'npc') fresh.push(turn.text);
    }
    spokenUpTo.current = cursor.visible;
    if (fresh.length) speakText(fresh.join(' '), { lang: locale });
  }, [cursor.visible, exercise.turns, locale]);
  useEffect(() => () => stopSpeech(), []);
  useEffect(() => {
    if (choiceTurnCount(exercise.turns) === 0) onAnswer(answer.picks([]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pick = (choiceIndex: number) => {
    if (cursor.pendingChoiceTurn === null || locked) return;
    h.tap();
    const next = [...picks, choiceIndex];
    setPicks(next);
    setResults([...results, gradeConversationChoice(exercise, picks.length, choiceIndex)]);
    onAnswer(conversationCursor(exercise.turns, next.length).done ? answer.picks(next) : null);
  };
  const ordinalOf = (turnIdx: number) => exercise.turns.slice(0, turnIdx).filter(isChoiceTurn).length;
  const pending = cursor.pendingChoiceTurn !== null ? exercise.turns[cursor.pendingChoiceTurn]! : null;

  return (
    <View style={{ gap: 12 }}>
      <View>
        <Caption>{copy.prompts.conversation}</Caption>
        <Text variant="h2" accessibilityRole="header">
          {exercise.title}
        </Text>
      </View>
      {exercise.turns.slice(0, cursor.visible).map((turn, i) => {
        if (turn.speaker === 'npc') {
          return (
            <Animated.View key={i} entering={FadeInUp.duration(220)} style={{ alignSelf: 'flex-start', maxWidth: '90%' }}>
              <View style={{ padding: 12, borderRadius: theme.radius.md, borderBottomLeftRadius: 4, backgroundColor: theme.colors.secondaryContainer, borderWidth: 1.5, borderColor: theme.colors.secondaryContainer }}>
                <Text variant={kids ? 'h3' : 'body'}>{turn.text}</Text>
                {shown[i] && turn.translation ? (
                  <Text variant="bodySm" color="onSecondaryContainer" style={{ marginTop: 6 }}>
                    {turn.translation}
                  </Text>
                ) : null}
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <IconButton icon="volume" label="Play this line" onPress={() => speakText(turn.text, { lang: locale })} />
                {turn.translation ? <Button variant="ghost" size="sm" label={shown[i] ? 'Hide translation' : 'Translate'} onPress={() => setShown({ ...shown, [i]: !shown[i] })} /> : null}
              </View>
            </Animated.View>
          );
        }
        let text = turn.text;
        let res: GradeResult | undefined;
        if (isChoiceTurn(turn)) {
          const ord = ordinalOf(i);
          const p = picks[ord];
          if (p === undefined) return null;
          text = turn.choices![p]!.text;
          res = results[ord];
        }
        const wrong = !!res && !res.correct;
        return (
          <Animated.View key={i} entering={FadeInUp.duration(220)} style={{ alignSelf: 'flex-end', maxWidth: '88%', gap: 4 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, padding: 12, borderRadius: theme.radius.md, borderBottomRightRadius: 4, backgroundColor: wrong ? theme.colors.dangerContainer : theme.colors.primaryContainer }}>
              <Text variant={kids ? 'h3' : 'body'} color={wrong ? 'onDangerContainer' : 'onPrimaryContainer'} style={{ flexShrink: 1 }}>
                {text}
              </Text>
              {res ? <Icon name={wrong ? 'close-circle' : 'check-circle'} size={20} color={wrong ? 'onDangerContainer' : 'onPrimaryContainer'} accessibilityLabel={wrong ? 'Not the best reply' : 'Good reply'} /> : null}
            </View>
            {res ? (
              <Text variant="bodySm" color="textMuted">
                {res.correct ? res.feedback : `Tip: ${res.feedback}${res.correctAnswer ? ` Try: "${res.correctAnswer}"` : ''}`}
              </Text>
            ) : null}
          </Animated.View>
        );
      })}
      {pending && !locked ? (
        <View style={{ gap: 10, marginTop: 8 }}>
          <Text variant="label" color="textMuted">
            {copy.prompts.chooseReply}
          </Text>
          {pending.choices!.map((c, ci) => {
            const tint = optionTint(theme, ci, kids);
            return (
            <View key={`${ci}-${c.text}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <PressableScale
                accessibilityRole="button"
                accessibilityLabel={c.text}
                onPress={() => pick(ci)}
                style={{ flex: 1, minHeight: kids ? 64 : 52, justifyContent: 'center', paddingHorizontal: 14, paddingVertical: 10, borderRadius: theme.radius.md, borderWidth: 2, borderColor: tint.bg, borderBottomWidth: kids ? 5 : 3, borderBottomColor: tint.edge, backgroundColor: tint.bg }}
              >
                <Text variant={kids ? 'h3' : 'body'}>{c.text}</Text>
              </PressableScale>
              <IconButton icon="volume" label={`Hear: ${c.text}`} onPress={() => speakText(c.text, { lang: locale })} />
            </View>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}
