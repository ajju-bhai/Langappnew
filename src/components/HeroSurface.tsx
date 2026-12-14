import React, { useId } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { useTheme } from '../design/theme';

export interface HeroSurfaceProps {
  children?: React.ReactNode;
  /** Inner padding. Default 20. */
  padding?: number;
  /** Corner radius. Default theme.radius.xl. Use 0 for a full-bleed band. */
  radius?: number;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  /** Gradient stops to use instead of the track's hero (kids level banners). */
  stops?: readonly [string, string, string];
  /** Scatter a few soft sparkles and dots over the gradient (kids). */
  sparkles?: boolean;
}

/** A four-point sparkle centred on (x, y). */
function sparklePath(x: number, y: number, r: number): string {
  const k = r * 0.28;
  return `M ${x} ${y - r} Q ${x + k} ${y - k} ${x + r} ${y} Q ${x + k} ${y + k} ${x} ${y + r} Q ${x - k} ${y + k} ${x - r} ${y} Q ${x - k} ${y - k} ${x} ${y - r} Z`;
}

/**
 * The track's hero gradient with two soft light blooms, drawn with react-native-svg so it needs no native module.
 * Put text on it with `theme.hero.on` / `theme.hero.onMuted`, and buttons with the `onHero` or `glass` variants.
 */
export function HeroSurface({ children, padding = 20, radius, style, testID, stops, sparkles = false }: HeroSurfaceProps) {
  const theme = useTheme();
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const r = radius ?? theme.radius.xl;
  const [a, b, c] = stops ?? theme.hero.stops;
  return (
    <View testID={testID} style={[{ borderRadius: r, overflow: 'hidden', backgroundColor: b, ...theme.elevation.e3 }, style]}>
      <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" preserveAspectRatio="none" pointerEvents="none">
        <Defs>
          <LinearGradient id={`g${id}`} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={a} />
            <Stop offset="0.55" stopColor={b} />
            <Stop offset="1" stopColor={c} />
          </LinearGradient>
          <RadialGradient id={`r${id}`} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor="#FFFFFF" stopOpacity={0.22} />
            <Stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill={`url(#g${id})`} />
        <Circle cx="92%" cy="8%" r="120" fill={`url(#r${id})`} />
        <Circle cx="4%" cy="100%" r="90" fill={`url(#r${id})`} opacity={0.6} />
        {sparkles ? (
          <>
            <Circle cx="88%" cy="78%" r="34" fill="#FFFFFF" opacity={0.08} />
            <Circle cx="70%" cy="16%" r="5" fill="#FFFFFF" opacity={0.35} />
            <Circle cx="96%" cy="44%" r="3" fill="#FFFFFF" opacity={0.4} />
            <Circle cx="58%" cy="88%" r="4" fill="#FFFFFF" opacity={0.25} />
          </>
        ) : null}
      </Svg>
      {sparkles ? (
        <Svg style={{ position: 'absolute', right: 0, top: 0 }} width={120} height={120} pointerEvents="none">
          <Path d={sparklePath(92, 26, 11)} fill="#FFFFFF" opacity={0.55} />
          <Path d={sparklePath(64, 58, 6)} fill="#FFFFFF" opacity={0.4} />
          <Path d={sparklePath(104, 78, 7)} fill="#FFFFFF" opacity={0.3} />
        </Svg>
      ) : null}
      <View style={{ padding }}>{children}</View>
    </View>
  );
}

/** A small translucent pill for stats on a hero (streak, XP, words). */
export function HeroPill({ children, style }: { children?: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const theme = useTheme();
  return (
    <View
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          gap: 5,
          paddingHorizontal: 10,
          minHeight: 30,
          borderRadius: theme.radius.pill,
          backgroundColor: theme.hero.glass,
          borderWidth: 1,
          borderColor: theme.hero.glassBorder,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}
