import React, { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { FadeIn, useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import type { SpeedSide, SpeedState } from '../../core/play/speed';
import { PressableScale, Text } from '../../components';
import { useTheme } from '../../design/theme';
import { candyAt } from '../../design/tokens';
import { Icon } from '../../icons/Icon';
import { PictureById, pictureLabel } from '../../exercises/pictures';
import { matchTileLabel } from './logic';

/** A pair that was just tried: matched tiles show the old pair for a moment, missed ones shake. */
export interface MatchFlash {
  kind: 'match' | 'miss';
  left: { slot: number; text: string };
  right: { slot: number; text: string };
  at: number;
}

export interface SpeedBoardProps {
  state: SpeedState;
  onTap: (side: SpeedSide, slot: number) => void;
  flash?: MatchFlash | null;
  /** Kids: a word tile speaks its word when tapped. */
  onSpeak?: (word: string) => void;
}

/** Shakes its child sideways each time `trigger` changes (not under reduce motion). */
function Wobble({ trigger, children, style }: { trigger: number; children: React.ReactNode; style?: object }) {
  const reduce = useReducedMotion();
  const x = useSharedValue(0);
  useEffect(() => {
    if (!trigger || reduce) return;
    x.value = withSequence(withTiming(-6, { duration: 50 }), withTiming(6, { duration: 70 }), withTiming(-4, { duration: 60 }), withTiming(0, { duration: 50 }));
  }, [trigger, reduce, x]);
  const anim = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  return <Animated.View style={[{ flex: 1 }, style, anim]}>{children}</Animated.View>;
}

interface TileProps {
  side: SpeedSide;
  slot: number;
  text: string;
  kind: 'text' | 'picture';
  selected: boolean;
  /** 'match' and 'miss' are the short flash after a try. */
  look: 'idle' | 'match' | 'miss';
  /** Deck index on the slot, so a new tile fades in when it changes. */
  itemKey: string;
  wobble: number;
  disabled: boolean;
  onPress: () => void;
}

function Tile({ side, slot, text, kind, selected, look, itemKey, wobble, disabled, onPress }: TileProps) {
  const theme = useTheme();
  const reduce = useReducedMotion();
  const kids = theme.isKids;
  const { colors } = theme;
  const candy = candyAt(slot, theme.scheme);

  let bg: string;
  let border: string;
  let edge: string;
  let ink: string;
  if (look === 'match') {
    bg = colors.successContainer;
    border = colors.success;
    edge = colors.success;
    ink = colors.onSuccessContainer;
  } else if (look === 'miss') {
    bg = colors.dangerContainer;
    border = colors.danger;
    edge = colors.danger;
    ink = colors.onDangerContainer;
  } else if (kids && kind === 'picture') {
    // Pictures share one calm look, so no colour pairs a picture with a word tile.
    bg = selected ? colors.primaryContainer : colors.surface;
    border = selected ? colors.primary : colors.borderStrong;
    edge = border;
    ink = selected ? colors.onPrimaryContainer : colors.text;
  } else if (kids) {
    bg = selected ? candy.fill : candy.container;
    border = candy.edge;
    edge = candy.edge;
    ink = selected ? candy.onFill : candy.onContainer;
  } else {
    bg = selected ? colors.primaryContainer : colors.surface;
    border = selected ? colors.primary : colors.borderStrong;
    edge = border;
    ink = selected ? colors.onPrimaryContainer : colors.text;
  }

  const label = matchTileLabel(kind === 'picture' ? pictureLabel(text) : text, { side, selected, kids });
  const pictureSize = kids ? 60 : 40;
  return (
    <Wobble trigger={wobble}>
      <PressableScale
        onPress={onPress}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={look === 'match' ? `${label}, matched` : label}
        accessibilityState={{ selected, disabled }}
        testID={`match-${side}-${slot}`}
        style={{
          flex: 1,
          minHeight: theme.minTarget,
          borderRadius: kids ? theme.radius.lg : theme.radius.md,
          backgroundColor: bg,
          borderWidth: kids ? 3 : selected || look !== 'idle' ? 2 : 1.5,
          borderColor: border,
          borderBottomWidth: kids ? 6 : selected || look !== 'idle' ? 2 : 1.5,
          borderBottomColor: edge,
          paddingHorizontal: theme.spacing.sm,
          paddingVertical: theme.spacing.xs,
          alignItems: 'center',
          justifyContent: 'center',
          ...(kids ? null : theme.elevation.e1),
        }}
      >
        <Animated.View key={itemKey} entering={reduce || look !== 'idle' ? undefined : FadeIn.duration(220)} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, alignSelf: 'stretch' }}>
          {look !== 'idle' ? <Icon name={look === 'match' ? 'check-circle' : 'close-circle'} size={kids ? 22 : 18} color={ink} /> : null}
          {kind === 'picture' ? (
            <PictureById id={text} size={pictureSize} style={{ backgroundColor: 'transparent' }} />
          ) : (
            <Text variant={kids ? 'title' : side === 'left' ? 'label' : 'bodySm'} color={ink} align="center" style={{ flexShrink: 1 }}>
              {text}
            </Text>
          )}
          {kids && side === 'left' && look === 'idle' ? <Icon name="volume" size={16} color={ink} /> : null}
        </Animated.View>
      </PressableScale>
    </Wobble>
  );
}

