import React from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../theme';

interface Props {
  /** 0..1 */
  value: number;
  height?: number;
  color?: string;
  style?: StyleProp<ViewStyle>;
}

export function ProgressBar({ value, height, color, style }: Props) {
  const t = useTheme();
  const h = height ?? (t.name === 'kids' ? 18 : 8);
  const pct = Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0));
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(pct * 100) }}
      style={[{ height: h, borderRadius: h / 2, backgroundColor: t.colors.border, overflow: 'hidden' }, style]}
    >
      <View style={{ width: `${pct * 100}%`, height: '100%', borderRadius: h / 2, backgroundColor: color ?? t.colors.success }} />
    </View>
  );
}
