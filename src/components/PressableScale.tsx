import React from 'react';
import { Pressable, type GestureResponderEvent, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from 'react-native-reanimated';
import { useTheme } from '../design/theme';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export interface PressableScaleProps extends Omit<PressableProps, 'style'> {
  style?: StyleProp<ViewStyle>;
  /** Override the press scale (default theme.motion.pressScale = 0.97). */
  scaleTo?: number;
}

/** Pressable with the shared 0.97 spring press feedback. Skips the animation under reduce-motion. */
export function PressableScale({ style, scaleTo, onPressIn, onPressOut, disabled, ...rest }: PressableScaleProps) {
  const theme = useTheme();
  const reduce = useReducedMotion();
  const scale = useSharedValue(1);
  const target = scaleTo ?? theme.motion.pressScale;
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const handleIn = (e: GestureResponderEvent) => {
    if (!reduce && !disabled) scale.value = withSpring(target, theme.motion.pressSpring);
    onPressIn?.(e);
  };
  const handleOut = (e: GestureResponderEvent) => {
    if (!reduce) scale.value = withSpring(1, theme.motion.pressSpring);
    onPressOut?.(e);
  };

  return (
    <AnimatedPressable
      {...rest}
      disabled={disabled}
      onPressIn={handleIn}
      onPressOut={handleOut}
      style={[style, animated] as StyleProp<ViewStyle>}
    />
  );
}
