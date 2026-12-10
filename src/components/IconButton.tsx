import React from 'react';
import { type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../design/theme';
import { Icon, type IconName } from '../icons/Icon';
import { PressableScale } from './PressableScale';

export interface IconButtonProps {
  icon: IconName;
  /** Required: icon-only controls need an accessible name. */
  label: string;
  onPress?: () => void;
  variant?: 'standard' | 'filled' | 'tonal' | 'outlined';
  size?: 'md' | 'lg';
  selected?: boolean;
  disabled?: boolean;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function IconButton({ icon, label, onPress, variant = 'standard', size = 'md', selected = false, disabled = false, accessibilityHint, style, testID }: IconButtonProps) {
  const theme = useTheme();
  const { colors } = theme;
  const box = Math.max(theme.minTarget, size === 'lg' ? 56 : 48) + (theme.isKids && size === 'lg' ? 8 : 0);
  let bg = 'transparent';
  let fg: string = colors.text;
  let border = 'transparent';
  if (variant === 'filled') {
    bg = colors.primary;
    fg = colors.onPrimary;
  } else if (variant === 'tonal') {
    bg = colors.primaryContainer;
    fg = colors.onPrimaryContainer;
  } else if (variant === 'outlined') {
    border = colors.borderStrong;
  }
  if (selected && variant === 'standard') {
    bg = colors.primaryContainer;
    fg = colors.onPrimaryContainer;
  }
  if (disabled) {
    bg = variant === 'standard' || variant === 'outlined' ? 'transparent' : colors.disabledBg;
    fg = colors.disabledText;
  }
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled, selected }}
      disabled={disabled}
      onPress={onPress}
      testID={testID}
      style={[
        { width: box, height: box, borderRadius: box / 2, alignItems: 'center', justifyContent: 'center', backgroundColor: bg, borderWidth: border === 'transparent' ? 0 : 1.5, borderColor: border },
        style,
      ]}
    >
      <Icon name={icon} size={theme.isKids ? 30 : size === 'lg' ? 28 : 24} color={fg} />
    </PressableScale>
  );
}
