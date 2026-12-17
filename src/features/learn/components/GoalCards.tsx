import React from 'react';
import { View } from 'react-native';
import { Card, Icon, IconBadge, ProgressRing, StreakFlame, Text, toneColors, useTheme } from './ui';
import { copy } from '../copy';
import { playCopy } from '@/features/play/copy';

/** Today's goal as a ring of real minutes, with today's XP underneath. */
export function GoalCard({ minutes, goal, ratio, reached, xp }: { minutes: number; goal: number; ratio: number; reached: boolean; xp: number }) {
  const theme = useTheme();
  const label = reached ? copy.home.goalReached : copy.home.goalProgress.replace('{done}', String(minutes)).replace('{goal}', String(goal));
  const tone = reached ? 'success' : 'primary';
  const pair = toneColors(theme, tone);
  return (
    <Card style={{ flexGrow: 1, flexBasis: 140, gap: theme.spacing.md, backgroundColor: pair.bg, borderColor: pair.bg }} accessibilityLabel={`${copy.home.goalTitle}. ${label}. ${copy.home.xpToday.replace('{n}', String(xp))}`}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
        <IconBadge icon="target" tone={tone} size={28} onTint />
        <Text variant="overline" color={pair.fg}>
          {copy.home.goalTitle}
        </Text>
      </View>
      <View style={{ gap: theme.spacing.sm }}>
        <ProgressRing value={ratio} size={64} tone={tone} trackColor={theme.colors.surface} label={copy.home.goalTitle}>
          {reached ? <Icon name="check" size={28} color="success" /> : <Text variant="statSm">{`${Math.round(ratio * 100)}%`}</Text>}
        </ProgressRing>
        <View>
          <Text variant="label">
            {label}
          </Text>
          <Text variant="caption" color={pair.fg}>
            {copy.home.xpToday.replace('{n}', String(xp))}
          </Text>
        </View>
      </View>
    </Card>
  );
}

/** Streak days, a flame and the freezes held. Tapping opens the streak calendar when `onPress` is set. */
export function StreakCard({ days, practisedToday, freezes, onPress }: { days: number; practisedToday: boolean; freezes?: number; onPress?: () => void }) {
  const theme = useTheme();
  const sub = days === 0 ? copy.home.streakStart : practisedToday ? copy.home.streakDone : copy.home.streakKeep;
  const title = days === 1 ? copy.home.streakDay : copy.home.streakDays.replace('{n}', String(days));
  const held = freezes === undefined ? undefined : freezes === 0 ? playCopy.pro.freezesNone : playCopy.pro.freezes(freezes);
  const pair = toneColors(theme, 'warning');
  return (
    <Card
      style={{ flexGrow: 1, flexBasis: 140, gap: theme.spacing.md, backgroundColor: pair.bg, borderColor: pair.bg }}
      onPress={onPress}
      accessibilityLabel={[copy.home.streakTitle, title, sub, held].filter(Boolean).join('. ')}
      accessibilityHint={onPress ? playCopy.pro.calendarHint : undefined}
      testID="home-streak-card"
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
        <IconBadge icon="flame" tone="streak" size={28} onTint />
        <Text variant="overline" color={pair.fg} style={{ flex: 1 }}>
          {copy.home.streakTitle}
        </Text>
        {onPress ? <Icon name="calendar" size={18} color={pair.fg} /> : null}
      </View>
      <View style={{ gap: theme.spacing.sm }}>
        <StreakFlame days={days} lit={practisedToday && days > 0} size="lg" style={{ height: 64 }} />
        <View>
          <Text variant="label">
            {title}
          </Text>
          <Text variant="caption" color={pair.fg}>
            {sub}
          </Text>
        </View>
        {held !== undefined ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.xs }}>
            <Icon name="shield" size={16} color={freezes ? 'info' : pair.fg} />
            <Text variant="caption" color={freezes ? 'text' : pair.fg} style={{ flexShrink: 1 }}>
              {held}
            </Text>
          </View>
        ) : null}
      </View>
    </Card>
  );
}
