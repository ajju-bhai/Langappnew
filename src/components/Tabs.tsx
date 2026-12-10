import React from 'react';
import { ScrollView, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../design/theme';
import { Icon, type IconName } from '../icons/Icon';
import { Badge } from './Badge';
import { PressableScale } from './PressableScale';
import { Text } from './Text';

export interface TabItem {
  key: string;
  label: string;
  icon?: IconName;
  /** Numeric badge, e.g. due reviews. */
  badge?: number;
}

export interface TabsProps {
  items: TabItem[];
  value: string;
  onChange: (key: string) => void;
  /** Horizontally scroll when there are many tabs. Default false (equal widths). */
  scrollable?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** Top tabs with an underline indicator. For switching views inside one screen. */
export function Tabs({ items, value, onChange, scrollable = false, style }: TabsProps) {
  const theme = useTheme();
  const { colors } = theme;
  const row = items.map((it) => {
    const selected = it.key === value;
    const fg = selected ? colors.primaryText : colors.textMuted;
    return (
      <PressableScale
        key={it.key}
        accessibilityRole="tab"
        accessibilityLabel={it.badge ? `${it.label}, ${it.badge}` : it.label}
        accessibilityState={{ selected }}
        onPress={() => onChange(it.key)}
        scaleTo={0.98}
        style={{
          flex: scrollable ? undefined : 1,
          minHeight: theme.minTarget,
          paddingHorizontal: theme.spacing.base,
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'row',
          gap: theme.spacing.xs,
          borderBottomWidth: 3,
          borderBottomColor: selected ? colors.primary : 'transparent',
        }}
      >
        {it.icon ? <Icon name={it.icon} size={18} color={fg} /> : null}
        <Text variant="label" color={fg} style={{ fontFamily: selected ? theme.fonts.bodyBold : theme.fonts.bodyMedium }}>
          {it.label}
        </Text>
        {it.badge ? <Badge count={it.badge} tone="primary" /> : null}
      </PressableScale>
    );
  });
  const container: ViewStyle = { borderBottomWidth: 1, borderBottomColor: colors.border };
  if (scrollable) {
    return (
      <View accessibilityRole="tablist" style={[container, style]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {row}
        </ScrollView>
      </View>
    );
  }
  return (
    <View accessibilityRole="tablist" style={[container, { flexDirection: 'row' }, style]}>
      {row}
    </View>
  );
}
