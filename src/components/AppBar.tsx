import React, { useState } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { Extrapolation, interpolate, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../design/theme';
import { IconButton } from './IconButton';
import { Text } from './Text';

export interface AppBarProps {
  title: string;
  subtitle?: string;
  /** 'large' shows a big title under the bar that collapses into the bar as the screen scrolls. */
  variant?: 'small' | 'large';
  onBack?: () => void;
  backLabel?: string;
  /** Right-aligned actions, typically IconButtons. */
  actions?: React.ReactNode;
  /** Pass the Screen's scrollY to collapse a large title. */
  scrollY?: SharedValue<number>;
  /** Add the top safe-area inset (only needed outside <Screen>). */
  safeTop?: boolean;
  transparent?: boolean;
  style?: StyleProp<ViewStyle>;
}

const BAR_H = 56;

export function AppBar({ title, subtitle, variant = 'small', onBack, backLabel = 'Back', actions, scrollY, safeTop, transparent, style }: AppBarProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const large = variant === 'large';
  const [measured, setMeasured] = useState(0);
  const minLargeH = theme.type.h1.lineHeight + (subtitle ? theme.type.bodySm.lineHeight : 0) + theme.spacing.md * 2;
  // The large title wraps to two lines on narrow phones: use the real height of the text, never a fixed one.
  const largeH = Math.max(minLargeH, measured);

  const smallTitle = useAnimatedStyle(() => ({
    opacity: !large ? 1 : scrollY ? interpolate(scrollY.value, [largeH * 0.4, largeH * 0.9], [0, 1], Extrapolation.CLAMP) : 0,
  }));
  const largeBlock = useAnimatedStyle(() =>
    scrollY
      ? {
          height: interpolate(scrollY.value, [0, largeH], [largeH, 0], Extrapolation.CLAMP),
          opacity: interpolate(scrollY.value, [0, largeH * 0.6], [1, 0], Extrapolation.CLAMP),
        }
      : { height: largeH, opacity: 1 },
  );
  const hairline = useAnimatedStyle(() => ({ opacity: transparent ? (scrollY ? interpolate(scrollY.value, [0, 8], [0, 1], Extrapolation.CLAMP) : large ? 0 : 1) : 1 }));

  return (
    <View style={[{ paddingTop: safeTop ? insets.top : 0, backgroundColor: transparent ? 'transparent' : theme.colors.bar }, style]}>
      <View style={{ height: BAR_H + (theme.isKids ? 8 : 0), flexDirection: 'row', alignItems: 'center', paddingHorizontal: theme.spacing.sm, gap: theme.spacing.xs }}>
        {onBack ? <IconButton icon="back" label={backLabel} onPress={onBack} /> : <View style={{ width: theme.spacing.md }} />}
        <Animated.View style={[{ flex: 1 }, smallTitle]}>
          <Text variant="title" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} accessibilityRole={large ? undefined : 'header'}>
            {title}
          </Text>
          {!large && subtitle ? (
            <Text variant="caption" color="textMuted" numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </Animated.View>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>{actions}</View>
      </View>
      {large ? (
        <Animated.View style={[{ overflow: 'hidden' }, scrollY ? largeBlock : null]}>
          <View
            onLayout={(e) => {
              const h = Math.ceil(e.nativeEvent.layout.height);
              if (Math.abs(h - measured) > 1) setMeasured(h);
            }}
            style={{ paddingHorizontal: theme.layout.gutter, paddingVertical: theme.spacing.md, gap: theme.spacing.xxs, justifyContent: 'center' }}
          >
            <Text variant={theme.isKids ? 'display' : 'h1'} accessibilityRole="header">
              {title}
            </Text>
            {subtitle ? (
              <Text variant="bodySm" color="textMuted">
                {subtitle}
              </Text>
            ) : null}
          </View>
        </Animated.View>
      ) : null}
      <Animated.View pointerEvents="none" style={[{ height: 1, backgroundColor: theme.colors.border }, hairline]} />
    </View>
  );
}
