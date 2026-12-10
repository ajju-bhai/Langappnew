import React from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../design/theme';
import { Icon, type IconName } from '../icons/Icon';
import { Button } from './Button';
import { IconButton } from './IconButton';
import { Text } from './Text';

export type BannerTone = 'info' | 'warning' | 'success' | 'danger';

export interface BannerProps {
  tone?: BannerTone;
  title?: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  onDismiss?: () => void;
  dismissLabel?: string;
  style?: StyleProp<ViewStyle>;
}

const ICON: Record<BannerTone, IconName> = { info: 'info', warning: 'warning', success: 'success', danger: 'error' };

export function Banner({ tone = 'info', title, message, actionLabel, onAction, onDismiss, dismissLabel = 'Dismiss', style }: BannerProps) {
  const theme = useTheme();
  const { colors } = theme;
  const bg = colors[`${tone}Container` as 'infoContainer'];
  const fg = colors[`on${tone[0]!.toUpperCase()}${tone.slice(1)}Container` as 'onInfoContainer'];
  const accent = colors[tone];
  return (
    <View
      accessible={false}
      accessibilityRole={tone === 'warning' || tone === 'danger' ? 'alert' : undefined}
      style={[{ flexDirection: 'row', gap: theme.spacing.md, padding: theme.spacing.base, borderRadius: theme.radius.md, backgroundColor: bg, borderLeftWidth: 4, borderLeftColor: accent }, style]}
    >
      <Icon name={ICON[tone]} size={22} color={fg} />
      <View style={{ flex: 1, gap: theme.spacing.xs }}>
        {title ? (
          <Text variant="title" color={fg}>
            {title}
          </Text>
        ) : null}
        <Text variant="bodySm" color={fg}>
          {message}
        </Text>
        {actionLabel && onAction ? <Button label={actionLabel} onPress={onAction} variant="ghost" size="sm" style={{ marginLeft: -theme.spacing.base }} /> : null}
      </View>
      {onDismiss ? <IconButton icon="close" label={dismissLabel} onPress={onDismiss} size="md" style={{ marginTop: -theme.spacing.sm, marginRight: -theme.spacing.sm }} /> : null}
    </View>
  );
}
