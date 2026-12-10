import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Text, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, Path, Text as SvgText } from 'react-native-svg';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { answer, type LetterTraceExercise } from '@/core';
import { ChunkyButton } from '@/ui/components';
import { Illustration } from '@/ui/illustrations';
import { useTheme } from '@/ui/theme';
import { SpeakerButton } from '../SpeakerButton';
import { CheckIcon, EraseIcon } from '../icons';
import { useKidsSpeech } from '../useKidsSpeech';
import { TRACE_BOX, densify, pointsToPath, sampleStrokes, strokeStarts, traceCoverage, type Pt } from '../traceMath';
import type { ExerciseViewProps } from './types';

/** Auto-submit once the drawing covers this much of the guide. */
const AUTO_SUBMIT = 0.9;
/** The "Done" button gives up (submits as-is) after this many insufficient tries. */
const MAX_TRIES = 2;
const PASS = 0.6;

/** Trace an uppercase letter with a finger on a 300x330 canvas scaled to the screen. */
export function LetterTrace({ exercise, onSubmit }: ExerciseViewProps<LetterTraceExercise>) {
  const t = useTheme();
  const { width, height } = useWindowDimensions();
  const { say, sayWord } = useKidsSpeech();

  // Canvas size: full width but leave room for the header card + buttons on short screens.
  const canvasW = Math.max(220, Math.min(width - t.spacing.md * 2, (height - 380) * (TRACE_BOX.width / TRACE_BOX.height), 420));
  const scale = canvasW / TRACE_BOX.width;
  const canvasH = TRACE_BOX.height * scale;

  const guide = useMemo(() => sampleStrokes(exercise.strokes, 6), [exercise.strokes]);
  const starts = useMemo(() => strokeStarts(exercise.strokes), [exercise.strokes]);

  const [strokes, setStrokes] = useState<Pt[][]>([]);
  const strokesRef = useRef<Pt[][]>([]);
  const tries = useRef(0);
  const done = useRef(false);
  const shake = useSharedValue(0);

  const commit = useCallback((next: Pt[][]) => {
    strokesRef.current = next;
    setStrokes(next);
  }, []);

  const coverageOf = useCallback(
    (all: Pt[][]) => traceCoverage(guide, all.flatMap((s) => densify(s, 5))),
    [guide],
  );

  const submit = useCallback(
    (coverage: number) => {
      if (done.current) return;
      done.current = true;
      onSubmit(answer.trace(coverage));
    },
    [onSubmit],
  );

  const hear = useCallback(() => sayWord(`${exercise.letter}. ${exercise.word}`), [sayWord, exercise.letter, exercise.word]);
  useEffect(() => {
    const id = setTimeout(hear, 350);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exercise.id]);

  const pan = useMemo(() => {
    const toPoint = (x: number, y: number): Pt => ({
      x: Math.max(0, Math.min(TRACE_BOX.width, x / scale)),
      y: Math.max(0, Math.min(TRACE_BOX.height, y / scale)),
    });
    return Gesture.Pan()
    .runOnJS(true)
    .maxPointers(1)
    .minDistance(0)
    .onBegin((e) => {
      if (done.current) return;
      commit([...strokesRef.current, [toPoint(e.x, e.y)]]);
    })
    .onUpdate((e) => {
      if (done.current) return;
      const cur = strokesRef.current;
      if (cur.length === 0) return;
      const last = cur[cur.length - 1]!;
      const p = toPoint(e.x, e.y);
      const prev = last[last.length - 1]!;
      if (Math.hypot(p.x - prev.x, p.y - prev.y) < 1.5) return;
      commit([...cur.slice(0, -1), [...last, p]]);
    })
    .onFinalize(() => {
      if (done.current) return;
      const cov = coverageOf(strokesRef.current);
      if (cov >= AUTO_SUBMIT) submit(cov);
    });
  }, [scale, commit, coverageOf, submit]);

  const clear = () => {
    if (done.current) return;
    commit([]);
  };

  const finish = () => {
    if (done.current) return;
    const cov = coverageOf(strokesRef.current);
    if (cov >= PASS) {
      submit(cov);
      return;
    }
    tries.current += 1;
    if (tries.current >= MAX_TRIES) {
      submit(cov);
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => undefined);
    shake.value = withSequence(withTiming(-10, { duration: 60 }), withTiming(10, { duration: 80 }), withTiming(-8, { duration: 80 }), withTiming(0, { duration: 60 }));
    say('Keep going! Follow the dots.');
  };

  const shakeStyle = useAnimatedStyle(() => ({ transform: [{ translateX: shake.value }] }));

  return (
    <View style={{ flex: 1, alignItems: 'center', gap: t.spacing.md, paddingTop: t.spacing.sm }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: t.spacing.md,
          backgroundColor: t.colors.surface,
          borderRadius: t.radius.lg,
          borderWidth: 3,
          borderColor: t.colors.border,
          paddingVertical: t.spacing.sm,
          paddingHorizontal: t.spacing.md,
        }}
      >
        <Illustration id={exercise.imageId} size={72} />
        <Text accessibilityRole="header" style={{ fontFamily: t.fonts.headingBold, fontSize: 44, color: t.colors.secondary }}>
          {exercise.word}
        </Text>
      </View>

      <Animated.View style={shakeStyle}>
        <GestureDetector gesture={pan}>
          <View
            accessible
            accessibilityLabel={`Drawing area. Trace the letter ${exercise.letter} with your finger.`}
            style={{ width: canvasW, height: canvasH, borderRadius: t.radius.lg, backgroundColor: t.colors.surface, borderWidth: 3, borderColor: t.colors.border, overflow: 'hidden' }}
          >
            <Svg width={canvasW} height={canvasH} viewBox={`0 0 ${TRACE_BOX.width} ${TRACE_BOX.height}`}>
              {exercise.strokes.map((d, i) => (
                <Path key={`g${i}`} d={d} stroke="#fde4cf" strokeWidth={38} strokeLinecap="round" strokeLinejoin="round" fill="none" />
              ))}
              {exercise.strokes.map((d, i) => (
                <Path key={`c${i}`} d={d} stroke="#fb923c" strokeWidth={3} strokeDasharray="8 9" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              ))}
              {strokes.map((s, i) => (
                <Path key={`u${i}`} d={pointsToPath(s)} stroke={t.colors.secondary} strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" fill="none" />
              ))}
              {starts.map((p, i) => (
                <React.Fragment key={`s${i}`}>
                  <Circle cx={p.x} cy={p.y} r={15} fill={t.colors.success} stroke="#fff" strokeWidth={3} />
                  <SvgText x={p.x} y={p.y + 7} fontSize={20} fontWeight="bold" fill="#fff" textAnchor="middle">
                    {String(i + 1)}
                  </SvgText>
                </React.Fragment>
              ))}
            </Svg>
          </View>
        </GestureDetector>
      </Animated.View>

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.spacing.md, paddingHorizontal: t.spacing.md }}>
        <SpeakerButton size={64} tone="secondary" accessibilityLabel="Hear it" onPress={hear} />
        <ChunkyButton label="Clear" tone="secondary" icon={<EraseIcon size={26} />} onPress={clear} accessibilityLabel="Clear drawing" />
        <ChunkyButton label="Done" tone="success" icon={<CheckIcon size={26} />} onPress={finish} accessibilityLabel="Done tracing" />
      </View>
    </View>
  );
}
