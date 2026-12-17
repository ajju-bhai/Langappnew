import React, { useMemo, useState } from 'react';
import { View } from 'react-native';
import { AppBar, ListItem, Avatar, Card, Chip, EmptyState, HeroSurface, Icon, IconBadge, IconButton, ProgressBar, Screen, SectionHeader, SegmentedControl, StatTile, Text, useTheme } from '../components/ui';
import { useActivity, useContinue } from '@/state/hooks';
import { useStreakCalendar } from '@/features/play/StreakCalendarSheet';
import { LeagueCard } from '@/features/play/LeagueCard';
import { playCopy, wordsCopy } from '@/features/play/copy';
import { metWords } from '@/core';
import { useRouter } from 'expo-router';
import { t } from '@/i18n/ui.en';
import { ActivityChart } from '../components/ActivityChart';
import { ListSkeleton } from '../components/Skeletons';
import { Reveal } from '../components/Reveal';
import { copy } from '../copy';
import { levelCertificates, dateLabel } from '../logic/certificates';
import { activeDays, activityBars, chartTotal, type ChartMetric } from '../logic/chart';
import { levelCompletion } from '../logic/course';
import { overallAccuracy } from '../logic/path';
import { useLearn, useLearnNav } from '../useLearn';

const AVATAR_KEYWORDS = new Set(['owl', 'kid', 'initial', '']);

