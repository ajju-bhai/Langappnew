import React, { useEffect } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { cancelAnimation, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { useTheme } from '../design/theme';
import { Icon } from '../icons/Icon';
import { Text } from './Text';

export interface StreakFlameProps {
  days: number;
  /** True when today's goal is already met (flame is lit and gently flickers). */
  lit?: boolean;
  size?: 'sm' | 'md' | 'lg';
  style?: StyleProp<ViewStyle>;
}

const ICON = { sm: 20, md: 28, lg: 44 } as const;

export function StreakFlame({ days, lit = true, size = 'md', style }: StreakFlameProps) {
  const theme = useTheme();
  const reduce = useReducedMotion();
  const s = useSharedValue(1);
  useEffect(() => {
    if (lit && !reduce) {
      s.value = withRepeat(withSequence(withTiming(1.08, { duration: 700 }), withTiming(1, { duration: 700 })), -1, false);
    } else {
      cancelAnimation(s);
      s.value = 1;
    }
    return () => cancelAnimation(s);
  }, [lit, reduce, s]);
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
  const color = lit ? theme.colors.streak : theme.colors.textSubtle;
  return (
    <View
      accessible
      accessibilityLabel={`${days} day streak${lit ? '' : ', not yet continued today'}`}
      style={[{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.xs }, style]}
    >
      <Animated.View style={anim}>
        <Icon name="flame" size={ICON[size]} color={color} />
      </Animated.View>
      <Text variant={size === 'lg' ? 'statLg' : size === 'md' ? 'stat' : 'statSm'} color={lit ? 'text' : 'textMuted'}>
        {String(days)}
      </Text>
    </View>
  );
}
