import React from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../design/theme';
import { Icon, type IconName } from '../icons/Icon';
import { Button } from './Button';
import { Text } from './Text';

export interface EmptyStateProps {
  icon?: IconName;
  /** Custom artwork instead of the icon. */
  illustration?: React.ReactNode;
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function EmptyState({ icon = 'sparkles', illustration, title, message, actionLabel, onAction, style }: EmptyStateProps) {
  const theme = useTheme();
  return (
    <View accessible accessibilityLabel={message ? `${title}. ${message}` : title} style={[{ alignItems: 'center', padding: theme.spacing.xxl, gap: theme.spacing.md }, style]}>
      {illustration ?? (
        <View style={{ width: 88, height: 88, borderRadius: 44, backgroundColor: theme.colors.primaryContainer, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name={icon} size={40} color={theme.colors.onPrimaryContainer} />
        </View>
      )}
      <Text variant="h2" align="center" accessibilityRole="header">
        {title}
      </Text>
      {message ? (
        <Text variant="body" color="textMuted" align="center" style={{ maxWidth: 360 }}>
          {message}
        </Text>
      ) : null}
      {actionLabel && onAction ? <Button label={actionLabel} onPress={onAction} style={{ marginTop: theme.spacing.sm }} /> : null}
    </View>
  );
}
