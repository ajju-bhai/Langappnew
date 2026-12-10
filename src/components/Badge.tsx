import React from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../design/theme';
import { Text } from './Text';
import type { ChipTone } from './Chip';

export interface BadgeProps {
  /** Numeric count (shows 99+ above 99). */
  count?: number;
  /** Text label (e.g. "New", "Tested out"). Ignored when count is set. */
  label?: string;
  /** Dot only. */
  dot?: boolean;
  tone?: ChipTone | 'solid';
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

export function Badge({ count, label, dot, tone = 'solid', accessibilityLabel, style }: BadgeProps) {
  const { colors, radius } = useTheme();
  const map: Record<NonNullable<BadgeProps['tone']>, { bg: string; fg: string }> = {
    solid: { bg: colors.danger, fg: colors.onDanger },
    neutral: { bg: colors.surfaceAlt, fg: colors.text },
    primary: { bg: colors.primary, fg: colors.onPrimary },
    success: { bg: colors.successContainer, fg: colors.onSuccessContainer },
    warning: { bg: colors.warningContainer, fg: colors.onWarningContainer },
    danger: { bg: colors.dangerContainer, fg: colors.onDangerContainer },
    info: { bg: colors.infoContainer, fg: colors.onInfoContainer },
  };
  const c = map[tone];
  if (dot) {
    return <View accessibilityLabel={accessibilityLabel} style={[{ width: 10, height: 10, borderRadius: 5, backgroundColor: c.bg }, style]} />;
  }
  const text = count !== undefined ? (count > 99 ? '99+' : String(count)) : label ?? '';
  if (!text) return null;
  return (
    <View
      accessible
      accessibilityLabel={accessibilityLabel ?? (count !== undefined ? `${count}` : text)}
      style={[{ minWidth: 22, height: 22, paddingHorizontal: 7, borderRadius: radius.pill, backgroundColor: c.bg, alignItems: 'center', justifyContent: 'center', alignSelf: 'flex-start' }, style]}
    >
      <Text variant="caption" color={c.fg} style={{ fontSize: 12, lineHeight: 16 }}>
        {text}
      </Text>
    </View>
  );
}
