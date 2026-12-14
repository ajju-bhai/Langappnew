import React, { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { Text, useTheme } from './ui';
import type { ChartBar } from '../logic/chart';

const CHART_H = 120;

function Bar({ bar, index }: { bar: ChartBar; index: number }) {
  const theme = useTheme();
  const reduce = useReducedMotion();
  const target = bar.value > 0 ? Math.round(bar.ratio * CHART_H) : 4;
  const h = useSharedValue(reduce ? target : 0);
  useEffect(() => {
    h.value = reduce ? target : withDelay(index * 50, withTiming(target, { duration: theme.motion.duration.slow }));
  }, [target, reduce, index, h, theme.motion.duration.slow]);
  const style = useAnimatedStyle(() => ({ height: h.value }));
  return (
    <View accessible accessibilityLabel={bar.a11y} style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end', height: CHART_H + 40 }}>
      <Text variant="caption" color={bar.value > 0 ? 'text' : 'textSubtle'} style={{ marginBottom: 4, fontSize: 11, lineHeight: 14 }} numberOfLines={1}>
        {bar.value > 0 ? String(bar.value) : ''}
      </Text>
      <Animated.View
        style={[
          { width: '62%', maxWidth: 28, borderTopLeftRadius: theme.radius.sm, borderTopRightRadius: theme.radius.sm, borderBottomLeftRadius: 2, borderBottomRightRadius: 2, backgroundColor: bar.isToday || !theme.isKids ? theme.colors.primary : theme.colors.borderStrong, opacity: bar.isToday || theme.isKids ? 1 : 0.38 },
          style,
        ]}
      />
      <View style={{ marginTop: 6, alignItems: 'center', minHeight: 30 }}>
        <Text variant="caption" color={bar.isToday ? 'primaryText' : 'textMuted'} style={{ fontFamily: bar.isToday ? theme.fonts.bodyBold : theme.fonts.body }} numberOfLines={1}>
          {bar.isToday ? 'Today' : bar.initial}
        </Text>
        {bar.isToday ? <View style={{ marginTop: 2, width: 16, height: 3, borderRadius: 2, backgroundColor: theme.colors.primary }} /> : null}
      </View>
    </View>
  );
}

/** 7 bars from the real per-day activity. Today is the accent bar and is also labelled "Today" (not colour only). */
export function ActivityChart({ bars, summary }: { bars: ChartBar[]; summary: string }) {
  const theme = useTheme();
  return (
    <View accessible={false} accessibilityLabel={summary}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: theme.spacing.xs }}>
        {bars.map((b, i) => (
          <Bar key={b.day} bar={b} index={i} />
        ))}
      </View>
    </View>
  );
}
