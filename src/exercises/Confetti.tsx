import React, { useEffect, useMemo } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withRepeat, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Polygon, Rect } from 'react-native-svg';
import { useTheme } from '@/design/theme';

interface PieceSpec {
  left: number;
  delay: number;
  duration: number;
  size: number;
  colorIndex: number;
  shape: 0 | 1 | 2;
  spin: number;
  sway: number;
}

function Piece({ spec, height, color }: { spec: PieceSpec; height: number; color: string }) {
  const p = useSharedValue(0);
  useEffect(() => {
    p.value = withDelay(spec.delay, withRepeat(withTiming(1, { duration: spec.duration, easing: Easing.linear }), -1, false));
  }, [p, spec.delay, spec.duration]);
  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: -40 + p.value * (height + 80) }, { translateX: Math.sin(p.value * Math.PI * 4) * spec.sway }, { rotate: `${p.value * 360 * spec.spin}deg` }],
  }));
  const s = spec.size;
  return (
    <Animated.View style={[{ position: 'absolute', left: spec.left, top: 0 }, style]}>
      <Svg width={s} height={s} viewBox="0 0 10 10">
        {spec.shape === 0 ? <Rect x={1} y={2.5} width={8} height={5} rx={1} fill={color} /> : null}
        {spec.shape === 1 ? <Circle cx={5} cy={5} r={4} fill={color} /> : null}
        {spec.shape === 2 ? <Polygon points="5,0.5 9.5,9 0.5,9" fill={color} /> : null}
      </Svg>
    </Animated.View>
  );
}

/** Falling confetti in theme colours. Non-interactive overlay; hidden under reduce-motion. */
export function Confetti({ count = 26 }: { count?: number }) {
  const { width, height } = useWindowDimensions();
  const { colors } = useTheme();
  const reduce = useReducedMotion();
  const palette = [colors.primary, colors.secondary, colors.success, colors.star, colors.info, colors.danger, colors.streak];
  const pieces = useMemo<PieceSpec[]>(
    () =>
      Array.from({ length: count }, (_, i) => ({
        left: Math.random() * Math.max(width - 20, 1),
        delay: Math.random() * 1800,
        duration: 2600 + Math.random() * 2200,
        size: 14 + Math.random() * 14,
        colorIndex: i,
        shape: (i % 3) as 0 | 1 | 2,
        spin: 1 + Math.random() * 2,
        sway: 10 + Math.random() * 24,
      })),
    [count, width],
  );
  if (reduce) return null;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {pieces.map((spec, i) => (
        <Piece key={i} spec={spec} height={height} color={palette[spec.colorIndex % palette.length]!} />
      ))}
    </View>
  );
}
