import React from 'react';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../design/theme';
import type { ColorRoles } from '../design/tokens';
import { ICONS, type IconName } from './names';

export { ICONS, type IconName };

type Glyph = React.ComponentProps<typeof MaterialCommunityIcons>['name'];

export interface IconProps {
  name: IconName;
  size?: number;
  /** A ColorRoles key (e.g. 'primary') or a resolved colour string taken from the theme. Defaults to theme text. */
  color?: keyof ColorRoles | (string & {});
  /** When set the icon is exposed to screen readers with this label; otherwise it is decorative. */
  accessibilityLabel?: string;
}

export function Icon({ name, size = 24, color, accessibilityLabel }: IconProps) {
  const theme = useTheme();
  const resolved = color === undefined ? theme.colors.text : color in theme.colors ? theme.colors[color as keyof ColorRoles] : color;
  const glyph = (ICONS[name] ?? ICONS.help) as Glyph;
  return (
    <MaterialCommunityIcons
      name={glyph}
      size={size}
      color={resolved}
      accessible={!!accessibilityLabel}
      accessibilityLabel={accessibilityLabel}
      accessibilityElementsHidden={!accessibilityLabel}
      importantForAccessibility={accessibilityLabel ? 'yes' : 'no-hide-descendants'}
    />
  );
}
