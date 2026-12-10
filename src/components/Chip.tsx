import React from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../design/theme';
import { Icon, type IconName } from '../icons/Icon';
import { PressableScale } from './PressableScale';
import { Text } from './Text';

export type ChipTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info';

export interface ChipProps {
  label: string;
  /** filter: toggleable; assist: one-shot action; status: read-only label. */
  variant?: 'filter' | 'assist' | 'status';
  selected?: boolean;
  tone?: ChipTone;
  icon?: IconName;
  onPress?: () => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function Chip({ label, variant = 'filter', selected = false, tone = 'neutral', icon, onPress, disabled, style, testID }: ChipProps) {
  const theme = useTheme();
  const { colors } = theme;
  const toneColors: Record<ChipTone, { bg: string; fg: string }> = {
    neutral: { bg: colors.surfaceAlt, fg: colors.text },
    primary: { bg: colors.primaryContainer, fg: colors.onPrimaryContainer },
    success: { bg: colors.successContainer, fg: colors.onSuccessContainer },
    warning: { bg: colors.warningContainer, fg: colors.onWarningContainer },
    danger: { bg: colors.dangerContainer, fg: colors.onDangerContainer },
    info: { bg: colors.infoContainer, fg: colors.onInfoContainer },
  };
  let bg = variant === 'status' ? toneColors[tone].bg : colors.surface;
  let fg = variant === 'status' ? toneColors[tone].fg : colors.text;
  let border = variant === 'status' ? 'transparent' : colors.borderStrong;
  if (variant === 'filter' && selected) {
    bg = colors.primaryContainer;
    fg = colors.onPrimaryContainer;
    border = colors.primary;
  }
  if (disabled) {
    bg = colors.disabledBg;
    fg = colors.disabledText;
    border = colors.border;
  }
  const height = theme.isKids ? 48 : 36;
  const inner = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.xs, paddingHorizontal: theme.spacing.md }}>
      {variant === 'filter' && selected ? <Icon name="check" size={16} color={fg} /> : icon ? <Icon name={icon} size={16} color={fg} /> : null}
      <Text variant="label" color={fg}>
        {label}
      </Text>
    </View>
  );
  const shape: ViewStyle = { minHeight: height, justifyContent: 'center', alignSelf: 'flex-start', borderRadius: theme.radius.pill, backgroundColor: bg, borderWidth: 1, borderColor: border };
  if (variant === 'status' || !onPress) {
    return (
      <View style={[shape, style]} accessible accessibilityLabel={label} testID={testID}>
        {inner}
      </View>
    );
  }
  return (
    <PressableScale
      accessibilityRole={variant === 'filter' ? 'checkbox' : 'button'}
      accessibilityLabel={label}
      accessibilityState={{ selected, checked: variant === 'filter' ? selected : undefined, disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      hitSlop={{ top: 6, bottom: 6, left: 2, right: 2 }}
      testID={testID}
      style={[shape, style]}
    >
      {inner}
    </PressableScale>
  );
}
