import React from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../design/theme';
import { Icon, type IconName } from '../icons/Icon';
import { Text } from './Text';

export interface StatTileProps {
  label: string;
  value: string | number;
  unit?: string;
  icon?: IconName;
  tone?: 'primary' | 'success' | 'warning' | 'info' | 'streak';
  style?: StyleProp<ViewStyle>;
}

export function StatTile({ label, value, unit, icon, tone = 'primary', style }: StatTileProps) {
  const theme = useTheme();
  const { colors } = theme;
  const accent = tone === 'streak' ? colors.streak : tone === 'primary' ? colors.primaryText : colors[tone];
  return (
    <View
      accessible
      accessibilityLabel={`${label}: ${value}${unit ? ` ${unit}` : ''}`}
      style={[{ flex: 1, minWidth: 120, padding: theme.spacing.base, borderRadius: theme.radius.lg, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, gap: theme.spacing.xs }, style]}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.xs }}>
        {icon ? <Icon name={icon} size={18} color={accent} /> : null}
        <Text variant="caption" color="textMuted" numberOfLines={1} style={{ flexShrink: 1 }}>
          {label}
        </Text>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: theme.spacing.xs }}>
        <Text variant="stat">{String(value)}</Text>
        {unit ? (
          <Text variant="bodySm" color="textMuted">
            {unit}
          </Text>
        ) : null}
      </View>
    </View>
  );
}
