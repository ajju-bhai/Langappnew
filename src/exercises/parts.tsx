import React, { createContext, useContext, useState } from 'react';
import { TextInput, View, type StyleProp, type ViewStyle } from 'react-native';
import { FadeIn, ZoomIn, useReducedMotion } from 'react-native-reanimated';
import { AudioButton, PressableScale, Text } from '@/components';
import { Icon, type IconName } from '@/icons/Icon';
import { useTheme } from '@/design/theme';
import { usePrefs } from '@/state/hooks';
import { effectiveRate } from './logic/speak';
import { PictureById } from './pictures';
import type { Variant } from './types';
import type { CandyKey, SkillKey, Theme } from '@/design/tokens';

/** The player's scroll view is locked while the learner draws. */
export const ScrollLockContext = createContext<(locked: boolean) => void>(() => undefined);
export const useScrollLock = () => useContext(ScrollLockContext);

/** Entering animation for tiles, undefined under reduce-motion. */
export function useTileEntering() {
  const reduce = useReducedMotion();
  return reduce ? FadeIn.duration(1) : ZoomIn.duration(160);
}

export type OptionState = 'idle' | 'selected' | 'correct' | 'wrong' | 'dim';

/**
 * Teen and adult answer options cycle these skill families by position. Green (reading) and pink (writing) are left
 * out so an untouched option never reads as right or wrong; the options are shuffled, so a colour never hints at the
 * answer.
 */
export const PRO_OPTION_TONES: readonly SkillKey[] = ['vocabulary', 'grammar', 'listening', 'speaking', 'phonics'];
/** Kids answer options cycle these candy families (grass and rose are left out for the same reason). */
export const KIDS_OPTION_CANDY: readonly CandyKey[] = ['sky', 'berry', 'sun', 'teal'];

export interface OptionLook {
  bg: string;
  fg: string;
  border: string;
  /** The lip under the tile (bottom border). */
  edge: string;
  icon: IconName | undefined;
  /** Faded once the answer is shown (not the answer, not the pick). */
  faded?: boolean;
}

/** The soft tint an untouched option at `index` wears: a skill family (teen, adult) or a candy family (kids). */
export function useOptionTint(index: number, kids: boolean): OptionTint {
  return optionTint(useTheme(), index, kids);
}

export interface OptionTint {
  bg: string;
  /** Ink that reads on `bg` (>= 4.5:1). */
  ink: string;
  edge: string;
  solid: string;
  onSolid: string;
}

/** Plain-function form of `useOptionTint`, for lists drawn in a loop. */
export function optionTint(theme: Theme, index: number, kids: boolean): OptionTint {
  const { colors } = theme;
  const n = ((Math.floor(index) % 4) + 4) % 4;
  if (kids) {
    const c = theme.candy[KIDS_OPTION_CANDY[n]!];
    return { bg: c.container, ink: c.onContainer, edge: c.edge, solid: c.fill, onSolid: c.onFill };
  }
  const k = theme.skills[PRO_OPTION_TONES[((Math.floor(index) % PRO_OPTION_TONES.length) + PRO_OPTION_TONES.length) % PRO_OPTION_TONES.length]!];
  return { bg: k.container, ink: k.fg, edge: k.fg, solid: colors.primary, onSolid: colors.onPrimary };
}

/**
 * Colours + status icon for an answer state. Every option sits on a soft tint (by position); the pick is a solid fill
 * with a target mark, right and wrong use the status containers, and correctness is always paired with an icon.
 */
export function useOptionStyle(state: OptionState, index = 0, kids = false): OptionLook {
  const { colors } = useTheme();
  const tint = useOptionTint(index, kids);
  switch (state) {
    case 'selected':
      return { bg: tint.solid, fg: tint.onSolid, border: kids ? tint.edge : colors.primaryPressed, edge: kids ? tint.edge : colors.primaryPressed, icon: 'target' };
    case 'correct':
      return { bg: colors.successContainer, fg: colors.onSuccessContainer, border: colors.success, edge: colors.success, icon: 'check-circle' };
    case 'wrong':
      return { bg: colors.dangerContainer, fg: colors.onDangerContainer, border: colors.danger, edge: colors.danger, icon: 'close-circle' };
    case 'dim':
      return { bg: tint.bg, fg: colors.text, border: tint.bg, edge: tint.bg, icon: undefined, faded: true };
    default:
      return { bg: tint.bg, fg: colors.text, border: tint.bg, edge: tint.edge, icon: undefined };
  }
}

