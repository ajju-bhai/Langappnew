import React from 'react';
import { ActivityIndicator, Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { useTheme } from '../design/theme';
import { Icon, type IconName } from '../icons/Icon';
import { PressableScale } from './PressableScale';
import { Text } from './Text';

/** `onHero` and `glass` are for buttons that sit on a HeroSurface gradient (teen and adult only). */
export type ButtonVariant = 'primary' | 'secondary' | 'tonal' | 'ghost' | 'danger' | 'onHero' | 'glass';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  disabled?: boolean;
  icon?: IconName;
  iconRight?: IconName;
  /** Stretch to the container width. */
  fullWidth?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const PRO_HEIGHT: Record<ButtonSize, number> = { sm: 40, md: 48, lg: 56 };
const KIDS_HEIGHT: Record<ButtonSize, number> = { sm: 64, md: 64, lg: 76 };
const EDGE = 6;

function useButtonColors(variant: ButtonVariant, disabled: boolean) {
  const { colors, hero } = useTheme();
  if (disabled) return { bg: colors.disabledBg, fg: colors.disabledText, border: colors.border, edge: colors.border };
  switch (variant) {
    case 'primary':
      return { bg: colors.primary, fg: colors.onPrimary, border: 'transparent', edge: colors.primaryPressed };
    case 'danger':
      return { bg: colors.danger, fg: colors.onDanger, border: 'transparent', edge: colors.onDangerContainer };
    case 'tonal':
      return { bg: colors.primaryContainer, fg: colors.onPrimaryContainer, border: 'transparent', edge: colors.primary };
    case 'onHero':
      return { bg: hero.on, fg: hero.stops[1], border: 'transparent', edge: hero.stops[0] };
    case 'glass':
      return { bg: hero.glass, fg: hero.on, border: hero.glassBorder, edge: hero.glassBorder };
    case 'ghost':
      return { bg: 'transparent', fg: colors.primaryText, border: 'transparent', edge: 'transparent' };
    case 'secondary':
    default:
      return { bg: colors.surface, fg: colors.text, border: colors.borderStrong, edge: colors.borderStrong };
  }
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon,
  iconRight,
  fullWidth = false,
  accessibilityLabel,
  accessibilityHint,
  style,
  testID,
}: ButtonProps) {
  const theme = useTheme();
  const reduce = useReducedMotion();
  const inactive = disabled || loading;
  const c = useButtonColors(variant, disabled);
  const kids = theme.isKids;
  const height = (kids ? KIDS_HEIGHT : PRO_HEIGHT)[size];
  const iconSize = size === 'lg' ? 26 : size === 'sm' ? 18 : 22;
  const textRole = kids ? (size === 'lg' ? 'h3' : 'label') : size === 'sm' ? 'label' : 'title';
  const use3d = kids && variant !== 'ghost';
  const pressed = useSharedValue(0);
  const faceStyle = useAnimatedStyle(() => ({ transform: [{ translateY: pressed.value * (EDGE - 2) }] }));

  const content = (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: theme.spacing.sm, paddingHorizontal: size === 'sm' ? theme.spacing.base : theme.spacing.xl }}>
      {loading ? (
        <ActivityIndicator color={c.fg} />
      ) : icon ? (
        <Icon name={icon} size={iconSize} color={c.fg} />
      ) : null}
      <Text variant={textRole} color={c.fg} numberOfLines={2} style={{ flexShrink: 1, textAlign: 'center' }}>
        {label}
      </Text>
      {iconRight && !loading ? <Icon name={iconRight} size={iconSize} color={c.fg} /> : null}
    </View>
  );

  const a11y = {
    accessibilityRole: 'button' as const,
    accessibilityLabel: accessibilityLabel ?? label,
    accessibilityHint,
    accessibilityState: { disabled: inactive, busy: loading },
    testID,
  };

  if (use3d) {
    const move = (to: number) => {
      pressed.value = reduce ? to : withTiming(to, { duration: 60 });
    };
    return (
      <Pressable
        {...a11y}
        disabled={inactive}
        onPress={onPress}
        onPressIn={() => move(1)}
        onPressOut={() => move(0)}
        style={[{ height: height + EDGE, alignSelf: fullWidth ? 'stretch' : 'flex-start', minWidth: theme.minTarget }, style]}
      >
        <View style={{ position: 'absolute', top: EDGE, left: 0, right: 0, height, borderRadius: theme.radius.lg, backgroundColor: c.edge }} />
        <Animated.View
          style={[
            {
              height,
              borderRadius: theme.radius.lg,
              backgroundColor: c.bg,
              borderWidth: variant === 'secondary' || disabled ? 2 : 0,
              borderColor: c.border,
              justifyContent: 'center',
            },
            faceStyle,
          ]}
        >
          {content}
        </Animated.View>
      </Pressable>
    );
  }

  return (
    <PressableScale
      {...a11y}
      disabled={inactive}
      onPress={onPress}
      hitSlop={height < theme.a11y.minTarget ? { top: 4, bottom: 4 } : undefined}
      style={[
        {
          height,
          minWidth: theme.minTarget,
          alignSelf: fullWidth ? 'stretch' : 'flex-start',
          justifyContent: 'center',
          borderRadius: theme.radius.md,
          backgroundColor: c.bg,
          borderWidth: variant === 'secondary' || variant === 'glass' || disabled ? 1.5 : 0,
          borderColor: c.border,
        },
        style,
      ]}
    >
      {content}
    </PressableScale>
  );
}
