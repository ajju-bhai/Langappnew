import React from 'react';
import { Switch, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../design/theme';
import { Icon, type IconName } from '../icons/Icon';
import { PressableScale } from './PressableScale';
import { Text } from './Text';

export interface SwitchRowProps {
  label: string;
  description?: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  icon?: IconName;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function SwitchRow({ label, description, value, onValueChange, icon, disabled, style, testID }: SwitchRowProps) {
  const theme = useTheme();
  const { colors } = theme;
  return (
    <PressableScale
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityHint={description}
      accessibilityState={{ checked: value, disabled: !!disabled }}
      disabled={disabled}
      onPress={() => onValueChange(!value)}
      scaleTo={0.99}
      testID={testID}
      style={[{ minHeight: theme.minTarget + 8, flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md, paddingVertical: theme.spacing.sm, paddingHorizontal: theme.spacing.base }, style]}
    >
      {icon ? <Icon name={icon} size={24} color={disabled ? colors.disabledText : colors.primaryText} /> : null}
      <View style={{ flex: 1 }}>
        <Text variant="title" color={disabled ? 'disabledText' : 'text'}>
          {label}
        </Text>
        {description ? (
          <Text variant="bodySm" color="textMuted">
            {description}
          </Text>
        ) : null}
      </View>
      <View pointerEvents="none" importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        <Switch
          value={value}
          disabled={disabled}
          trackColor={{ false: colors.borderStrong, true: colors.primary }}
          thumbColor={value ? colors.onPrimary : colors.white}
          ios_backgroundColor={colors.borderStrong}
        />
      </View>
    </PressableScale>
  );
}
