import React from 'react';
import { View } from 'react-native';
import { Badge, Card, Chip, Icon, ProgressBar, Text, toneColors, useTheme, type IconBadgeTone } from './ui';
import { copy } from '../copy';
import { cooldownLabel, type UnitCard } from '../logic/course';
import { candyAt } from '@/design/tokens';

/** Teen and adult units cycle these colour families (French and the other colourful languages use the candy colours). */
const UNIT_TINTS: readonly IconBadgeTone[] = ['vocabulary', 'grammar', 'listening', 'speaking', 'reading', 'writing', 'phonics'];

/** One unit in the course browser. */
export function UnitCardView({ card, index, onOpen, onTestOut }: { card: UnitCard; index: number; onOpen: () => void; onTestOut: () => void }) {
  const theme = useTheme();
  const { unit, state } = card;
  const soon = state === 'coming_soon';
  const locked = state === 'locked';
  const meta = soon ? copy.course.unitComingSoon : [card.totalLessons === 1 ? copy.course.lessonsMetaOne : copy.course.lessonsMeta.replace('{n}', String(card.totalLessons)), copy.course.minutes.replace('{n}', String(card.minutes))].join('  ·  ');
  const statusChip =
    state === 'tested_out' ? <Chip variant="status" tone="success" icon="check" label={copy.course.testedOut} /> : state === 'complete' ? <Chip variant="status" tone="success" icon="check-circle" label={copy.course.complete} /> : state === 'in_progress' ? <Chip variant="status" tone="primary" label={copy.course.inProgress} /> : null;
  // Teens and adults: the whole card is filled with the unit's colour; its second lines use that colour's ink.
  const proTint = theme.isKids || soon ? null : locked ? { bg: theme.colors.surfaceAlt, fg: theme.colors.textMuted } : theme.colourful ? (() => {
    const c = candyAt(index, theme.scheme);
    return { bg: c.container, fg: c.onContainer };
  })() : toneColors(theme, UNIT_TINTS[index % UNIT_TINTS.length]!);
  const a11y = [`Unit ${index + 1}, ${unit.title}`, meta, state === 'tested_out' ? copy.course.testedOut : state === 'complete' ? copy.course.complete : locked ? 'Locked until earlier units are done' : ''].filter(Boolean).join('. ');

  return (
    <Card
      onPress={soon ? undefined : onOpen}
      disabled={soon}
      accessibilityLabel={a11y}
      accessibilityRole={soon ? 'none' : 'button'}
      style={[
        { gap: theme.spacing.md },
        theme.colourful && !soon && !locked ? { borderLeftWidth: 6, borderLeftColor: candyAt(index, theme.scheme).edge } : null,
        proTint ? { backgroundColor: proTint.bg, borderTopColor: proTint.bg, borderRightColor: proTint.bg, borderBottomColor: proTint.bg, ...(theme.colourful && !locked ? null : { borderLeftColor: proTint.bg }) } : null,
        soon ? { opacity: 0.7, backgroundColor: theme.colors.surfaceAlt } : null,
      ]}
    >
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: theme.spacing.md }}>
        {(() => {
          const done = state === 'complete' || state === 'tested_out';
          const active = state === 'in_progress';
          // French and kids: each unit gets its own bright colour instead of the track accent.
          const candy = theme.colourful ? candyAt(index, theme.scheme) : null;
          let bg: string = soon || locked ? theme.colors.disabledBg : done ? theme.colors.successContainer : candy ? (active ? candy.fill : candy.container) : active ? theme.colors.primary : theme.colors.primaryContainer;
          let fg: string = soon || locked ? 'disabledText' : done ? 'onSuccessContainer' : candy ? (active ? candy.onFill : candy.onContainer) : active ? 'onPrimary' : 'onPrimaryContainer';
          // On a tinted card the resting badge sits on the plain surface in the card's ink.
          if (proTint && !active) {
            bg = theme.colors.surface;
            fg = locked ? 'textMuted' : done ? 'onSuccessContainer' : proTint.fg;
          }
          return (
            <View style={{ width: 44, height: 44, borderRadius: theme.isKids ? theme.radius.md : 14, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
              {soon || locked ? <Icon name="lock" size={20} color={fg} /> : done ? <Icon name="check" size={22} color={fg} /> : <Text variant="statSm" color={fg}>{String(index + 1)}</Text>}
            </View>
          );
        })()}
        <View style={{ flex: 1, gap: theme.spacing.xxs }}>
          <Text variant="title" color={soon ? 'disabledText' : 'text'}>
            {unit.title}
          </Text>
          <Text variant="bodySm" color={soon ? 'disabledText' : proTint ? proTint.fg : 'textMuted'} numberOfLines={2}>
            {unit.description}
          </Text>
          <Text variant="caption" color={soon ? 'disabledText' : proTint ? proTint.fg : 'textMuted'}>
            {meta}
          </Text>
        </View>
        {soon ? <Badge label={copy.course.unitComingSoon} tone="neutral" /> : null}
      </View>
      {statusChip || card.canTestOut ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: theme.spacing.sm }}>
          {statusChip}
          {card.canTestOut ? (
            card.cooldownMs > 0 ? (
              <Chip variant="status" tone="warning" icon="timer" label={copy.course.testOutRetry.replace('{m}', cooldownLabel(card.cooldownMs))} />
            ) : (
              <Chip variant="assist" icon="skip" label={copy.course.testOut} onPress={onTestOut} />
            )
          ) : null}
        </View>
      ) : null}
      {!soon && !locked ? <ProgressBar value={card.completion} height={6} label={`${unit.title} progress`} tone={state === 'complete' || state === 'tested_out' ? 'success' : 'primary'} trackColor={proTint ? theme.colors.surface : undefined} /> : null}
    </Card>
  );
}