/** State of option `i` after the learner picked `selected`; `answerIndex` is revealed once locked. */
export function optionState(i: number, selected: number | null, locked: boolean, answerIndex: number): OptionState {
  if (locked) {
    if (i === answerIndex) return 'correct';
    if (i === selected) return 'wrong';
    return 'dim';
  }
  return i === selected ? 'selected' : 'idle';
}

export function Caption({ children }: { children: React.ReactNode }) {
  return (
    <Text variant="overline" color="primaryText" accessibilityRole="header" style={{ marginBottom: 4 }}>
      {children}
    </Text>
  );
}

/** Large prompt text. */
export function PromptText({ children, variant, align }: { children: React.ReactNode; variant: Variant; align?: 'left' | 'center' }) {
  return (
    <Text variant={variant === 'kids' ? 'h1' : 'h2'} align={align} accessibilityRole="header">
      {children}
    </Text>
  );
}

export interface ListenProps {
  text: string;
  locale: string;
  variant: Variant;
  autoPlay?: boolean;
  /** Also show a slow-speed button. */
  withSlow?: boolean;
  rate?: number;
  label?: string;
}

/** Play (and optionally slow-play) buttons using the learner's speech rate and autoplay preference. */
export function Listen({ text, locale, variant, autoPlay, withSlow = true, rate, label }: ListenProps) {
  const { prefs } = usePrefs();
  const base = effectiveRate(rate ?? prefs.speechRate);
  const size = variant === 'kids' ? 'lg' : 'md';
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
      <AudioButton text={text} lang={locale} rate={base} size={size} autoPlay={!!autoPlay && prefs.autoplay} label={label ?? 'Play audio'} />
      {withSlow ? <AudioButton text={text} lang={locale} slow size={variant === 'kids' ? 'lg' : 'md'} variant="tonal" label="Play slowly" /> : null}
    </View>
  );
}

export interface OptionButtonProps {
  label: string;
  state: OptionState;
  onPress: () => void;
  variant: Variant;
  disabled?: boolean;
  /** Centre the label (tiles) instead of left-aligning (list rows). */
  center?: boolean;
  /** Position in the list: picks the option's tint. */
  index?: number;
  style?: StyleProp<ViewStyle>;
}

/** Text answer option: >= 48dp (kids 64dp), wraps to two lines, icon for right/wrong. */
export function OptionButton({ label, state, onPress, variant, disabled, center, index = 0, style }: OptionButtonProps) {
  const theme = useTheme();
  const kids = variant === 'kids';
  const c = useOptionStyle(state, index, kids);
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={state === 'correct' ? `${label}, correct` : state === 'wrong' ? `${label}, wrong` : label}
      accessibilityState={{ selected: state === 'selected', disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[
        {
          minHeight: kids ? 72 : 56,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: center ? 'center' : 'flex-start',
          gap: theme.spacing.sm,
          paddingHorizontal: theme.spacing.base,
          paddingVertical: theme.spacing.sm,
          borderRadius: theme.radius.md,
          borderWidth: state === 'idle' || state === 'dim' ? 1.5 : 2.5,
          borderColor: c.border,
          borderBottomWidth: state === 'idle' ? (kids ? 5 : 3) : kids && state === 'selected' ? 5 : state === 'dim' ? 1.5 : 2.5,
          borderBottomColor: c.edge,
          backgroundColor: c.bg,
          opacity: c.faded ? 0.6 : 1,
        },
        style,
      ]}
    >
      <Text variant={kids ? 'h3' : 'body'} color={c.fg} style={{ flexShrink: 1, textAlign: center ? 'center' : 'left' }}>
        {label}
      </Text>
      {c.icon ? <Icon name={c.icon} size={kids ? 28 : 22} color={c.fg} /> : null}
    </PressableScale>
  );
}

