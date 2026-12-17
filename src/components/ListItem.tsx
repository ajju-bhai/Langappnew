import React from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../design/theme';
import { Icon, type IconName } from '../icons/Icon';
import { Divider } from './Divider';
import { PressableScale } from './PressableScale';
import { Text } from './Text';

export interface ListItemProps {
  title: string;
  subtitle?: string;
  leadingIcon?: IconName;
  /** Custom leading node (avatar, picture). Wins over leadingIcon. */
  leading?: React.ReactNode;
  /** Custom trailing node. */
  trailing?: React.ReactNode;
  /** Show a trailing chevron (default true when onPress is set and no trailing node). */
  chevron?: boolean;
  onPress?: () => void;
  selected?: boolean;
  disabled?: boolean;
  divider?: boolean;
  accessibilityHint?: string;
  /** Ink for the subtitle, leading icon and chevron when the row sits on a tinted card (from `toneColors`). */
  ink?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function ListItem({ title, subtitle, leadingIcon, leading, trailing, chevron, onPress, selected, disabled, divider, accessibilityHint, ink, style, testID }: ListItemProps) {
  const theme = useTheme();
  const { colors } = theme;
  const showChevron = chevron ?? (!!onPress && !trailing);
  const body = (
    <View style={[{ minHeight: theme.minTarget + 8, flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md, paddingVertical: theme.spacing.md, paddingHorizontal: theme.spacing.base }, style]}>
      {leading ?? (leadingIcon ? <Icon name={leadingIcon} size={24} color={disabled ? colors.disabledText : ink ?? colors.primaryText} /> : null)}
      <View style={{ flex: 1 }}>
        <Text variant="title" color={disabled ? 'disabledText' : 'text'}>
          {title}
        </Text>
        {subtitle ? (
          <Text variant="bodySm" color={ink ?? 'textMuted'}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {trailing}
      {showChevron ? <Icon name="chevron" size={22} color={ink ?? colors.textSubtle} /> : null}
    </View>
  );
  const content = (
    <View style={{ backgroundColor: selected ? colors.primaryContainer : 'transparent' }}>
      {body}
      {divider ? <Divider inset={theme.spacing.base} /> : null}
    </View>
  );
  if (!onPress) return content;
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={subtitle ? `${title}. ${subtitle}` : title}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!disabled, selected: !!selected }}
      disabled={disabled}
      onPress={onPress}
      scaleTo={0.99}
      testID={testID}
    >
      {content}
    </PressableScale>
  );
}
