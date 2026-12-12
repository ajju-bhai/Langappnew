import React, { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import { AppBar, Banner, BottomSheet, Button, Card, EmptyState, IconButton, LevelHeader, Screen, Text, useTheme } from '../components/ui';
import { useTestOuts, useTesterMode } from '@/state/hooks';
import { LevelTabs } from '../components/LevelTabs';
import { ListSkeleton } from '../components/Skeletons';
import { Reveal } from '../components/Reveal';
import { UnitCardView } from '../components/UnitCardView';
import { copy } from '../copy';
import { buildUnitCards, cooldownLabel, defaultLevelId, levelCompletion, levelOptions } from '../logic/course';
import { isLevelCompleted } from '@/core';
import { useLearn, useLearnNav } from '../useLearn';
import { t } from '@/i18n/ui.en';

export function CourseScreen() {
  const theme = useTheme();
  const { loading, info, progress } = useLearn();
  const nav = useLearnNav();
  const { availability } = useTestOuts();
  const { unlockOptions } = useTesterMode();
  const [levelId, setLevelId] = useState<string | undefined>(undefined);
  const [skipOpen, setSkipOpen] = useState(false);

  const course = info?.course;
  const options = useMemo(() => (course ? levelOptions(course) : []), [course]);
  useEffect(() => {
    if (course && !levelId) setLevelId(defaultLevelId(course, progress));
  }, [course, levelId, progress]);

  const level = course?.levels.find((l) => l.id === levelId);
  const cards = useMemo(() => (course && level ? buildUnitCards(course, level, progress, Date.now(), unlockOptions) : []), [course, level, progress, unlockOptions]);

  const appBar = (scrollY: import('react-native-reanimated').SharedValue<number>) => (
    <AppBar variant="large" title={copy.course.title} subtitle={course?.title} scrollY={scrollY} actions={<IconButton icon="settings" label={t('settings.title')} onPress={nav.settings} />} />
  );

  if (loading || !course) {
    return (
      <Screen appBar={appBar} edges={['top', 'left', 'right']}>
        <ListSkeleton />
      </Screen>
    );
  }
  if (options.length === 0) {
    return (
      <Screen appBar={appBar} edges={['top', 'left', 'right']}>
        <EmptyState icon="book" title={t('errors.empty.course')} />
      </Screen>
    );
  }

  const comingSoon = !level || level.status !== 'available' || level.units.length === 0;
  const done = !!level && isLevelCompleted(level, progress);
  const levelAvail = level ? availability(level.id) : { allowed: true, remainingMs: 0 };
  const canSkip = !comingSoon && !done;

  return (
    <Screen appBar={appBar} edges={['top', 'left', 'right']} gap={theme.layout.cardGap}>
      <LevelTabs options={options} value={levelId ?? options[0]!.value} onChange={setLevelId} soonLabel={copy.course.levelBadgeSoon} />
      {level ? (
        <Reveal key={level.id}>
          <LevelHeader
            code={level.code}
            title={level.title}
            description={level.description}
            canDo={level.canDo}
            progress={levelCompletion(level, progress)}
            comingSoon={comingSoon}
            comingSoonLabel={copy.course.unitComingSoon}
            skipLabel={copy.course.skipLevel}
            onSkip={canSkip ? () => setSkipOpen(true) : undefined}
          />
        </Reveal>
      ) : null}
      {comingSoon ? (
        <Card variant="filled">
          <EmptyState icon="rocket" title={copy.course.comingSoonTitle} message={copy.course.comingSoonBody} />
        </Card>
      ) : cards.length === 0 ? (
        <EmptyState icon="book" title={copy.course.emptyTitle} message={copy.course.emptyBody} />
      ) : (
        cards.map((c, i) => (
          <Reveal key={c.unit.id} index={i + 1}>
            <UnitCardView card={c} index={i} onOpen={() => nav.unit(c.unit.id)} onTestOut={() => nav.testOut(c.unit.id)} />
          </Reveal>
        ))
      )}

      <BottomSheet
        visible={skipOpen}
        onClose={() => setSkipOpen(false)}
        title={copy.course.skipTitle}
        footer={
          <>
            <Button
              label={copy.course.skipStart}
              icon="skip"
              fullWidth
              disabled={!levelAvail.allowed}
              onPress={() => {
                setSkipOpen(false);
                if (level) nav.testOut(level.id);
              }}
            />
            <Button label={copy.course.skipCancel} variant="ghost" fullWidth onPress={() => setSkipOpen(false)} />
          </>
        }
      >
        <View style={{ gap: theme.spacing.md }}>
          <Text variant="body" color="textMuted">
            {copy.course.skipBody}
          </Text>
          {!levelAvail.allowed ? <Banner tone="warning" message={copy.course.skipCooldown.replace('{m}', cooldownLabel(levelAvail.remainingMs))} /> : null}
        </View>
      </BottomSheet>
    </Screen>
  );
}
