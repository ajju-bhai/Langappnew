import React from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../design/theme';
import { Icon, type IconName } from '../icons/Icon';
import { IconBadge } from './IconBadge';
import { Text } from './Text';

export interface StatTileProps {
  label: string;
  value: string | number;
  unit?: string;
  icon?: IconName;
  tone?: 'primary' | 'success' | 'warning' | 'info' | 'streak' | 'secondary' | 'vocabulary' | 'grammar' | 'listening' | 'speaking' | 'reading' | 'writing';
  style?: StyleProp<ViewStyle>;
}

export function StatTile({ label, value, unit, icon, tone = 'primary', style }: StatTileProps) {
  const theme = useTheme();
  const { colors } = theme;
  if (!theme.isKids) {
    return (
      <View
        accessible
        accessibilityLabel={`${label}: ${value}${unit ? ` ${unit}` : ''}`}
        style={[
          { flex: 1, minWidth: 140, flexDirection: 'row', alignItems: 'center', padding: theme.spacing.md, borderRadius: theme.radius.lg, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, gap: theme.spacing.md, ...theme.elevation.e1 },
          style,
        ]}
      >
        {icon ? <IconBadge icon={icon} tone={tone} size={40} /> : null}
        <View style={{ gap: 0, flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: theme.spacing.xs }}>
            <Text variant="stat">{String(value)}</Text>
            {unit ? (
              <Text variant="bodySm" color="textMuted">
                {unit}
              </Text>
            ) : null}
          </View>
          <Text variant="caption" color="textMuted" numberOfLines={2}>
            {label}
          </Text>
        </View>
      </View>
    );
  }
  const accent = tone === 'streak' ? colors.streak : tone === 'primary' ? colors.primaryText : tone in colors ? colors[tone as 'success'] : colors.primaryText;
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