export interface PictureOptionProps {
  imageId: string;
  label: string;
  state: OptionState;
  onPress: () => void;
  showLabel?: boolean;
  disabled?: boolean;
  size?: number;
  /** Position in the grid: picks the tile's tint. */
  index?: number;
}

/** Big picture answer tile (kids, 2-column grid). */
export function PictureOption({ imageId, label, state, onPress, showLabel = true, disabled, size = 92, index = 0 }: PictureOptionProps) {
  const theme = useTheme();
  const c = useOptionStyle(state, index, theme.isKids);
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={state === 'correct' ? `${label}, correct` : state === 'wrong' ? `${label}, wrong` : label}
      accessibilityState={{ selected: state === 'selected', disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={{
        flexBasis: '46%',
        flexGrow: 1,
        minHeight: 64,
        alignItems: 'center',
        justifyContent: 'center',
        gap: theme.spacing.xs,
        padding: theme.spacing.md,
        borderRadius: theme.radius.lg,
        borderWidth: state === 'idle' || state === 'dim' ? 2 : 4,
        borderColor: c.border,
        borderBottomWidth: state === 'idle' ? (theme.isKids ? 6 : 4) : state === 'dim' ? 2 : 4,
        borderBottomColor: c.edge,
        backgroundColor: c.bg,
        opacity: c.faded ? 0.6 : 1,
      }}
    >
      <PictureById id={imageId} size={size} />
      {showLabel ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Text variant="h3" color={c.fg} align="center" style={{ flexShrink: 1 }}>
            {label}
          </Text>
          {c.icon ? <Icon name={c.icon} size={26} color={c.fg} /> : null}
        </View>
      ) : c.icon ? (
        <Icon name={c.icon} size={30} color={c.fg} />
      ) : null}
    </PressableScale>
  );
}

export interface AnswerInputProps {
  value: string;
  onChangeText: (v: string) => void;
  variant: Variant;
  locked: boolean;
  label: string;
  multiline?: boolean;
  placeholder?: string;
  state?: 'idle' | 'correct' | 'wrong';
  inline?: boolean;
}

/** Text input for typed answers. */
export function AnswerInput({ value, onChangeText, variant, locked, label, multiline, placeholder, state = 'idle', inline }: AnswerInputProps) {
  const theme = useTheme();
  const [focused, setFocused] = useState(false);
  const { colors } = theme;
  // Typed answers sit on the soft writing tint (sky for kids) with a coloured edge that turns the track colour on focus;
  // right and wrong fill with their status containers.
  const optionTone = useOptionTint(0, variant === 'kids');
  const tint = variant === 'kids' ? optionTone : { bg: theme.skills.writing.container, edge: theme.skills.writing.fg };
  const border = state === 'correct' ? colors.success : state === 'wrong' ? colors.danger : focused ? (variant === 'kids' ? colors.focus : colors.primary) : tint.edge;
  const bg = state === 'correct' ? colors.successContainer : state === 'wrong' ? colors.dangerContainer : locked ? colors.disabledBg : tint.bg;
  return (
    <TextInput
      accessibilityLabel={label}
      value={value}
      onChangeText={onChangeText}
      editable={!locked}
      multiline={multiline}
      textAlignVertical={multiline ? 'top' : 'center'}
      autoCapitalize="none"
      autoCorrect={false}
      spellCheck={false}
      autoComplete="off"
      returnKeyType={multiline ? 'default' : 'done'}
      placeholder={placeholder}
      placeholderTextColor={colors.textMuted}
      selectionColor={colors.primary}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={[
        variant === 'kids' ? theme.type.h3 : theme.type.body,
        {
          color: colors.text,
          backgroundColor: bg,
          borderWidth: focused || state !== 'idle' ? 2.5 : 1.5,
          borderColor: border,
          borderRadius: theme.radius.md,
          paddingHorizontal: theme.spacing.base,
          paddingVertical: theme.spacing.sm,
          minHeight: variant === 'kids' ? 64 : 52,
          ...(multiline ? { minHeight: 120 } : null),
          ...(inline ? { minWidth: 110, textAlign: 'center' as const } : null),
        },
      ]}
    />
  );
}
