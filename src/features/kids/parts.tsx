import React from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { Circle, Path } from 'react-native-svg';
import { Text } from '../../components';
import { useTheme } from '../../design/theme';
import type { CandyColor } from '../../design/tokens';
import { Icon, type IconName } from '../../icons/Icon';

/** A chunky pill with a 3D lip, for the star and streak counts in the kids header. */
export function KidsStatPill({ icon, value, label, bg, edge, ink, iconColor, compact = false }: { icon: IconName; value: number | string; label: string; bg: string; edge: string; ink: string; iconColor: string; compact?: boolean }) {
  const theme = useTheme();
  return (
    <View
      accessible
      accessibilityLabel={label}
      style={{ flexDirection: 'row', alignItems: 'center', gap: compact ? 2 : 4, backgroundColor: bg, borderRadius: theme.radius.pill, borderWidth: 2, borderColor: edge, borderBottomWidth: compact ? 3 : 4, paddingHorizontal: compact ? 8 : 12, minHeight: compact ? 34 : 44 }}
    >
      <Icon name={icon} size={compact ? 18 : 24} color={iconColor} />
      <Text variant="label" color={ink} maxFontSizeMultiplier={compact ? 1.1 : undefined}>
        {value}
      </Text>
    </View>
  );
}

/** A round candy-coloured bubble with a thick rim, for unit pictures and section icons. */
export function CandyBubble({ candy, size, children, dim = false, style }: { candy: CandyColor; size: number; children?: React.ReactNode; dim?: boolean; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[{ width: size, height: size, borderRadius: size / 2, backgroundColor: candy.container, borderWidth: 3, borderColor: candy.edge, alignItems: 'center', justifyContent: 'center', opacity: dim ? 0.55 : 1 }, style]}>
      {children}
    </View>
  );
}

/** Small round badge that sits on the corner of a tile (learned, unit done). */
export function CornerBadge({ icon = 'check', size = 26, iconColor, style }: { icon?: IconName; size?: number; iconColor?: string; style?: StyleProp<ViewStyle> }) {
  const theme = useTheme();
  return (
    <View
      pointerEvents="none"
      style={[{ position: 'absolute', width: size, height: size, borderRadius: size / 2, backgroundColor: theme.colors.success, borderWidth: 2, borderColor: theme.colors.surface, alignItems: 'center', justifyContent: 'center' }, style]}
    >
      <Icon name={icon} size={size - 10} color={iconColor ?? theme.colors.onSuccess} />
    </View>
  );
}

/** A four-point sparkle path centred on (x, y). */
export function sparkle(x: number, y: number, r: number): string {
  const k = r * 0.28;
  return `M ${x} ${y - r} Q ${x + k} ${y - k} ${x + r} ${y} Q ${x + k} ${y + k} ${x} ${y + r} Q ${x - k} ${y + k} ${x - r} ${y} Q ${x - k} ${y - k} ${x} ${y - r} Z`;
}

/** A soft cloud made of three circles, drawn inside an existing <Svg>. */
export function Cloud({ x, y, s, fill, opacity = 1 }: { x: number; y: number; s: number; fill: string; opacity?: number }) {
  return (
    <>
      <Circle cx={x - s * 0.9} cy={y + s * 0.2} r={s * 0.7} fill={fill} opacity={opacity} />
      <Circle cx={x} cy={y - s * 0.15} r={s} fill={fill} opacity={opacity} />
      <Circle cx={x + s * 0.95} cy={y + s * 0.25} r={s * 0.65} fill={fill} opacity={opacity} />
    </>
  );
}

/** Decoration beside the map trail: a sparkle, a cloud or a few dots, cycling by index. */
export function Doodle({ kind, x, y, color }: { kind: number; x: number; y: number; color: string }) {
  switch (((kind % 3) + 3) % 3) {
    case 0:
      return (
        <>
          <Path d={sparkle(x, y, 14)} fill={color} />
          <Path d={sparkle(x + 20, y + 18, 7)} fill={color} />
        </>
      );
    case 1:
      return <Cloud x={x} y={y} s={14} fill={color} />;
    default:
      return (
        <>
          <Circle cx={x} cy={y} r={7} fill={color} />
          <Circle cx={x + 18} cy={y - 10} r={4} fill={color} />
          <Circle cx={x + 12} cy={y + 14} r={5} fill={color} />
        </>
      );
  }
}
