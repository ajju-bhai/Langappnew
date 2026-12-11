import React, { useMemo } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { STICKERS } from '@/core';
import { AppBar, Banner, Card, EmptyState, ListItem, Picture, ProgressBar, Screen, SectionHeader, StatTile, Text } from '@/components';
import { useTheme } from '@/design/theme';
import { t } from '@/i18n/ui.en';
import { useActiveProfile, useActivity, useCourse, useProgress } from '@/state/hooks';
import { revokeParentAccess } from './parentSession';
import { useLeaveParentArea, useRequireParent } from './useParentAccess';
import { pictureSourceFor } from './logic/picture';
import { formatMinutes, lettersMastered, recentLessons } from './logic/stats';

function formatDay(ts: number): string {
  try {
    return new Date(ts).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
  } catch {
    return '';
  }
}

export function DashboardScreen() {
  const theme = useTheme();
  const router = useRouter();
  const allowed = useRequireParent();
  const leave = useLeaveParentArea();
  const profile = useActiveProfile();
  const info = useCourse();
  const { progress, streakNow } = useProgress();
  const activity = useActivity();

  const letters = useMemo(() => (info ? lettersMastered(info.course, progress) : { mastered: 0, total: 26 }), [info, progress]);
  const lessons = useMemo(() => (info ? recentLessons(info.course, progress, 5) : []), [info, progress]);
  const stickers = useMemo(() => STICKERS.filter((s) => progress.stickers.includes(s.id)), [progress.stickers]);

  if (!allowed || !profile) return null;
  const { limit } = activity;

  return (
    <Screen appBar={<AppBar title="Grown-up area" subtitle={t('parent.progress', { name: profile.name })} onBack={leave} backLabel="Back to the game" />} gap={theme.spacing.xl}>
      {limit.limit !== null ? (
        <Banner
          tone={limit.reached ? 'warning' : 'info'}
          title={limit.reached ? t('parent.limitReached') : `${formatMinutes(limit.remaining ?? 0)} left today`}
          message={`${formatMinutes(limit.used)} played of a ${formatMinutes(limit.limit)} daily limit.`}
        />
      ) : null}

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.md }}>
        <StatTile label="Today" value={String(activity.today.minutes)} unit="min" icon="clock" style={{ flexGrow: 1, flexBasis: '45%' }} />
        <StatTile label={t('parent.activity.week')} value={String(activity.week.minutes)} unit="min" icon="calendar" style={{ flexGrow: 1, flexBasis: '45%' }} />
        <StatTile label="Day streak" value={String(streakNow)} unit="days" icon="flame" style={{ flexGrow: 1, flexBasis: '45%' }} />
        <StatTile label="Lessons this week" value={String(activity.week.lessons)} icon="book" style={{ flexGrow: 1, flexBasis: '45%' }} />
      </View>

      <Card style={{ gap: theme.spacing.md }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: theme.spacing.sm }}>
          <Text variant="title">Letters learned</Text>
          <Text variant="stat" accessibilityLabel={`${letters.mastered} of ${letters.total} letters`}>
            {letters.mastered} / {letters.total}
          </Text>
        </View>
        <ProgressBar value={letters.total === 0 ? 0 : letters.mastered / letters.total} label={`${letters.mastered} of ${letters.total} letters learned`} />
      </Card>

      <View style={{ gap: theme.spacing.sm }}>
        <SectionHeader title="Latest lessons" />
        {lessons.length === 0 ? (
          <EmptyState icon="book" title="No lessons yet" message={`When ${profile.name} finishes a lesson it shows up here.`} />
        ) : (
          <Card padding="none">
            {lessons.map((l, i) => (
              <ListItem
                key={l.id}
                title={l.title}
                subtitle={`${l.unitTitle}. ${l.stars} of 3 stars. ${formatDay(l.completedAt)}`}
                leadingIcon="check-circle"
                divider={i < lessons.length - 1}
              />
            ))}
          </Card>
        )}
      </View>

      <View style={{ gap: theme.spacing.sm }}>
        <SectionHeader title="Stickers" subtitle={`${stickers.length} of ${STICKERS.length} collected`} />
        {stickers.length === 0 ? (
          <Text variant="body" color="textMuted">
            Stickers are given for finishing lessons.
          </Text>
        ) : (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.md }}>
            {stickers.map((s) => (
              <View key={s.id} style={{ width: 84, alignItems: 'center', gap: theme.spacing.xs }}>
                <Picture source={pictureSourceFor(s.imageId)} size={64} label={s.label} />
                <Text variant="caption" color="textMuted" align="center">
                  {s.label}
                </Text>
              </View>
            ))}
          </View>
        )}
      </View>

      <Card padding="none">
        <ListItem title="Switch learner" subtitle="Choose another learner or add one" leadingIcon="swap" chevron onPress={() => { revokeParentAccess(); router.push('/profiles'); }} testID="parent-switch-learner" divider />
        <ListItem title="Controls and time limit" subtitle="Skipping, free browsing, speaking, daily limit" leadingIcon="shield" chevron onPress={() => router.push('/kids/parent/controls')} testID="parent-open-controls" divider />
        <ListItem title="Settings" subtitle="Text size, sounds, reset, switch learner" leadingIcon="settings" chevron onPress={() => router.push('/kids/parent/settings')} testID="parent-open-settings" />
      </Card>
    </Screen>
  );
}
