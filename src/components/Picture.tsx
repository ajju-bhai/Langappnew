import React from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../design/theme';
import { pictureTints, type PictureTint } from '../design/tokens';
import { Icon } from '../icons/Icon';
import { Text } from './Text';

/**
 * A picture is either a registered custom SVG illustration or an emoji glyph shown in a tinted rounded tile.
 * This component deliberately knows nothing about src/core: callers resolve a picture id to one of these shapes.
 */
export type PictureSource = { kind: 'svg'; svgId: string } | { kind: 'emoji'; glyph: string; tint?: PictureTint };

export type SvgRenderer = (svgId: string, size: number) => React.ReactNode | null;

let svgRenderer: SvgRenderer | null = null;

/** Register the function that turns an svg id into a react-native-svg element. Returns an unregister function. */
export function registerSvgRenderer(renderer: SvgRenderer | null): () => void {
  svgRenderer = renderer;
  return () => {
    if (svgRenderer === renderer) svgRenderer = null;
  };
}

export interface PictureProps {
  source: PictureSource;
  size?: number;
  /** Spoken description (e.g. the word). When omitted the picture is decorative. */
  label?: string;
  /** Square tile with a rounded background even for SVGs. Default true for emoji. */
  tile?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function Picture({ source, size = 72, label, tile, style }: PictureProps) {
  const theme = useTheme();
  const a11y = label
    ? ({ accessible: true, accessibilityRole: 'image', accessibilityLabel: label } as const)
    : ({ accessible: false, importantForAccessibility: 'no-hide-descendants', accessibilityElementsHidden: true } as const);
  const radius = Math.min(theme.radius.lg, size / 3);

  if (source.kind === 'svg') {
    const node = svgRenderer ? svgRenderer(source.svgId, size) : null;
    if (node) {
      return (
        <View
          {...a11y}
          style={[{ width: size, height: size, alignItems: 'center', justifyContent: 'center', borderRadius: radius, backgroundColor: tile ? theme.colors.surfaceAlt : 'transparent' }, style]}
        >
          {node}
        </View>
      );
    }
    return (
      <View {...a11y} style={[{ width: size, height: size, borderRadius: radius, backgroundColor: theme.colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' }, style]}>
        <Icon name="image" size={size * 0.45} color={theme.colors.textSubtle} />
      </View>
    );
  }

  const bg = pictureTints[source.tint ?? 'violet'][theme.scheme];
  return (
    <View {...a11y} style={[{ width: size, height: size, borderRadius: radius, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }, style]}>
      <Text allowFontScaling={false} style={{ fontSize: size * 0.54, lineHeight: size * 0.7, textAlign: 'center', includeFontPadding: false }}>
        {source.glyph}
      </Text>
    </View>
  );
}
