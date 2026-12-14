import React from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../design/theme';
import type { SkillKey } from '../design/tokens';
import { Icon, type IconName } from '../icons/Icon';

export type IconBadgeTone = 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'streak' | SkillKey;

const SKILLS: readonly string[] = ['phonics', 'vocabulary', 'grammar', 'listening', 'speaking', 'reading', 'writing'];

/** Maps a skill icon name (as used by lessons) to its skill colour family, if it is one. */
export function skillToneForIcon(icon: string | undefined): SkillKey | undefined {
  return icon && SKILLS.includes(icon) ? (icon as SkillKey) : undefined;
}

export interface IconBadgeProps {
  icon: IconName;
  tone?: IconBadgeTone;
  /** Outer size in dp. Default 40. */
  size?: number;
  shape?: 'rounded' | 'circle';
  style?: StyleProp<ViewStyle>;
}

/** Icon on a tinted tile. Each skill and status has its own colour family; pairs are contrast-tested in tokens.test. */
export function IconBadge({ icon, tone = 'primary', size = 40, shape = 'rounded', style }: IconBadgeProps) {
  const theme = useTheme();
  const { colors } = theme;
  const pair = (() => {
    if (SKILLS.includes(tone)) return { bg: theme.skills[tone as SkillKey].container, fg: theme.skills[tone as SkillKey].fg };
    switch (tone) {
      case 'secondary':
        return { bg: colors.secondaryContainer, fg: colors.onSecondaryContainer };
      case 'success':
        return { bg: colors.successContainer, fg: colors.onSuccessContainer };
      case 'warning':
        return { bg: colors.warningContainer, fg: colors.onWarningContainer };
      case 'danger':
        return { bg: colors.dangerContainer, fg: colors.onDangerContainer };
      case 'info':
        return { bg: colors.infoContainer, fg: colors.onInfoContainer };
      case 'streak':
        return { bg: colors.warningContainer, fg: colors.warning };
      case 'neutral':
        return { bg: colors.surfaceAlt, fg: colors.textMuted };
      case 'primary':
      default:
        return { bg: colors.primaryContainer, fg: colors.onPrimaryContainer };
    }
  })();
  return (
    <View
      accessible={false}
      style={[
        {
          width: size,
          height: size,
          borderRadius: shape === 'circle' ? size / 2 : Math.round(size * 0.3),
          backgroundColor: pair.bg,
          alignItems: 'center',
          justifyContent: 'center',
        },
        style,
      ]}
    >
      <Icon name={icon} size={Math.round(size * 0.52)} color={pair.fg} />
    </View>
  );
}
