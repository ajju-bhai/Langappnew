import React, { useState } from 'react';
import { View, type LayoutChangeEvent } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from 'react-native-reanimated';
import { PressableScale, Text, useTheme } from './ui';
import type { LevelOption } from '../logic/course';

const PAD = 4;

/**
 * Level picker. Same look and sliding indicator as SegmentedControl, but coming_soon levels are greyed
 * and carry a small "Soon" caption so they are recognisable without colour.
 */
export function LevelTabs({ options, value, onChange, soonLabel }: { options: LevelOption[]; value: string; onChange: (id: string) => void; soonLabel: string }) {
  const theme = useTheme();
  const reduce = useReducedMotion();
  const [width, setWidth] = useState(0);
  const count = Math.max(1, options.length);
  const segW = Math.max(0, (width - PAD * 2) / count);
  const index = Math.max(0, options.findIndex((o) => o.value === value));
  const x = useSharedValue(0);
  const first = React.useRef(true);
  React.useEffect(() => {
    const to = index * segW;
    if (first.current || reduce) {
      x.value = to;
      first.current = width === 0;
    } else {
      x.value = withSpring(to, { damping: 20, stiffness: 240 });
    }
  }, [index, segW, reduce, width, x]);
  const indicator = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  const h = theme.minTarget + 8;
  // Teens and adults: the track is the soft primary tint and the picked level a solid primary pill.
  const pro = !theme.isKids;
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel="Level"
      onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}
      style={{ flexDirection: 'row', padding: PAD, borderRadius: theme.radius.md + PAD, backgroundColor: pro ? theme.colors.primaryContainer : theme.colors.surfaceAlt }}
    >
      {width > 0 ? (
        <Animated.View
          pointerEvents="none"
          style={[{ position: 'absolute', top: PAD, left: PAD, width: segW, height: h, borderRadius: theme.radius.md, backgroundColor: pro ? theme.colors.primary : theme.colors.surfaceRaised, ...theme.elevation.e1 }, indicator]}
        />
      ) : null}
      {options.map((o) => {
        const selected = o.value === value;
        return (
          <PressableScale
            key={o.value}
            accessibilityRole="radio"
            accessibilityLabel={o.comingSoon ? `${o.label}, coming soon` : o.label}
            accessibilityState={{ selected, checked: selected }}
            onPress={() => onChange(o.value)}
            scaleTo={0.98}
            style={{ flex: 1, height: h, alignItems: 'center', justifyContent: 'center' }}
          >
            <Text variant="label" color={o.comingSoon && !(pro && selected) ? 'disabledText' : pro ? (selected ? 'onPrimary' : 'onPrimaryContainer') : selected ? 'text' : 'textMuted'} align="center" numberOfLines={1} style={{ fontFamily: selected ? theme.fonts.bodyBold : theme.fonts.bodyMedium }}>
              {o.label}
            </Text>
            {o.comingSoon ? (
              <Text variant="overline" color={pro && selected ? 'onPrimary' : 'disabledText'} numberOfLines={1} style={{ fontSize: 9, lineHeight: 11, letterSpacing: 0.2 }}>
                {soonLabel}
              </Text>
            ) : null}
          </PressableScale>
        );
      })}
    </View>
  );
}
