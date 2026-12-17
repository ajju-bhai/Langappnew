import React, { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import { answer } from '@/core';
import type { AntonymMatchExercise, SynonymMatchExercise } from '@/core';
import { PressableScale, Text } from '@/components';
import { Icon, type IconName } from '@/icons/Icon';
import { useTheme } from '@/design/theme';
import { useHaptics } from './feedback';
import { connect, disconnect, emptyAssignment, holderOf, makePairBoard, pairCorrectness, slotOf, toMatches, type Assignment } from './logic/pairs';
import { copy } from './copy';
import { Caption, optionTint } from './parts';
import type { ExerciseViewProps } from './types';

/** Every pair has its own icon so colour is never the only cue. */
const SLOT_ICONS: IconName[] = ['star', 'heart', 'flag', 'bulb', 'target'];

/** A pair is a solid fill (with its own icon); unpaired words sit on their column's soft tint. */
function useSlotColors() {
  const { colors } = useTheme();
  return [
    { bg: colors.primary, fg: colors.onPrimary, border: colors.primaryPressed },
    { bg: colors.secondary, fg: colors.onSecondary, border: colors.secondary },
    { bg: colors.info, fg: colors.onInfo, border: colors.info },
    { bg: colors.warning, fg: colors.onWarning, border: colors.warning },
    { bg: colors.text, fg: colors.surface, border: colors.text },
  ];
}

export function MatchPairsView({ exercise, variant, locked, onAnswer, result }: ExerciseViewProps<SynonymMatchExercise | AntonymMatchExercise>) {
  const theme = useTheme();
  const h = useHaptics();
  const slots = useSlotColors();
  const kids = variant === 'kids';
  const board = useMemo(() => makePairBoard(exercise.pairs, exercise.distractors ?? [], exercise.id), [exercise]);
  const [assign, setAssign] = useState<Assignment>(() => emptyAssignment(exercise.pairs.length));
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    const m = toMatches(assign);
    onAnswer(m ? answer.pairs(m) : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assign]);

  const perItem = locked ? (result?.detail?.perItem ?? pairCorrectness(assign)) : null;

  const tapLeft = (i: number) => {
    if (locked) return;
    h.tap();
    setActive((a) => (a === i ? null : i));
  };
  const tapRight = (rIndex: number) => {
    if (locked) return;
    h.tap();
    if (active !== null) {
      setAssign((a) => connect(a, active, rIndex));
      setActive(null);
      return;
    }
    const holder = holderOf(assign, rIndex);
    if (holder >= 0) setAssign((a) => disconnect(a, holder));
  };

  const cell = (opts: { key: string; label: string; slot: number | null; selected: boolean; onPress: () => void; status?: boolean | null; a11y: string; side: 'left' | 'right' }) => {
    const c = opts.slot !== null ? slots[opts.slot]! : null;
    // Unpaired: words on the first option tint, meanings on the fourth, so the columns read apart.
    const tint = optionTint(theme, opts.side === 'left' ? 0 : 3, kids);
    const bg = c ? c.bg : tint.bg;
    const fg = c ? c.fg : theme.colors.text;
    const border = opts.selected ? theme.colors.focus : c ? c.border : tint.bg;
    return (
      <PressableScale
        key={opts.key}
        accessibilityRole="button"
        accessibilityLabel={opts.a11y}
        accessibilityState={{ selected: opts.selected, disabled: locked }}
        disabled={locked}
        onPress={opts.onPress}
        style={{
          minHeight: kids ? 72 : 56,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 6,
          paddingHorizontal: 10,
          paddingVertical: 8,
          borderRadius: theme.radius.md,
          borderWidth: opts.selected ? 3 : 2,
          borderColor: border,
          borderBottomWidth: opts.selected ? 3 : c ? 2 : kids ? 5 : 3,
          borderBottomColor: opts.selected ? border : c ? c.border : tint.edge,
          backgroundColor: bg,
        }}
      >
        {opts.slot !== null ? <Icon name={SLOT_ICONS[opts.slot]!} size={20} color={fg} /> : null}
        <Text variant={kids ? 'h3' : 'body'} color={fg} style={{ flex: 1 }}>
          {opts.label}
        </Text>
        {opts.status === true ? (
          <View style={{ borderRadius: 12, backgroundColor: theme.colors.surface }}>
            <Icon name="check-circle" size={22} color="success" accessibilityLabel="Correct" />
          </View>
        ) : opts.status === false ? (
          <View style={{ borderRadius: 12, backgroundColor: theme.colors.surface }}>
            <Icon name="close-circle" size={22} color="danger" accessibilityLabel="Wrong" />
          </View>
        ) : null}
      </PressableScale>
    );
  };

  return (
    <View style={{ gap: 16 }}>
      <View style={{ gap: 4 }}>
        <Caption>{exercise.type === 'synonym_match' ? copy.prompts.matchSynonym : copy.prompts.matchAntonym}</Caption>
        <Text variant="bodySm" color="textMuted">
          {copy.prompts.pairHelp}
        </Text>
      </View>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <View style={{ flex: 1, gap: 10 }}>
          {board.left.map((l) => {
            const partner = assign[l.index];
            const partnerLabel = partner !== undefined ? board.right.find((r) => r.index === partner)?.label : undefined;
            return cell({
              key: l.id,
              label: l.label,
              slot: partner !== undefined || active === l.index ? slotOf(l.index) : null,
              selected: active === l.index,
              onPress: () => tapLeft(l.index),
              status: perItem ? perItem[l.index] : null,
              side: 'left',
              a11y: partnerLabel ? `${l.label}, ${copy.pairs.paired} ${partnerLabel}` : `${l.label}, ${copy.pairs.unpaired}`,
            });
          })}
        </View>
        <View style={{ flex: 1, gap: 10 }}>
          {board.right.map((r) => {
            const holder = holderOf(assign, r.index);
            return cell({
              key: r.id,
              label: r.label,
              slot: holder >= 0 ? slotOf(holder) : null,
              selected: false,
              onPress: () => tapRight(r.index),
              side: 'right',
              a11y: holder >= 0 ? `${r.label}, ${copy.pairs.paired} ${board.left[holder]!.label}` : r.label,
            });
          })}
        </View>
      </View>
    </View>
  );
}
