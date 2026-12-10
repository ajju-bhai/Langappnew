import React from 'react';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../design/theme';
import type { ColorRoles } from '../design/tokens';

/**
 * Semantic icon names -> MaterialCommunityIcons glyphs. UI code only ever uses the semantic name,
 * so the underlying icon set can be swapped in one place.
 */
export const ICONS = {
  home: 'home-variant',
  book: 'book-open-variant',
  mic: 'microphone',
  'mic-off': 'microphone-off',
  pencil: 'pencil',
  edit: 'square-edit-outline',
  headphones: 'headphones',
  trophy: 'trophy',
  lock: 'lock',
  unlock: 'lock-open-variant',
  check: 'check',
  'check-circle': 'check-circle',
  circle: 'circle-outline',
  close: 'close',
  'close-circle': 'close-circle',
  back: 'arrow-left',
  forward: 'arrow-right',
  chevron: 'chevron-right',
  'chevron-left': 'chevron-left',
  'chevron-down': 'chevron-down',
  'chevron-up': 'chevron-up',
  play: 'play',
  pause: 'pause',
  stop: 'stop',
  volume: 'volume-high',
  'volume-off': 'volume-off',
  star: 'star',
  'star-outline': 'star-outline',
  flame: 'fire',
  settings: 'cog',
  user: 'account',
  users: 'account-group',
  chart: 'chart-bar',
  calendar: 'calendar-month',
  clock: 'clock-outline',
  timer: 'timer-outline',
  info: 'information',
  warning: 'alert',
  error: 'alert-circle',
  success: 'check-circle',
  help: 'help-circle-outline',
  search: 'magnify',
  filter: 'filter-variant',
  refresh: 'refresh',
  repeat: 'repeat',
  skip: 'skip-next',
  flag: 'flag',
  sparkles: 'creation',
  bulb: 'lightbulb-on-outline',
  essay: 'file-document-edit-outline',
  grammar: 'format-letter-case',
  vocabulary: 'card-text-outline',
  speaking: 'account-voice',
  listening: 'ear-hearing',
  reading: 'book-open-page-variant',
  writing: 'draw',
  phonics: 'alphabet-latin',
  sticker: 'sticker-emoji',
  parent: 'shield-account',
  map: 'map-marker-path',
  gift: 'gift',
  eye: 'eye',
  'eye-off': 'eye-off',
  plus: 'plus',
  minus: 'minus',
  trash: 'trash-can-outline',
  share: 'share-variant',
  download: 'download',
  sun: 'white-balance-sunny',
  moon: 'weather-night',
  'text-size': 'format-size',
  shield: 'shield-check',
  target: 'target',
  school: 'school',
  heart: 'heart',
  bell: 'bell-outline',
  menu: 'menu',
  more: 'dots-vertical',
  logout: 'logout',
  image: 'image-outline',
  translate: 'translate',
  swap: 'swap-horizontal',
  rocket: 'rocket-launch',
  medal: 'medal',
  list: 'format-list-bulleted',
  cards: 'cards-outline',
  'arrow-up': 'arrow-up',
  'arrow-down': 'arrow-down',
} as const;

export type IconName = keyof typeof ICONS;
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
