import React, { useEffect } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { useTheme } from '@/ui/theme';
import { StarRow } from '@/ui/components';
import { CheckIcon, LockIcon, PlayIcon } from './icons';

export type NodeState = 'done' | 'current' | 'open' | 'locked';

interface Props {
  state: NodeState;
  title: string;
  stars?: number;
  onPress: () => void;
}

export const NODE_SIZE: Record<NodeState, number> = { done: 72, open: 76, current: 100, locked: 64 };

function Pulse() {
  const s = useSharedValue(0);
  useEffect(() => {
    s.value = withRepeat(withTiming(1, { duration: 1300, easing: Easing.out(Easing.quad) }), -1, false);
  }, [s]);
  const ring = useAnimatedStyle(() => ({ opacity: 0.55 * (1 - s.value), transform: [{ scale: 1 + s.value * 0.55 }] }));
  return <Animated.View pointerEvents="none" style={[{ position: 'absolute', width: 100, height: 100, borderRadius: 50, backgroundColor: '#fdba74' }, ring]} />;
}

/** One lesson circle on the adventure path. Current node bounces + radiates a ring. */
export function PathNode({ state, title, stars = 0, onPress }: Props) {
  const t = useTheme();
  const size = NODE_SIZE[state];
  const bounce = useSharedValue(1);
  useEffect(() => {
    if (state === 'current') {
      bounce.value = withRepeat(withSequence(withTiming(1.08, { duration: 650, easing: Easing.inOut(Easing.quad) }), withTiming(1, { duration: 650, easing: Easing.inOut(Easing.quad) })), -1, false);
    } else {
      bounce.value = 1;
    }
  }, [state, bounce]);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: bounce.value }] }));

  const palette =
    state === 'done'
      ? { face: t.colors.success, lip: t.colors.successShadow }
      : state === 'locked'
        ? { face: '#d6d3d1', lip: '#a8a29e' }
        : { face: t.colors.primary, lip: t.colors.primaryShadow };
  const label =
    state === 'locked' ? `${title}, locked` : state === 'done' ? `${title}, finished with ${stars} stars` : `${title}, play`;

  return (
    <View style={{ width: size, alignItems: 'center', justifyContent: 'center' }}>
      {state === 'current' ? <Pulse /> : null}
      <Animated.View style={[{ width: size, height: size + 8 }, style]}>
        <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: state === 'locked' }} onPress={onPress} style={{ flex: 1 }}>
          {({ pressed }) => (
            <View style={{ flex: 1, borderRadius: size / 2 + 4, backgroundColor: palette.lip, paddingBottom: pressed ? 3 : 8, marginTop: pressed ? 5 : 0 }}>
              <View style={{ flex: 1, borderRadius: size / 2, backgroundColor: palette.face, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: 'rgba(255,255,255,0.55)' }}>
                {state === 'done' ? <CheckIcon size={size * 0.5} /> : null}
                {state === 'locked' ? <LockIcon size={size * 0.46} /> : null}
                {state === 'current' || state === 'open' ? <PlayIcon size={size * 0.5} /> : null}
              </View>
            </View>
          )}
        </Pressable>
      </Animated.View>
      {state === 'done' ? (
        <View style={{ position: 'absolute', bottom: -22 }}>
          <StarRow stars={stars} size={18} />
        </View>
      ) : null}
    </View>
  );
}

interface BubbleProps {
  text: string;
  width: number;
  /** Which side of the bubble the node is on, so the tail points at it. */
  tail: 'left' | 'right';
}

/** Speech bubble naming the current lesson. */
export function SpeechBubble({ text, width, tail }: BubbleProps) {
  const t = useTheme();
  return (
    <View
      pointerEvents="none"
      style={{ width, backgroundColor: t.colors.surface, borderRadius: t.radius.md, borderWidth: 3, borderColor: t.colors.primary, paddingVertical: 8, paddingHorizontal: 12 }}
    >
      <Text numberOfLines={3} style={{ fontFamily: t.fonts.headingBold, fontSize: 18, color: t.colors.ink, textAlign: 'center' }}>
        {text}
      </Text>
      <View
        style={{
          position: 'absolute',
          top: '50%',
          marginTop: -7,
          [tail === 'left' ? 'left' : 'right']: -9,
          width: 14,
          height: 14,
          backgroundColor: t.colors.surface,
          borderColor: t.colors.primary,
          borderLeftWidth: tail === 'left' ? 3 : 0,
          borderBottomWidth: tail === 'left' ? 3 : 0,
          borderRightWidth: tail === 'right' ? 3 : 0,
          borderTopWidth: tail === 'right' ? 3 : 0,
          transform: [{ rotate: '45deg' }],
        }}
      />
    </View>
  );
}
