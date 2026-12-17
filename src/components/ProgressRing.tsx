import React, { useEffect } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedProps, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';
import { useTheme } from '../design/theme';
import type { ChipTone } from './Chip';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export interface ProgressRingProps {
  /** 0..1 */
  value: number;
  size?: number;
  strokeWidth?: number;
  tone?: Exclude<ChipTone, 'neutral'> | 'secondary' | 'streak';
  /** Colour of the empty ring (default surfaceAlt; pass surface on a tinted card). */
  trackColor?: string;
  /** Content rendered in the centre (number, icon, text). */
  children?: React.ReactNode;
  label?: string;
  style?: StyleProp<ViewStyle>;
}

export function ProgressRing({ value, size = 96, strokeWidth, tone = 'primary', trackColor, children, label, style }: ProgressRingProps) {
  const theme = useTheme();
  const reduce = useReducedMotion();
  const clamped = Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0));
  const sw = strokeWidth ?? Math.max(6, Math.round(size / 10));
  const r = (size - sw) / 2;
  const circumference = 2 * Math.PI * r;
  const progress = useSharedValue(clamped);
  useEffect(() => {
    progress.value = reduce ? clamped : withTiming(clamped, { duration: theme.motion.duration.slow });
  }, [clamped, reduce, theme.motion.duration.slow, progress]);
  const animatedProps = useAnimatedProps(() => ({ strokeDashoffset: circumference * (1 - progress.value) }));
  const stroke = tone === 'secondary' ? theme.colors.secondary : tone === 'streak' ? theme.colors.streak : theme.colors[tone];
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clamped * 100) }}
      style={[{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }, style]}
    >
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={trackColor ?? theme.colors.surfaceAlt} strokeWidth={sw} fill="none" />
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={stroke}
          strokeWidth={sw}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${circumference} ${circumference}`}
          animatedProps={animatedProps}
          rotation={-90}
          originX={size / 2}
          originY={size / 2}
        />
      </Svg>
      {children}
    </View>
  );
}
