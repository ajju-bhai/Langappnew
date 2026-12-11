import React from 'react';
import { View } from 'react-native';
import { Badge, Card, Chip, Icon, ProgressBar, Text, useTheme } from './ui';
import { copy } from '../copy';
import { cooldownLabel, type UnitCard } from '../logic/course';

/** One unit in the course browser. */
export function UnitCardView({ card, index, onOpen, onTestOut }: { card: UnitCard; index: number; onOpen: () => void; onTestOut: () => void }) {
  const theme = useTheme();
  const { unit, state } = card;
  const soon = state === 'coming_soon';
  const locked = state === 'locked';
  const meta = soon ? copy.course.unitComingSoon : [card.totalLessons === 1 ? copy.course.lessonsMetaOne : copy.course.lessonsMeta.replace('{n}', String(card.totalLessons)), copy.course.minutes.replace('{n}', String(card.minutes))].join('  ·  ');
  const statusChip =
    state === 'tested_out' ? <Chip variant="status" tone="success" icon="check" label={copy.course.testedOut} /> : state === 'complete' ? <Chip variant="status" tone="success" icon="check-circle" label={copy.course.complete} /> : state === 'in_progress' ? <Chip variant="status" tone="primary" label={copy.course.inProgress} /> : null;
  const a11y = [`Unit ${index + 1}, ${unit.title}`, meta, state === 'tested_out' ? copy.course.testedOut : state === 'complete' ? copy.course.complete : locked ? 'Locked until earlier units are done' : ''].filter(Boolean).join('. ');

  return (
    <Card
      onPress={soon ? undefined : onOpen}
      disabled={soon}
      accessibilityLabel={a11y}
      accessibilityRole={soon ? 'none' : 'button'}
      style={[{ gap: theme.spacing.md }, soon ? { opacity: 0.7, backgroundColor: theme.colors.surfaceAlt } : null]}
    >
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: theme.spacing.md }}>
        <View style={{ width: 40, height: 40, borderRadius: theme.radius.md, backgroundColor: soon || locked ? theme.colors.disabledBg : theme.colors.primaryContainer, alignItems: 'center', justifyContent: 'center' }}>
          {soon || locked ? <Icon name="lock" size={20} color="disabledText" /> : state === 'complete' || state === 'tested_out' ? <Icon name="check" size={22} color="onPrimaryContainer" /> : <Text variant="statSm" color="onPrimaryContainer">{String(index + 1)}</Text>}
        </View>
        <View style={{ flex: 1, gap: theme.spacing.xxs }}>
          <Text variant="title" color={soon ? 'disabledText' : 'text'}>
            {unit.title}
          </Text>
          <Text variant="bodySm" color={soon ? 'disabledText' : 'textMuted'} numberOfLines={2}>
            {unit.description}
          </Text>
          <Text variant="caption" color={soon ? 'disabledText' : 'textMuted'}>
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
      {!soon && !locked ? <ProgressBar value={card.completion} height={6} label={`${unit.title} progress`} tone={state === 'complete' || state === 'tested_out' ? 'success' : 'primary'} /> : null}
    </Card>
  );
}