export function ProfileScreen() {
  const theme = useTheme();
  const { loading, profile, info, progress, streakNow } = useLearn();
  const calendar = useStreakCalendar();
  const router = useRouter();
  const nav = useLearnNav();
  const act = useActivity();
  const cont = useContinue();
  const [metric, setMetric] = useState<ChartMetric>('minutes');

  const course = info?.course;
  const bars = useMemo(() => activityBars(act.last7, metric, metric === 'minutes' ? 5 : 10), [act.last7, metric]);
  // Words met in this language only (wordsKnown holds every language the learner studies).
  const wordCount = useMemo(() => (info ? metWords(info.course, progress).length : 0), [info, progress]);
  const certs = useMemo(() => (course ? levelCertificates(course, progress) : []), [course, progress]);
  const level = cont?.level ?? course?.levels.find((l) => l.units.some((u) => u.lessons.some((x) => progress.completedLessons[x.id])));
  const lessonsDone = Object.keys(progress.completedLessons).length;
  const accuracy = Math.round(overallAccuracy(progress) * 100);

  const appBar = (scrollY: import('react-native-reanimated').SharedValue<number>) => (
    <AppBar variant="large" title={copy.profile.title} scrollY={scrollY} actions={<IconButton icon="settings" label={t('settings.title')} onPress={nav.settings} />} />
  );

  if (loading || !profile) {
    return (
      <Screen appBar={appBar} edges={['top', 'left', 'right']}>
        <ListSkeleton rows={3} height={120} />
      </Screen>
    );
  }

  const total = chartTotal(act.last7, metric);
  const unitWord = metric === 'minutes' ? 'minutes' : 'XP';
  const summary = total === 0 ? copy.profile.weekEmpty : copy.profile.weekSummary.replace('{total}', String(total)).replace('{unit}', unitWord).replace('{days}', String(activeDays(act.last7)));
  const tz = -new Date().getTimezoneOffset();
  const emoji = AVATAR_KEYWORDS.has(profile.avatar) ? undefined : profile.avatar;

  return (
    <Screen appBar={appBar} edges={['top', 'left', 'right']} gap={theme.layout.cardGap}>
      <Reveal>
        <HeroSurface padding={theme.spacing.lg}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.base }}>
            <View style={{ padding: 3, borderRadius: 40, borderWidth: 2, borderColor: theme.hero.glassBorder, backgroundColor: theme.hero.glass }}>
              <Avatar name={profile.name} emoji={emoji} size={64} />
            </View>
            <View style={{ flex: 1, gap: theme.spacing.xxs }}>
              <Text variant="h2" color={theme.hero.on}>
                {profile.name}
              </Text>
              <Text variant="bodySm" color={theme.hero.onMuted}>
                {[profile.goal ? copy.profile.goal.replace('{goal}', copy.goals[profile.goal]) : null, profile.dailyMinutes ? copy.profile.daily.replace('{n}', String(profile.dailyMinutes)) : null].filter(Boolean).join('  ·  ')}
              </Text>
            </View>
          </View>
          <View style={{ flexDirection: 'row', marginTop: theme.spacing.lg, borderRadius: theme.radius.lg, backgroundColor: theme.hero.glass, borderWidth: 1, borderColor: theme.hero.glassBorder, paddingVertical: theme.spacing.md }}>
            {[
              { v: String(streakNow), l: copy.profile.streak },
              { v: String(progress.xp), l: copy.profile.xp },
              { v: level ? level.code : '-', l: copy.profile.level },
            ].map((s, i) => (
              <View key={s.l} accessible accessibilityLabel={`${s.l}: ${s.v}`} style={{ flex: 1, alignItems: 'center', borderLeftWidth: i === 0 ? 0 : 1, borderLeftColor: theme.hero.glassBorder }}>
                <Text variant="stat" color={theme.hero.on}>
                  {s.v}
                </Text>
                <Text variant="caption" color={theme.hero.onMuted} numberOfLines={2} style={{ textAlign: 'center' }}>
                  {s.l}
                </Text>
              </View>
            ))}
          </View>
        </HeroSurface>
      </Reveal>

      <Reveal index={1}>
        <Card padding="none" tint="secondary" style={{ overflow: 'hidden' }}>
          <ListItem leadingIcon="swap" title="Switch learner" subtitle="Change to another learner or add one" chevron onPress={nav.switchLearner} ink={theme.colors.onSecondaryContainer} testID="profile-switch-learner" />
        </Card>
      </Reveal>

      <LeagueCard />

      <Reveal index={1}>
        <SectionHeader title={copy.profile.stats} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.md }}>
          <StatTile label={copy.profile.streak} value={streakNow} unit={streakNow === 1 ? 'day' : 'days'} icon="flame" tone="streak" style={{ flexBasis: 140 }} onPress={calendar.open} accessibilityHint={playCopy.pro.calendarHint} testID="profile-streak" />
          <StatTile label={copy.profile.xp} value={progress.xp} unit="XP" icon="star" tone="warning" style={{ flexBasis: 140 }} />
          <StatTile label={copy.profile.words} value={wordCount} icon="vocabulary" tone="vocabulary" style={{ flexBasis: 140 }} onPress={() => router.push('/learn/words')} accessibilityHint={wordsCopy.title} testID="profile-words" />
          <StatTile label={copy.profile.lessons} value={lessonsDone} icon="check-circle" tone="success" style={{ flexBasis: 140 }} />
          <StatTile label={copy.profile.accuracy} value={lessonsDone === 0 ? '-' : `${accuracy}%`} icon="target" tone="info" style={{ flexBasis: 140 }} />
          <StatTile label={copy.profile.minutes} value={act.week.minutes} unit="min" icon="clock" tone="secondary" style={{ flexBasis: 140 }} />
        </View>
      </Reveal>

      <Reveal index={2}>
        <Card padding="lg" tint="primary" style={{ gap: theme.spacing.base }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: theme.spacing.md }}>
            <Text variant="h3" accessibilityRole="header" style={{ flexShrink: 1 }}>
              {copy.profile.week}
            </Text>
          </View>
          <SegmentedControl<ChartMetric>
            label="Chart measure"
            value={metric}
            onChange={setMetric}
            options={[
              { value: 'minutes', label: copy.profile.weekMinutes },
              { value: 'xp', label: copy.profile.weekXp },
            ]}
          />
          <ActivityChart bars={bars} summary={summary} />
          <Text variant="bodySm" color="onPrimaryContainer">
            {summary}
          </Text>
        </Card>
      </Reveal>

      <Reveal index={3}>
        <SectionHeader title={copy.profile.level} />
        {level ? (
          <Card tint="secondary" style={{ gap: theme.spacing.md }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}>
              <View style={{ minWidth: 52, height: 52, paddingHorizontal: theme.spacing.sm, borderRadius: theme.radius.md, backgroundColor: theme.colors.primary, alignItems: 'center', justifyContent: 'center' }}>
                <Text variant="stat" color="onPrimary">
                  {level.code}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text variant="title">{level.title}</Text>
                <Text variant="bodySm" color="onSecondaryContainer">{`${Math.round(levelCompletion(level, progress) * 100)}%`}</Text>
              </View>
            </View>
            <ProgressBar value={levelCompletion(level, progress)} height={8} trackColor={theme.colors.surface} label={`${level.title} progress`} />
          </Card>
        ) : (
          <Card tint="secondary">
            <Text variant="body" color="onSecondaryContainer">
              {copy.profile.noLevel}
            </Text>
          </Card>
        )}
      </Reveal>

      <Reveal index={4}>
        <SectionHeader title={copy.profile.certificates} />
        {certs.length === 0 ? (
          <Card variant="filled" tint="warning">
            <EmptyState icon="medal" title={copy.profile.certEmptyTitle} message={copy.profile.certEmptyBody} />
          </Card>
        ) : (
          <View style={{ gap: theme.spacing.md }}>
            {certs.map((c) => (
              <Card key={c.level.id} variant="elevated" tint="warning" accessibilityLabel={`${copy.profile.certTitle.replace('{code}', c.level.code)}. ${c.level.title}. ${dateLabel(c.completedAt, tz)}`} style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}>
                <IconBadge icon="medal" tone="warning" size={52} onTint />
                <View style={{ flex: 1, gap: theme.spacing.xxs }}>
                  <Text variant="title">{copy.profile.certTitle.replace('{code}', c.level.code)}</Text>
                  <Text variant="bodySm" color="onWarningContainer">
                    {c.level.title}
                  </Text>
                  <Text variant="caption" color="onWarningContainer">
                    {[copy.profile.certDate.replace('{date}', dateLabel(c.completedAt, tz)), c.viaTestOut && c.accuracy === 0 ? copy.profile.certTest : copy.profile.certScore.replace('{n}', String(Math.round(c.accuracy * 100)))].join('  ·  ')}
                  </Text>
                </View>
                {c.viaTestOut ? <Chip variant="status" tone="info" label={copy.course.testedOut} /> : null}
              </Card>
            ))}
          </View>
        )}
      </Reveal>
      {calendar.ui}
    </Screen>
  );
}
