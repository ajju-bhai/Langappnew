import React from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../design/theme';
import { PressableScale } from './PressableScale';
import { toneColors, type IconBadgeTone } from './IconBadge';

export type CardVariant = 'outlined' | 'elevated' | 'filled';

export interface CardProps {
  variant?: CardVariant;
  /** Inner padding preset. Default 'md' (16). */
  padding?: 'none' | 'sm' | 'md' | 'lg';
  /** Tint the card with the track accent container colour. */
  tone?: 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'info';
  /**
   * Fill the card with any tone's soft container (a status role or a skill family, see `toneColors`). Wins over `tone`.
   * Text on it stays `text`; secondary text should use the tone's ink (`toneColors(theme, tint).fg`).
   */
  tint?: IconBadgeTone;
  onPress?: () => void;
  disabled?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  accessibilityRole?: 'button' | 'link' | 'none';
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
  testID?: string;
}

const PADDING = { none: 0, sm: 12, md: 16, lg: 24 } as const;

export function Card({ variant = 'outlined', padding = 'md', tone = 'default', tint, onPress, disabled, accessibilityLabel, accessibilityHint, accessibilityRole, style, children, testID }: CardProps) {
  const theme = useTheme();
  const { colors } = theme;
  const toneBg = tint
    ? toneColors(theme, tint).bg
    : tone === 'primary' ? colors.primaryContainer : tone === 'success' ? colors.successContainer : tone === 'warning' ? colors.warningContainer : tone === 'danger' ? colors.dangerContainer : tone === 'info' ? colors.infoContainer : null;
  const base: ViewStyle = {
    borderRadius: theme.radius.lg,
    padding: PADDING[padding],
    backgroundColor: toneBg ?? (variant === 'filled' ? colors.surfaceAlt : variant === 'elevated' ? colors.surfaceRaised : colors.surface),
    borderWidth: variant === 'outlined' ? 1 : 0,
    borderColor: toneBg && tint ? toneBg : colors.border,
    ...(variant === 'elevated' ? theme.elevation.e2 : null),
    // Teen and adult: outlined cards get a soft shadow too, so the page reads in layers rather than flat boxes.
    ...(variant === 'outlined' && !theme.isKids && !toneBg ? theme.elevation.e1 : null),
  };
  if (onPress) {
    return (
      <PressableScale
        accessibilityRole={accessibilityRole === 'none' ? undefined : accessibilityRole ?? 'button'}
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={accessibilityHint}
        accessibilityState={{ disabled: !!disabled }}
        disabled={disabled}
        onPress={onPress}
        testID={testID}
        style={[base, style]}
      >
        {children}
      </PressableScale>
    );
  }
  return (
    <View style={[base, style]} testID={testID} accessibilityLabel={accessibilityLabel}>
      {children}
    </View>
  );
}
