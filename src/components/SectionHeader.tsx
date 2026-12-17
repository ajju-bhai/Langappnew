import React from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../design/theme';
import { Button } from './Button';
import { Text } from './Text';

export interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
  /** Smaller uppercase overline style. */
  overline?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function SectionHeader({ title, subtitle, actionLabel, onAction, overline, style }: SectionHeaderProps) {
  const theme = useTheme();
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: theme.spacing.md, marginBottom: theme.spacing.md }, style]}>
      <View style={{ flex: 1 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
          {/* A short accent bar in the track colour so section titles carry colour, not just grey type. */}
          {overline ? null : <View style={{ width: 4, alignSelf: 'stretch', minHeight: 16, marginVertical: 3, borderRadius: 2, backgroundColor: theme.colors.primary }} />}
          <Text variant={overline ? 'overline' : 'h3'} color={overline ? 'primaryText' : 'text'} accessibilityRole="header" style={{ flexShrink: 1 }}>
            {title}
          </Text>
        </View>
        {subtitle ? (
          <Text variant="bodySm" color="textMuted">
            {subtitle}
          </Text>
        ) : null}
      </View>
      {actionLabel && onAction ? <Button label={actionLabel} onPress={onAction} variant="ghost" size="sm" /> : null}
    </View>
  );
}
