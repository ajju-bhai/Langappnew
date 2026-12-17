import React from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../design/theme';
import { Icon, type IconName } from '../icons/Icon';
import { IconBadge, skillToneForIcon, toneColors } from './IconBadge';
import { PressableScale } from './PressableScale';
import { Text } from './Text';

export type LessonState = 'locked' | 'soft_locked' | 'available' | 'current' | 'done';

export interface LessonRowProps {
  title: string;
  /** Skill icon name (grammar, vocabulary, speaking...). */
  skillIcon?: IconName;
  minutes?: number;
  state?: LessonState;
  /** 0..1, shown as a percentage for completed lessons. */
  score?: number;
  /** Extra line, e.g. a skill label. */
  subtitle?: string;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const STATE_LABEL: Record<LessonState, string> = { locked: 'Locked', soft_locked: 'Builds on earlier lessons', available: 'Not started', current: 'Up next', done: 'Completed' };

export function LessonRow({ title, skillIcon = 'book', minutes, state = 'available', score, subtitle, onPress, style, testID }: LessonRowProps) {
  const theme = useTheme();
  const { colors } = theme;
  const locked = state === 'locked';
  const badge = (() => {
    switch (state) {
      case 'done':
        return { bg: colors.successContainer, fg: colors.onSuccessContainer, icon: 'check' as IconName };
      case 'current':
        return { bg: colors.primary, fg: colors.onPrimary, icon: 'play' as IconName };
      case 'locked':
        return { bg: colors.disabledBg, fg: colors.disabledText, icon: 'lock' as IconName };
      case 'soft_locked':
        return { bg: colors.warningContainer, fg: colors.onWarningContainer, icon: 'unlock' as IconName };
      default:
        return { bg: colors.surfaceAlt, fg: colors.primaryText, icon: skillIcon };
    }
  })();
  // Teens and adults: every open row is filled with its skill's colour family; locked rows stay grey, soft-locked amber.
  const tint = theme.isKids
    ? null
    : locked
      ? { bg: colors.disabledBg, fg: colors.disabledText }
      : state === 'soft_locked'
        ? toneColors(theme, 'warning')
        : toneColors(theme, skillToneForIcon(skillIcon) ?? 'primary');
  const meta = [minutes ? `${minutes} min` : null, state === 'done' && typeof score === 'number' ? `${Math.round(score * 100)}%` : null, subtitle ?? null].filter(Boolean).join('  ·  ');
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${STATE_LABEL[state]}${minutes ? `. ${minutes} minutes` : ''}${state === 'done' && typeof score === 'number' ? `. Score ${Math.round(score * 100)} percent` : ''}`}
      accessibilityState={{ disabled: locked }}
      disabled={locked || !onPress}
      onPress={onPress}
      scaleTo={0.985}
      testID={testID}
      style={[
        {
          minHeight: theme.minTarget + 16,
          flexDirection: 'row',
          alignItems: 'center',
          gap: theme.spacing.md,
          padding: theme.spacing.md,
          borderRadius: theme.isKids ? theme.radius.md : theme.radius.lg,
          ...(theme.isKids || state === 'current' || tint ? null : theme.elevation.e1),
          backgroundColor: tint ? tint.bg : state === 'current' ? colors.primaryContainer : colors.surface,
          borderWidth: tint && state === 'current' ? 2 : 1,
          borderColor: tint ? (state === 'current' ? colors.primary : tint.bg) : state === 'current' ? colors.primary : colors.border,
        },
        style,
      ]}
    >
      {!theme.isKids && state === 'available' ? (
        <IconBadge icon={skillIcon} tone={skillToneForIcon(skillIcon) ?? 'primary'} size={44} onTint />
      ) : (
        <View style={{ width: 44, height: 44, borderRadius: theme.isKids ? 22 : 14, backgroundColor: tint && (state === 'done' || state === 'soft_locked') ? colors.surface : badge.bg, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name={badge.icon} size={22} color={badge.fg} />
        </View>
      )}
      <View style={{ flex: 1 }}>
        <Text variant="title" color={locked ? 'disabledText' : 'text'}>
          {title}
        </Text>
        {meta ? (
          <Text variant="caption" color={locked ? 'disabledText' : tint ? tint.fg : 'textMuted'}>
            {meta}
          </Text>
        ) : null}
      </View>
      {!locked ? <Icon name="chevron" size={22} color={tint ? tint.fg : colors.textSubtle} /> : null}
    </PressableScale>
  );
}
