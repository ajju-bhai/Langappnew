import React, { useEffect } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { useTheme } from '../design/theme';
import type { ChipTone } from './Chip';

export interface ProgressBarProps {
  /** 0..1 */
  value: number;
  tone?: Exclude<ChipTone, 'neutral'> | 'secondary';
  height?: number;
  /** Explicit fill colour from the theme (e.g. a skill colour). Wins over `tone`. */
  color?: string;
  /** Track colour behind the fill. Default surfaceAlt. */
  trackColor?: string;
  /** Accessible name, e.g. "Unit progress". A percentage value is announced automatically. */
  label?: string;
  style?: StyleProp<ViewStyle>;
}

export function ProgressBar({ value, tone = 'primary', height, color, trackColor, label, style }: ProgressBarProps) {
  const theme = useTheme();
  const reduce = useReducedMotion();
  const clamped = Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0));
  const w = useSharedValue(clamped);
  useEffect(() => {
    w.value = reduce ? clamped : withTiming(clamped, { duration: theme.motion.duration.slow });
  }, [clamped, reduce, theme.motion.duration.slow, w]);
  const fillStyle = useAnimatedStyle(() => ({ width: `${w.value * 100}%` }));
  const h = height ?? (theme.isKids ? 16 : 8);
  const fill = color ?? (tone === 'secondary' ? theme.colors.secondary : theme.colors[tone]);
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clamped * 100) }}
      style={[{ height: h, borderRadius: h / 2, backgroundColor: trackColor ?? theme.colors.surfaceAlt, overflow: 'hidden' }, style]}
    >
      <Animated.View style={[{ height: h, borderRadius: h / 2, backgroundColor: fill }, fillStyle]} />
    </View>
  );
}
