import React, { useEffect } from 'react';
import { Pressable, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { Illustration } from '@/ui/illustrations';
import { illustrationLabel } from '@/core';
import { useTheme } from '@/ui/theme';
import { CheckCircle } from './icons';

export type PictureCardState = 'idle' | 'correct' | 'wrong' | 'hint' | 'dim';

interface Props {
  imageId: string;
  state: PictureCardState;
  /** Increment to play the shake animation (used with state 'wrong'). */
  shakeKey?: number;
  size: number;
  disabled?: boolean;
  onPress: () => void;
}

/** Big illustration card with ring states: correct (green ring + check), wrong (shake), hint (pulse). */
export function PictureCard({ imageId, state, shakeKey = 0, size, disabled, onPress }: Props) {
  const t = useTheme();
  const shake = useSharedValue(0);
  const pulse = useSharedValue(1);

  useEffect(() => {
    if (shakeKey > 0) {
      shake.value = withSequence(
        withTiming(-10, { duration: 60 }),
        withTiming(10, { duration: 80 }),
        withTiming(-8, { duration: 80 }),
        withTiming(8, { duration: 80 }),
        withTiming(0, { duration: 60 }),
      );
    }
  }, [shakeKey, shake]);

  useEffect(() => {
    if (state === 'hint') {
      pulse.value = withRepeat(withSequence(withTiming(1.07, { duration: 500, easing: Easing.inOut(Easing.quad) }), withTiming(1, { duration: 500, easing: Easing.inOut(Easing.quad) })), -1, false);
    } else {
      pulse.value = withTiming(1, { duration: 120 });
    }
  }, [state, pulse]);

  const anim = useAnimatedStyle(() => ({ transform: [{ translateX: shake.value }, { scale: pulse.value }] }));

  const ring = state === 'correct' ? t.colors.success : state === 'wrong' ? t.colors.danger : state === 'hint' ? t.colors.primary : t.colors.border;
  const lip = state === 'correct' ? t.colors.successShadow : state === 'wrong' ? '#b91c1c' : state === 'hint' ? t.colors.primaryShadow : '#e7c9a5';

  return (
    <Animated.View style={[{ width: size, height: size + 6, opacity: state === 'dim' ? 0.45 : 1 }, anim]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={illustrationLabel(imageId)}
        accessibilityState={{ selected: state === 'correct', disabled: !!disabled }}
        disabled={disabled}
        onPress={onPress}
        style={{ flex: 1 }}
      >
        {({ pressed }) => (
          <View style={{ flex: 1, borderRadius: t.radius.lg, backgroundColor: lip, paddingBottom: pressed ? 2 : 6, marginTop: pressed ? 4 : 0 }}>
            <View
              style={{
                flex: 1,
                borderRadius: t.radius.lg,
                backgroundColor: t.colors.surface,
                borderWidth: state === 'idle' || state === 'dim' ? 3 : 5,
                borderColor: ring,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Illustration id={imageId} size={size * 0.7} />
              {state === 'correct' ? (
                <View style={{ position: 'absolute', top: 6, right: 6 }}>
                  <CheckCircle size={40} />
                </View>
              ) : null}
            </View>
          </View>
        )}
      </Pressable>
    </Animated.View>
  );
}
