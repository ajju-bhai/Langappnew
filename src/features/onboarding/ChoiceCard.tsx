import React from 'react';
import { View } from 'react-native';
import { PressableScale, Text } from '@/components';
import { Icon } from '@/icons/Icon';
import { useTheme } from '@/design/theme';

export interface ChoiceCardProps {
  title: string;
  subtitle?: string;
  /** Picture, icon or avatar shown before the text. */
  leading?: React.ReactNode;
  /** radio: one of several answers (shows a check when picked). button: runs an action (shows a chevron). */
  role?: 'radio' | 'button';
  selected?: boolean;
  onPress: () => void;
  /** Small status line under the text, e.g. "5 to 10 min". */
  note?: string;
  testID?: string;
  accessibilityHint?: string;
  style?: React.ComponentProps<typeof PressableScale>['style'];
}

/** Large tappable answer card. Selection is shown with a border, a tint and a check mark, never by colour alone. */
export function ChoiceCard({ title, subtitle, leading, role = 'radio', selected = false, onPress, note, testID, accessibilityHint, style }: ChoiceCardProps) {
  const theme = useTheme();
  const { colors } = theme;
  const picked = role === 'radio' && selected;
  return (
    <PressableScale
      onPress={onPress}
      testID={testID}
      accessibilityRole={role === 'radio' ? 'radio' : 'button'}
      accessibilityLabel={subtitle ? `${title}. ${subtitle}` : title}
      accessibilityHint={accessibilityHint}
      accessibilityState={role === 'radio' ? { selected, checked: selected } : undefined}
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          gap: theme.spacing.base,
          minHeight: Math.max(theme.minTarget, 72),
          padding: theme.spacing.base,
          borderRadius: theme.radius.lg,
          borderWidth: 2,
          borderColor: picked ? colors.primary : colors.borderStrong,
          backgroundColor: picked ? colors.primaryContainer : colors.surface,
        },
        style,
      ]}
    >
      {leading}
      <View style={{ flex: 1, gap: theme.spacing.xxs }}>
        <Text variant="title" color={picked ? 'onPrimaryContainer' : 'text'}>
          {title}
        </Text>
        {subtitle ? (
          <Text variant="bodySm" color={picked ? 'onPrimaryContainer' : 'textMuted'}>
            {subtitle}
          </Text>
        ) : null}
        {note ? (
          <Text variant="caption" color={picked ? 'onPrimaryContainer' : 'textMuted'}>
            {note}
          </Text>
        ) : null}
      </View>
      {role === 'radio' ? (
        <View
          style={{
            width: 28,
            height: 28,
            borderRadius: 14,
            borderWidth: 2,
            borderColor: picked ? colors.primary : colors.borderStrong,
            backgroundColor: picked ? colors.primary : 'transparent',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {picked ? <Icon name="check" size={18} color="onPrimary" /> : null}
        </View>
      ) : (
        <Icon name="chevron" size={24} color="textMuted" />
      )}
    </PressableScale>
  );
}