/**
 * The Quick match board: words on the left, meanings (teens/adults) or pictures (kids) on the right. Rows share the
 * height they are given (flex, up to a roomy cap so meanings can wrap to three lines) and never drop below the touch
 * target, so the board fits a 640dp phone without scrolling and fills a taller one.
 */
export function SpeedBoard({ state, onTap, flash, onSpeak }: SpeedBoardProps) {
  const theme = useTheme();
  const kids = theme.isKids;
  const gap = kids ? theme.spacing.md : theme.spacing.sm;
  const rows = Math.max(state.left.length, state.right.length);
  const flashing = (side: SpeedSide, slot: number): MatchFlash['kind'] | null => {
    if (!flash) return null;
    const s = side === 'left' ? flash.left.slot : flash.right.slot;
    return s === slot ? flash.kind : null;
  };

  return (
    <View style={{ flex: 1, gap, maxHeight: rows * (theme.minTarget + 96) }} testID="match-board">
      {Array.from({ length: rows }, (_, slot) => (
        <View key={slot} style={{ flex: 1, flexDirection: 'row', gap }}>
          {(['left', 'right'] as const).map((side) => {
            const idx = (side === 'left' ? state.left : state.right)[slot];
            const pair = idx === null || idx === undefined ? undefined : state.deck[idx];
            const f = flashing(side, slot);
            // Kids never see a miss: their tiles only shake.
            const look: TileProps['look'] = f === 'match' ? 'match' : f === 'miss' && !kids ? 'miss' : 'idle';
            if (!pair && look !== 'match') return <View key={side} style={{ flex: 1 }} />;
            const flashText = f === 'match' && flash ? (side === 'left' ? flash.left.text : flash.right.text) : undefined;
            const isPicture = side === 'right' && state.deck[0]?.kind === 'picture';
            const text = flashText ?? (pair ? (side === 'left' ? pair.word : pair.match) : '');
            const selected = state.selected?.side === side && state.selected.slot === slot;
            return (
              <Tile
                key={side}
                side={side}
                slot={slot}
                text={text}
                kind={isPicture ? 'picture' : 'text'}
                selected={selected}
                look={look}
                itemKey={`${idx ?? 'x'}`}
                wobble={f === 'miss' && flash ? flash.at : 0}
                disabled={state.done || f === 'match'}
                onPress={() => {
                  if (side === 'left' && pair && onSpeak) onSpeak(pair.word);
                  onTap(side, slot);
                }}
              />
            );
          })}
        </View>
      ))}
    </View>
  );
}
