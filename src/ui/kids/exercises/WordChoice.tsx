import React, { useEffect } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import { useTheme } from '@/ui/theme';
import { SpeakerButton } from '../SpeakerButton';
import { CheckIcon } from '../icons';
import { useKidsSpeech } from '../useKidsSpeech';
import { useChoiceRound } from './useChoiceRound';
import type { ExerciseViewProps } from './types';

interface Props extends Pick<ExerciseViewProps<unknown>, 'onSubmit'> {
  exerciseId: string;
  /** Text the big speaker says (target language). */
  speakText: string;
  /** Optional large text shown above (e.g. a multiple-choice prompt). */
  headline?: string;
  options: string[];
  answerIndex: number;
  /** When true, each option gets a small speaker so the child can hear it before choosing. */
  speakOptions?: boolean;
}

function ShakeBox({ shakeKey, children }: { shakeKey: number; children: React.ReactNode }) {
  const x = useSharedValue(0);
  useEffect(() => {
    if (shakeKey > 0) x.value = withSequence(withTiming(-10, { duration: 60 }), withTiming(10, { duration: 80 }), withTiming(-8, { duration: 80 }), withTiming(8, { duration: 80 }), withTiming(0, { duration: 60 }));
  }, [shakeKey, x]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  return <Animated.View style={[{ flex: 1 }, style]}>{children}</Animated.View>;
}

/** Listen, then pick the written word. Used by sound_discrimination and (text) multiple_choice. */
export function WordChoice({ exerciseId, speakText, headline, options, answerIndex, speakOptions = true, onSubmit }: Props) {
  const t = useTheme();
  const { sayWord } = useKidsSpeech();
  const { press, stateFor, shakes, solved } = useChoiceRound({ answerIndex, count: options.length, onSubmit });
  useEffect(() => {
    const id = setTimeout(() => sayWord(speakText), 350);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exerciseId]);

  return (
    <ScrollView contentContainerStyle={{ padding: t.spacing.md, paddingBottom: 220, gap: t.spacing.lg }} showsVerticalScrollIndicator={false}>
      <View style={{ alignItems: 'center', gap: t.spacing.sm }}>
        {headline ? (
          <Text accessibilityRole="header" style={{ fontFamily: t.fonts.headingBold, fontSize: t.text.title, color: t.colors.ink, textAlign: 'center' }}>
            {headline}
          </Text>
        ) : null}
        <SpeakerButton size={112} accessibilityLabel="Listen again" onPress={() => sayWord(speakText)} />
      </View>
      <View style={{ gap: t.spacing.md }}>
        {options.map((opt, i) => {
          const st = stateFor(i);
          const bg = st === 'correct' ? '#dcfce7' : st === 'wrong' ? '#fee2e2' : t.colors.surface;
          const ring = st === 'correct' ? t.colors.success : st === 'wrong' ? t.colors.danger : st === 'hint' ? t.colors.primary : t.colors.border;
          return (
            <View key={`${opt}-${i}`} style={{ flexDirection: 'row', alignItems: 'center', gap: t.spacing.sm, opacity: st === 'dim' ? 0.45 : 1 }}>
              <ShakeBox shakeKey={shakes[i] ?? 0}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={opt}
                  disabled={solved}
                  onPress={() => press(i)}
                  style={({ pressed }) => ({
                    minHeight: 76,
                    borderRadius: t.radius.lg,
                    backgroundColor: bg,
                    borderWidth: st === 'idle' || st === 'dim' ? 3 : 5,
                    borderColor: ring,
                    borderBottomWidth: pressed ? 4 : 9,
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexDirection: 'row',
                    gap: 10,
                  })}
                >
                  <Text style={{ fontFamily: t.fonts.headingBold, fontSize: 38, color: t.colors.ink }}>{opt}</Text>
                  {st === 'correct' ? <CheckIcon size={32} color={t.colors.successShadow} /> : null}
                </Pressable>
              </ShakeBox>
              {speakOptions ? <SpeakerButton size={64} tone="secondary" accessibilityLabel={`Hear ${opt}`} onPress={() => sayWord(opt)} /> : null}
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}
