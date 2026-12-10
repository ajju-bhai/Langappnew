import React, { useState } from 'react';
import { View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { useTheme } from '../design/theme';
import { PressableScale } from './PressableScale';
import { Text } from './Text';

export interface SegmentOption<T extends string = string> {
  value: T;
  label: string;
}

export interface SegmentedControlProps<T extends string = string> {
  options: SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  /** Accessible name of the group, e.g. "Level". */
  label?: string;
  style?: StyleProp<ViewStyle>;
}

const PAD = 4;

export function SegmentedControl<T extends string = string>({ options, value, onChange, label, style }: SegmentedControlProps<T>) {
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
  const onLayout = (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width);
  const h = theme.minTarget;

  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      onLayout={onLayout}
      style={[{ flexDirection: 'row', padding: PAD, borderRadius: theme.radius.md + PAD, backgroundColor: theme.colors.surfaceAlt }, style]}
    >
      {width > 0 ? (
        <Animated.View
          pointerEvents="none"
          style={[{ position: 'absolute', top: PAD, left: PAD, width: segW, height: h, borderRadius: theme.radius.md, backgroundColor: theme.colors.surfaceRaised, ...theme.elevation.e1 }, indicator]}
        />
      ) : null}
      {options.map((o) => {
        const selected = o.value === value;
        return (
          <PressableScale
            key={o.value}
            accessibilityRole="radio"
            accessibilityLabel={o.label}
            accessibilityState={{ selected, checked: selected }}
            onPress={() => onChange(o.value)}
            scaleTo={0.98}
            style={{ flex: 1, height: h, alignItems: 'center', justifyContent: 'center', paddingHorizontal: theme.spacing.sm }}
          >
            <Text variant="label" color={selected ? 'text' : 'textMuted'} align="center" numberOfLines={1} style={{ fontFamily: selected ? theme.fonts.bodyBold : theme.fonts.bodyMedium }}>
              {o.label}
            </Text>
          </PressableScale>
        );
      })}
    </View>
  );
}
