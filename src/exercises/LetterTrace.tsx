import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { View, useWindowDimensions } from 'react-native';
import Svg, { Circle, Path, Text as SvgText } from 'react-native-svg';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import { answer, TRACE_PASS_COVERAGE } from '@/core';
import type { LetterTraceExercise } from '@/core';
import { Button, Text } from '@/components';
import { useTheme } from '@/design/theme';
import { useTts } from '@/speech/tts';
import { usePrefs } from '@/state/hooks';
import { useHaptics } from './feedback';
import { TRACE_BOX, densify, pointsToPath, sampleStrokes, strokeStarts, traceCoverage, type Pt } from './logic/traceMath';
import { copy } from './copy';
import { useScrollLock } from './parts';
import { PictureById } from './pictures';
import type { ExerciseViewProps } from './types';

/** After this many short attempts the answer is reported anyway so the child is never stuck. */
const MAX_SHORT_TRIES = 3;

export function LetterTraceView({ exercise, locale, locked, onAnswer }: ExerciseViewProps<LetterTraceExercise>) {
  const theme = useTheme();
  const { colors } = theme;
  const { width, height } = useWindowDimensions();
  const reduce = useReducedMotion();
  const h = useHaptics();
  const tts = useTts(locale);
  const { prefs } = usePrefs();
  const lockScroll = useScrollLock();

  const canvasW = Math.max(220, Math.min(width - theme.layout.gutter * 2, 340, (height - 420) * (TRACE_BOX.width / TRACE_BOX.height)));
  const scale = canvasW / TRACE_BOX.width;
  const canvasH = TRACE_BOX.height * scale;

  const guide = useMemo(() => sampleStrokes(exercise.strokes, 6), [exercise.strokes]);
  const starts = useMemo(() => strokeStarts(exercise.strokes), [exercise.strokes]);
  const [strokes, setStrokes] = useState<Pt[][]>([]);
  const strokesRef = useRef<Pt[][]>([]);
  const shortTries = useRef(0);
  const [nudge, setNudge] = useState(false);
  const shake = useSharedValue(0);

  const commit = useCallback((next: Pt[][]) => {
    strokesRef.current = next;
    setStrokes(next);
  }, []);
  const coverageOf = useCallback((all: Pt[][]) => traceCoverage(guide, all.flatMap((s) => densify(s, 5))), [guide]);

  const hear = useCallback(() => tts.speak(`${exercise.letter}. ${exercise.word}`), [tts, exercise.letter, exercise.word]);
  useEffect(() => {
    if (!prefs.autoplay) return;
    const id = setTimeout(hear, 350);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const finishStroke = useCallback(() => {
    lockScroll(false);
    const all = strokesRef.current;
    if (all.length === 0) return;
    const cov = coverageOf(all);
    if (cov >= TRACE_PASS_COVERAGE) {
      setNudge(false);
      onAnswer(answer.trace(cov));
      return;
    }
    onAnswer(null);
    shortTries.current += 1;
    if (shortTries.current >= MAX_SHORT_TRIES) {
      onAnswer(answer.trace(cov));
      return;
    }
    setNudge(true);
    h.warning();
    if (!reduce) shake.value = withSequence(withTiming(-10, { duration: 60 }), withTiming(10, { duration: 80 }), withTiming(-8, { duration: 80 }), withTiming(0, { duration: 60 }));
  }, [coverageOf, onAnswer, lockScroll, h, reduce, shake]);

  const pan = useMemo(() => {
    const toPoint = (x: number, y: number): Pt => ({ x: Math.max(0, Math.min(TRACE_BOX.width, x / scale)), y: Math.max(0, Math.min(TRACE_BOX.height, y / scale)) });
    return Gesture.Pan()
      .runOnJS(true)
      .maxPointers(1)
      .minDistance(0)
      .enabled(!locked)
      .onBegin((e) => {
        lockScroll(true);
        commit([...strokesRef.current, [toPoint(e.x, e.y)]]);
      })
      .onUpdate((e) => {
        const cur = strokesRef.current;
        if (cur.length === 0) return;
        const last = cur[cur.length - 1]!;
        const p = toPoint(e.x, e.y);
        const prev = last[last.length - 1]!;
        if (Math.hypot(p.x - prev.x, p.y - prev.y) < 1.5) return;
        commit([...cur.slice(0, -1), [...last, p]]);
      })
      .onFinalize(finishStroke);
  }, [scale, commit, finishStroke, lockScroll, locked]);

  const shakeStyle = useAnimatedStyle(() => ({ transform: [{ translateX: shake.value }] }));

  return (
    <View style={{ alignItems: 'center', gap: 16 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16, backgroundColor: colors.surface, borderRadius: theme.radius.lg, borderWidth: 2, borderColor: colors.border, paddingVertical: 8, paddingHorizontal: 16 }}>
        <PictureById id={exercise.imageId} size={72} label={exercise.word} />
        <Text variant="display" color="secondary" accessibilityRole="header">
          {exercise.word}
        </Text>
      </View>

      <Animated.View style={shakeStyle}>
        <GestureDetector gesture={pan}>
          <View
            accessible
            accessibilityRole="image"
            accessibilityLabel={`Drawing area. ${copy.prompts.traceIt}: ${exercise.letter}`}
            accessibilityActions={[{ name: 'activate', label: copy.trace.markDone }]}
            onAccessibilityAction={() => onAnswer(answer.trace(1))}
            style={{ width: canvasW, height: canvasH, borderRadius: theme.radius.lg, backgroundColor: colors.surface, borderWidth: 2, borderColor: colors.borderStrong, overflow: 'hidden' }}
          >
            <Svg width={canvasW} height={canvasH} viewBox={`0 0 ${TRACE_BOX.width} ${TRACE_BOX.height}`}>
              {exercise.strokes.map((d, i) => (
                <Path key={`g${i}`} d={d} stroke={colors.primaryContainer} strokeWidth={38} strokeLinecap="round" strokeLinejoin="round" fill="none" />
              ))}
              {exercise.strokes.map((d, i) => (
                <Path key={`c${i}`} d={d} stroke={colors.primaryText} strokeWidth={3} strokeDasharray="8 9" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              ))}
              {strokes.map((s, i) => (
                <Path key={`u${i}`} d={pointsToPath(s)} stroke={colors.secondary} strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" fill="none" />
              ))}
              {starts.map((p, i) => (
                <React.Fragment key={`s${i}`}>
                  <Circle cx={p.x} cy={p.y} r={15} fill={colors.success} stroke={colors.surface} strokeWidth={3} />
                  <SvgText x={p.x} y={p.y + 7} fontSize={20} fontWeight="bold" fill={colors.onSuccess} textAnchor="middle">
                    {String(i + 1)}
                  </SvgText>
                </React.Fragment>
              ))}
            </Svg>
          </View>
        </GestureDetector>
      </Animated.View>

      {nudge && !locked ? (
        <Text variant="body" color="textMuted" align="center" accessibilityLiveRegion="polite">
          {copy.trace.keepGoing}
        </Text>
      ) : null}

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', gap: 12 }}>
        <Button label={copy.trace.hear} icon="volume" variant="tonal" onPress={hear} />
        <Button
          label={copy.trace.clear}
          icon="refresh"
          variant="secondary"
          disabled={locked}
          onPress={() => {
            commit([]);
            setNudge(false);
            onAnswer(null);
          }}
        />
      </View>
    </View>
  );
}
