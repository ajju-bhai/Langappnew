import React, { useEffect, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { answer, gradeConversationChoice, type ConversationScenarioExercise, type GradeResult } from '../../../core';
import { speak, stopSpeaking } from '../../speech';
import { useTheme } from '../../theme';
import { SpeakerIcon, SpeakIcon } from '../icons';
import { choiceTurnCount, conversationCursor, isChoiceTurn } from '../logic/conversation';
import type { ExerciseProps } from './types';

export function ConversationScenario({ exercise, locale, locked, onAnswer }: ExerciseProps<ConversationScenarioExercise>) {
  const t = useTheme();
  const [picks, setPicks] = useState<number[]>([]);
  const [results, setResults] = useState<GradeResult[]>([]);
  const [shown, setShown] = useState<Record<number, boolean>>({});
  const [note, setNote] = useState<string | null>(null);
  const cursor = conversationCursor(exercise.turns, picks.length);
  const spokenUpTo = useRef(0);

  // Speak newly revealed npc lines.
  useEffect(() => {
    const fresh: string[] = [];
    for (let i = spokenUpTo.current; i < cursor.visible; i++) {
      const turn = exercise.turns[i]!;
      if (turn.speaker === 'npc') fresh.push(turn.text);
    }
    spokenUpTo.current = cursor.visible;
    if (fresh.length) speak(fresh.join(' '), { language: locale });
  }, [cursor.visible, exercise.turns, locale]);
  useEffect(() => () => stopSpeaking(), []);
  // A scenario without any choice turn is complete as soon as it is read.
  useEffect(() => {
    if (choiceTurnCount(exercise.turns) === 0) onAnswer(answer.picks([]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exercise]);

  const pick = (choiceIndex: number) => {
    if (cursor.pendingChoiceTurn === null || locked) return;
    const next = [...picks, choiceIndex];
    const res = gradeConversationChoice(exercise, picks.length, choiceIndex);
    setPicks(next);
    setResults([...results, res]);
    setNote(null);
    const after = conversationCursor(exercise.turns, next.length);
    onAnswer(after.done ? answer.picks(next) : null);
  };

  // Map turn index -> choice-turn ordinal.
  const ordinalOf = (turnIdx: number) => exercise.turns.slice(0, turnIdx).filter(isChoiceTurn).length;

  const pendingTurn = cursor.pendingChoiceTurn !== null ? exercise.turns[cursor.pendingChoiceTurn]! : null;

  return (
    <View>
      <Text style={{ fontFamily: t.fonts.bodyMedium, fontSize: t.text.caption, color: t.colors.primary, marginBottom: 4, textTransform: 'uppercase', letterSpacing: 0.6 }}>Conversation</Text>
      <Text accessibilityRole="header" style={{ fontFamily: t.fonts.heading, fontSize: t.text.title, color: t.colors.ink, marginBottom: t.spacing.md }}>{exercise.title}</Text>

      {exercise.turns.slice(0, cursor.visible).map((turn, i) => {
        if (turn.speaker === 'npc') {
          return (
            <View key={i} style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8, marginBottom: 10, maxWidth: '88%' }}>
              <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: t.colors.deep, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontFamily: t.fonts.heading, color: t.colors.onPrimary }}>{exercise.title.trim().charAt(0).toUpperCase() || 'N'}</Text>
              </View>
              <View style={{ flexShrink: 1 }}>
                <View style={{ padding: 12, borderRadius: t.radius.md, borderBottomLeftRadius: 4, backgroundColor: t.colors.surface, borderWidth: 1, borderColor: t.colors.border }}>
                  <Text style={{ fontFamily: t.fonts.bodyMedium, fontSize: t.text.body, color: t.colors.ink }}>{turn.text}</Text>
                  {shown[i] && turn.translation ? <Text style={{ fontFamily: t.fonts.body, fontSize: t.text.caption + 1, color: t.colors.inkMuted, marginTop: 6 }}>{turn.translation}</Text> : null}
                </View>
                <View style={{ flexDirection: 'row' }}>
                  <Pressable accessibilityRole="button" accessibilityLabel="Play this line" onPress={() => speak(turn.text, { language: locale })} style={{ minHeight: 44, minWidth: 44, alignItems: 'center', justifyContent: 'center' }}>
                    <SpeakerIcon size={20} color={t.colors.primary} />
                  </Pressable>
                  {turn.translation ? (
                    <Pressable accessibilityRole="button" accessibilityLabel={shown[i] ? 'Hide translation' : 'Show translation'} onPress={() => setShown({ ...shown, [i]: !shown[i] })} style={{ minHeight: 44, paddingHorizontal: 8, justifyContent: 'center' }}>
                      <Text style={{ fontFamily: t.fonts.bodyMedium, fontSize: t.text.caption, color: t.colors.primary }}>{shown[i] ? 'Hide translation' : 'Translate'}</Text>
                    </Pressable>
                  ) : null}
                </View>
              </View>
            </View>
          );
        }
        // user turn
        let text = turn.text;
        let res: GradeResult | undefined;
        if (isChoiceTurn(turn)) {
          const ord = ordinalOf(i);
          const p = picks[ord];
          if (p === undefined) return null; // pending: choices rendered below
          text = turn.choices![p]!.text;
          res = results[ord];
        }
        return (
          <View key={i} style={{ alignSelf: 'flex-end', maxWidth: '85%', marginBottom: 10 }}>
            <View style={{ padding: 12, borderRadius: t.radius.md, borderBottomRightRadius: 4, backgroundColor: res && !res.correct ? '#fee2e2' : t.colors.primary }}>
              <Text style={{ fontFamily: t.fonts.bodyMedium, fontSize: t.text.body, color: res && !res.correct ? t.colors.ink : t.colors.onPrimary }}>{text}</Text>
            </View>
            {res ? (
              <Text style={{ marginTop: 4, fontFamily: t.fonts.body, fontSize: t.text.caption + 1, color: res.correct ? t.colors.successShadow : t.colors.danger }}>
                {res.correct ? res.feedback : `Tip: ${res.feedback}${res.correctAnswer ? ` Try: "${res.correctAnswer}"` : ''}`}
              </Text>
            ) : null}
          </View>
        );
      })}

      {pendingTurn && !locked ? (
        <View style={{ marginTop: t.spacing.sm, gap: t.spacing.sm }}>
          <Text style={{ fontFamily: t.fonts.bodyMedium, fontSize: t.text.caption, color: t.colors.inkMuted }}>Choose your reply</Text>
          {pendingTurn.choices!.map((c, ci) => (
            <Pressable
              key={`${ci}-${c.text}`}
              accessibilityRole="button"
              accessibilityLabel={c.text}
              onPress={() => pick(ci)}
              style={({ pressed }) => ({ minHeight: 52, justifyContent: 'center', paddingHorizontal: 14, paddingVertical: 10, borderRadius: t.radius.md, borderWidth: 2, borderColor: t.colors.primary, backgroundColor: pressed ? t.colors.bgAlt : t.colors.surface })}
            >
              <Text style={{ fontFamily: t.fonts.bodyMedium, fontSize: t.text.body, color: t.colors.deep }}>{c.text}</Text>
            </Pressable>
          ))}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Hold to speak"
            // TODO(v2): speech recognition + pronunciation scoring. For now this only shows a note.
            onPressIn={() => setNote('Pronunciation scoring arrives in v2. For now, choose a reply and read it aloud.')}
            onPressOut={() => undefined}
            style={({ pressed }) => ({ minHeight: 52, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', borderRadius: t.radius.pill, backgroundColor: pressed ? t.colors.primary : t.colors.bgAlt })}
          >
            <SpeakIcon size={20} color={t.colors.deep} />
            <Text style={{ fontFamily: t.fonts.bodyBold, fontSize: t.text.body, color: t.colors.deep }}>Hold to speak</Text>
          </Pressable>
          {note ? <Text style={{ fontFamily: t.fonts.body, fontSize: t.text.caption + 1, color: t.colors.inkMuted }}>{note}</Text> : null}
        </View>
      ) : null}
    </View>
  );
}
