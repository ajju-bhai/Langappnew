import React from 'react';
import { View } from 'react-native';
import { Card, Icon, IconBadge, ProgressRing, StreakFlame, Text, useTheme } from './ui';
import { copy } from '../copy';

/** Today's goal as a ring of real minutes, with today's XP underneath. */
export function GoalCard({ minutes, goal, ratio, reached, xp }: { minutes: number; goal: number; ratio: number; reached: boolean; xp: number }) {
  const theme = useTheme();
  const label = reached ? copy.home.goalReached : copy.home.goalProgress.replace('{done}', String(minutes)).replace('{goal}', String(goal));
  return (
    <Card style={{ flexGrow: 1, flexBasis: 140, gap: theme.spacing.md }} accessibilityLabel={`${copy.home.goalTitle}. ${label}. ${copy.home.xpToday.replace('{n}', String(xp))}`}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
        <IconBadge icon="target" tone={reached ? 'success' : 'primary'} size={28} />
        <Text variant="overline" color="textMuted">
          {copy.home.goalTitle}
        </Text>
      </View>
      <View style={{ gap: theme.spacing.sm }}>
        <ProgressRing value={ratio} size={64} tone={reached ? 'success' : 'primary'} label={copy.home.goalTitle}>
          {reached ? <Icon name="check" size={28} color="success" /> : <Text variant="statSm">{`${Math.round(ratio * 100)}%`}</Text>}
        </ProgressRing>
        <View>
          <Text variant="label">
            {label}
          </Text>
          <Text variant="caption" color="textMuted">
            {copy.home.xpToday.replace('{n}', String(xp))}
          </Text>
        </View>
      </View>
    </Card>
  );
}

export function StreakCard({ days, practisedToday }: { days: number; practisedToday: boolean }) {
  const theme = useTheme();
  const sub = days === 0 ? copy.home.streakStart : practisedToday ? copy.home.streakDone : copy.home.streakKeep;
  const title = days === 1 ? copy.home.streakDay : copy.home.streakDays.replace('{n}', String(days));
  return (
    <Card style={{ flexGrow: 1, flexBasis: 140, gap: theme.spacing.md }} accessibilityLabel={`${copy.home.streakTitle}. ${title}. ${sub}`}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
        <IconBadge icon="flame" tone="streak" size={28} />
        <Text variant="overline" color="textMuted">
          {copy.home.streakTitle}
        </Text>
      </View>
      <View style={{ gap: theme.spacing.sm }}>
        <StreakFlame days={days} lit={practisedToday && days > 0} size="lg" style={{ height: 64 }} />
        <View>
          <Text variant="label">
            {title}
          </Text>
          <Text variant="caption" color="textMuted">
            {sub}
          </Text>
        </View>
      </View>
    </Card>
  );
}
