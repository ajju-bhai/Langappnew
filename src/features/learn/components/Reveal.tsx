import React from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated';

/** Staggered fade-and-rise for cards on first render. Plain View under reduce-motion. */
export function Reveal({ index = 0, children, style }: { index?: number; children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const reduce = useReducedMotion();
  if (reduce) return <View style={style}>{children}</View>;
  return (
    <Animated.View entering={FadeInDown.delay(Math.min(index, 8) * 60).duration(320)} style={style}>
      {children}
    </Animated.View>
  );
}
