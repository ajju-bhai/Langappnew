import React from 'react';
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useTheme } from '../design/theme';
import type { ColorRoles } from '../design/tokens';
import { ICONS, type IconName } from './names';
import { MDI_PATHS } from './mdiPaths';

export { ICONS, type IconName };

export interface IconProps {
  name: IconName;
  size?: number;
  /** A ColorRoles key (e.g. 'primary') or a resolved colour string taken from the theme. Defaults to theme text. */
  color?: keyof ColorRoles | (string & {});
  /** When set the icon is exposed to screen readers with this label; otherwise it is decorative. */
  accessibilityLabel?: string;
}

/**
 * Draws the Material Design icon as an SVG path. This deliberately does not use an icon font:
 * font glyphs rendered blank in the release APK, SVG paths do not depend on any font loading.
 */
export function Icon({ name, size = 24, color, accessibilityLabel }: IconProps) {
  const theme = useTheme();
  const resolved = color === undefined ? theme.colors.text : color in theme.colors ? theme.colors[color as keyof ColorRoles] : color;
  const glyph = ICONS[name] ?? ICONS.help;
  const d = MDI_PATHS[glyph] ?? MDI_PATHS[ICONS.help]!;
  return (
    <View
      accessible={!!accessibilityLabel}
      accessibilityLabel={accessibilityLabel}
      accessibilityElementsHidden={!accessibilityLabel}
      importantForAccessibility={accessibilityLabel ? 'yes' : 'no-hide-descendants'}
      style={{ width: size, height: size }}
    >
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Path d={d} fill={resolved} />
      </Svg>
    </View>
  );
}
