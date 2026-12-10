import React, { useEffect } from 'react';
import { type DimensionValue, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { cancelAnimation, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { useTheme } from '../design/theme';

export interface SkeletonProps {
  width?: DimensionValue;
  height?: number;
  /** Fully round (avatar). */
  circle?: boolean;
  radius?: number;
  style?: StyleProp<ViewStyle>;
}

/** Loading placeholder. Pulses gently; static when the OS reduce-motion setting is on. */
export function Skeleton({ width = '100%', height = 16, circle, radius, style }: SkeletonProps) {
  const theme = useTheme();
  const reduce = useReducedMotion();
  const t = useSharedValue(0);
  useEffect(() => {
    if (reduce) {
      cancelAnimation(t);
      t.value = 0;
      return;
    }
    t.value = withRepeat(withTiming(1, { duration: 900 }), -1, true);
    return () => cancelAnimation(t);
  }, [reduce, t]);
  const animated = useAnimatedStyle(() => ({ opacity: 0.6 + t.value * 0.4 }));
  return (
    <Animated.View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[{ width: circle ? height : width, height, borderRadius: circle ? height / 2 : radius ?? theme.radius.sm, backgroundColor: theme.colors.skeleton }, animated, style]}
    />
  );
}
