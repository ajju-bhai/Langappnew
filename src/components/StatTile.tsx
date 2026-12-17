import React from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../design/theme';
import { Icon, type IconName } from '../icons/Icon';
import { IconBadge, toneColors } from './IconBadge';
import { PressableScale } from './PressableScale';
import { Text } from './Text';

export interface StatTileProps {
  label: string;
  value: string | number;
  unit?: string;
  icon?: IconName;
  tone?: 'primary' | 'success' | 'warning' | 'info' | 'streak' | 'secondary' | 'vocabulary' | 'grammar' | 'listening' | 'speaking' | 'reading' | 'writing';
  style?: StyleProp<ViewStyle>;
  /** Makes the tile a button (e.g. the streak tile opens the streak calendar). */
  onPress?: () => void;
  accessibilityHint?: string;
  testID?: string;
}

/** A plain View, or a PressableScale button when `onPress` is set. */
function TileRoot({ onPress, accessibilityHint, label, style, testID, children }: { onPress?: () => void; accessibilityHint?: string; label: string; style: StyleProp<ViewStyle>; testID?: string; children: React.ReactNode }) {
  if (onPress) {
    return (
      <PressableScale accessibilityRole="button" accessibilityLabel={label} accessibilityHint={accessibilityHint} onPress={onPress} style={style} testID={testID}>
        {children}
      </PressableScale>
    );
  }
  return (
    <View accessible accessibilityLabel={label} style={style} testID={testID}>
      {children}
    </View>
  );
}

export function StatTile({ label, value, unit, icon, tone = 'primary', style, onPress, accessibilityHint, testID }: StatTileProps) {
  const theme = useTheme();
  const { colors } = theme;
  const a11y = `${label}: ${value}${unit ? ` ${unit}` : ''}`;
  const minHeight = onPress ? theme.minTarget : undefined;
  if (!theme.isKids) {
    // Teens and adults: the tile is filled with its tone's container; the unit, label and chevron use the tone's ink.
    const pair = toneColors(theme, tone === 'streak' ? 'warning' : tone);
    return (
      <TileRoot
        onPress={onPress}
        accessibilityHint={accessibilityHint}
        label={a11y}
        testID={testID}
        style={[
          { flex: 1, minWidth: 140, minHeight, flexDirection: 'row', alignItems: 'center', padding: theme.spacing.md, borderRadius: theme.radius.lg, backgroundColor: pair.bg, borderWidth: 1, borderColor: pair.bg, gap: theme.spacing.md },
          style,
        ]}
      >
        {icon ? <IconBadge icon={icon} tone={tone} size={40} onTint /> : null}
        <View style={{ gap: 0, flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: theme.spacing.xs }}>
            <Text variant="stat">{String(value)}</Text>
            {unit ? (
              <Text variant="bodySm" color={pair.fg}>
                {unit}
              </Text>
            ) : null}
          </View>
          <Text variant="caption" color={pair.fg} numberOfLines={2}>
            {label}
          </Text>
        </View>
        {onPress ? <Icon name="chevron" size={20} color={pair.fg} /> : null}
      </TileRoot>
    );
  }
  const accent = tone === 'streak' ? colors.streak : tone === 'primary' ? colors.primaryText : tone in colors ? colors[tone as 'success'] : colors.primaryText;
  return (
    <TileRoot
      onPress={onPress}
      accessibilityHint={accessibilityHint}
      label={a11y}
      testID={testID}
      style={[{ flex: 1, minWidth: 120, minHeight, padding: theme.spacing.base, borderRadius: theme.radius.lg, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, gap: theme.spacing.xs }, style]}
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
    </TileRoot>
  );
}
