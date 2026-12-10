import React, { useEffect } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { cancelAnimation, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { useTheme } from '../design/theme';
import { Icon } from '../icons/Icon';
import { PressableScale } from './PressableScale';

export interface MicButtonProps {
  /** True while the recogniser is listening. Shows a pulse (static ring under reduce-motion). */
  listening?: boolean;
  /** Microphone unavailable or denied: shows a crossed mic and is not pressable. */
  unavailable?: boolean;
  onPress?: () => void;
  /** Visual size. Default 56dp pro, 72dp kids. */
  size?: number;
  label?: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** Visual only: the speech recogniser lives in src/speech. */
export function MicButton({ listening = false, unavailable = false, onPress, size, label, disabled, style }: MicButtonProps) {
  const theme = useTheme();
  const reduce = useReducedMotion();
  const dim = size ?? (theme.isKids ? 72 : 56);
  const pulse = useSharedValue(0);
  useEffect(() => {
    if (listening && !reduce) {
      pulse.value = withRepeat(withTiming(1, { duration: 1100 }), -1, false);
    } else {
      cancelAnimation(pulse);
      pulse.value = 0;
    }
    return () => cancelAnimation(pulse);
  }, [listening, reduce, pulse]);
  const ring = useAnimatedStyle(() => ({
    opacity: listening ? (reduce ? 0.3 : 0.4 * (1 - pulse.value)) : 0,
    transform: [{ scale: reduce ? 1.25 : 1 + pulse.value * 0.7 }],
  }));
  const off = unavailable || disabled;
  const bg = off ? theme.colors.disabledBg : listening ? theme.colors.danger : theme.colors.primary;
  const fg = off ? theme.colors.disabledText : listening ? theme.colors.onDanger : theme.colors.onPrimary;
  const outer = dim * 1.8;
  return (
    <View style={[{ width: outer, height: outer, alignItems: 'center', justifyContent: 'center' }, style]}>
      <Animated.View pointerEvents="none" style={[{ position: 'absolute', width: dim, height: dim, borderRadius: dim / 2, backgroundColor: listening ? theme.colors.danger : theme.colors.primary }, ring]} />
      <PressableScale
        accessibilityRole="button"
        accessibilityLabel={label ?? (unavailable ? 'Microphone unavailable' : listening ? 'Stop listening' : 'Start speaking')}
        accessibilityState={{ disabled: !!off, busy: listening }}
        disabled={off}
        onPress={onPress}
        style={{ width: dim, height: dim, borderRadius: dim / 2, backgroundColor: bg, alignItems: 'center', justifyContent: 'center', ...(off ? null : theme.elevation.e3) }}
      >
        <Icon name={unavailable ? 'mic-off' : listening ? 'stop' : 'mic'} size={dim * 0.46} color={fg} />
      </PressableScale>
    </View>
  );
}
