import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import * as Speech from 'expo-speech';
import Animated, { cancelAnimation, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { useTheme } from '../design/theme';
import { Icon } from '../icons/Icon';
import { PressableScale } from './PressableScale';
import { speakWithVoice } from '../speech/voice';

export interface AudioButtonProps {
  /** Text to speak with the device voice. */
  text: string;
  /** BCP-47 language tag. Default en-US. */
  lang?: string;
  /** Speech rate, 1 = normal, 0.6 = slow. */
  rate?: number;
  /** Accessible name. Default "Play audio". */
  label?: string;
  size?: 'md' | 'lg';
  /** Visual style: filled primary circle or tonal. */
  variant?: 'filled' | 'tonal';
  /** Slow variant uses a turtle-like label; just a different default rate and accessible name. */
  slow?: boolean;
  autoPlay?: boolean;
  onStart?: () => void;
  onDone?: () => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function AudioButton({ text, lang = 'en-US', rate, label, size = 'md', variant = 'filled', slow, autoPlay, onStart, onDone, disabled, style }: AudioButtonProps) {
  const theme = useTheme();
  const reduce = useReducedMotion();
  const [speaking, setSpeaking] = useState(false);
  const mounted = useRef(true);
  const pulse = useSharedValue(0);
  const dim = size === 'lg' ? (theme.isKids ? 80 : 64) : Math.max(theme.minTarget, 48);

  const play = useCallback(() => {
    Speech.stop();
    speakWithVoice(text, {
      language: lang,
      rate: rate ?? (slow ? 0.6 : 1),
      onStart: () => {
        if (mounted.current) setSpeaking(true);
        onStart?.();
      },
      onDone: () => {
        if (mounted.current) setSpeaking(false);
        onDone?.();
      },
      onStopped: () => {
        if (mounted.current) setSpeaking(false);
      },
      onError: () => {
        if (mounted.current) setSpeaking(false);
      },
    });
  }, [text, lang, rate, slow, onStart, onDone]);

  const toggle = () => {
    if (speaking) {
      Speech.stop();
      setSpeaking(false);
    } else {
      play();
    }
  };

  useEffect(() => {
    mounted.current = true;
    if (autoPlay) play();
    return () => {
      mounted.current = false;
      Speech.stop();
    };
    // autoPlay is intentionally evaluated only for a new text
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, autoPlay]);

  useEffect(() => {
    if (speaking && !reduce) {
      pulse.value = withRepeat(withTiming(1, { duration: 900 }), -1, false);
    } else {
      cancelAnimation(pulse);
      pulse.value = 0;
    }
  }, [speaking, reduce, pulse]);
  const ring = useAnimatedStyle(() => ({ opacity: speaking ? 0.35 * (1 - pulse.value) + (reduce ? 0.35 : 0) : 0, transform: [{ scale: 1 + pulse.value * 0.45 }] }));

  const filled = variant === 'filled';
  const bg = disabled ? theme.colors.disabledBg : filled ? theme.colors.primary : theme.colors.primaryContainer;
  const fg = disabled ? theme.colors.disabledText : filled ? theme.colors.onPrimary : theme.colors.onPrimaryContainer;

  return (
    <View style={[{ width: dim, height: dim, alignItems: 'center', justifyContent: 'center' }, style]}>
      <Animated.View pointerEvents="none" style={[{ position: 'absolute', width: dim, height: dim, borderRadius: dim / 2, backgroundColor: theme.colors.primary }, ring]} />
      <PressableScale
        accessibilityRole="button"
        accessibilityLabel={label ?? (slow ? 'Play slowly' : 'Play audio')}
        accessibilityState={{ disabled: !!disabled, busy: speaking }}
        disabled={disabled}
        onPress={toggle}
        style={{ width: dim, height: dim, borderRadius: dim / 2, backgroundColor: bg, alignItems: 'center', justifyContent: 'center', ...(filled && !disabled ? theme.elevation.e2 : null) }}
      >
        <Icon name={speaking ? 'stop' : 'volume'} size={dim * 0.48} color={fg} />
      </PressableScale>
    </View>
  );
}
