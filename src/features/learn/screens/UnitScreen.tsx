import React, { useMemo } from 'react';
import { View } from 'react-native';
import { AppBar, Banner, Button, Card, Chip, EmptyState, HeroSurface, Icon, IconBadge, LessonRow, ProgressBar, Screen, SectionHeader, Text, skillToneForIcon, toneColors, useTheme } from '../components/ui';
import { findUnit, levelOfUnit } from '@/core';
import { useTestOuts, useTesterMode } from '@/state/hooks';
import { ListSkeleton } from '../components/Skeletons';
import { Reveal } from '../components/Reveal';
import { copy } from '../copy';
import { buildLessonViews, buildUnitCards, cooldownLabel } from '../logic/course';
import { SKILL_ICON, SKILL_LABEL } from '../logic/mastery';
import { useLearn, useLearnNav } from '../useLearn';
import { useStartLesson } from '../useStartLesson';

export function UnitScreen({ unitId }: { unitId: string }) {
  const theme = useTheme();
  const { loading, profile, info, progress } = useLearn();
  const nav = useLearnNav();
  const { start, sheet } = useStartLesson();
  const { availability } = useTestOuts();
  const { unlockOptions } = useTesterMode();

  const unit = info ? findUnit(info.course, unitId) : undefined;
  const level = info && unit ? levelOfUnit(info.course, unit.id) : undefined;
  const views = useMemo(() => (info && unit && profile ? buildLessonViews(info.course, unit, progress, profile, unlockOptions) : []), [info, unit, profile, progress, unlockOptions]);
  const card = useMemo(() => (info && unit && level ? buildUnitCards(info.course, level, progress, Date.now(), unlockOptions).find((c) => c.unit.id === unit.id) : undefined), [info, unit, level, progress, unlockOptions]);

  const bar = <AppBar title={unit?.title ?? copy.course.title} subtitle={level ? `${level.code} · ${level.title}` : undefined} onBack={nav.back} />;

  if (loading) {
    return (
      <Screen appBar={bar}>
        <ListSkeleton rows={3} height={72} />
      </Screen>
    );
  }
  if (!unit || !level || !card) {
    return (
      <Screen appBar={<AppBar title={copy.course.title} onBack={nav.back} />}>
        <EmptyState icon="search" title={copy.unit.notFoundTitle} message={copy.unit.notFoundBody} actionLabel={copy.unit.toCourse} onAction={nav.course} />
      </Screen>
    );
  }

  const next = views.find((v) => v.state !== 'done' && v.access !== 'blocked');
  const allDone = views.length > 0 && views.every((v) => v.state === 'done');
  const avail = availability(unit.id);
  const footer = next ? (
    <Button label={card.doneLessons > 0 ? copy.home.continueCta : copy.home.startCta} icon="play" size="lg" fullWidth onPress={() => start(next.lesson.id)} />
  ) : allDone ? (
    <Button label={copy.unit.review} variant="tonal" size="lg" fullWidth onPress={() => start(views[0]!.lesson.id)} />
  ) : undefined;

  return (
    <Screen appBar={bar} footer={footer} gap={theme.layout.cardGap}>
      <Reveal>
        {!theme.isKids ? (
          <HeroSurface padding={theme.spacing.lg}>
            <Text variant="overline" color={theme.hero.onMuted}>{`${level.code} · ${level.title}`}</Text>
            <Text variant="h2" color={theme.hero.on} accessibilityRole="header" style={{ marginTop: theme.spacing.xs }}>
              {unit.title}
            </Text>
            <Text variant="bodySm" color={theme.hero.onMuted} style={{ marginTop: theme.spacing.sm }}>
              {unit.description}
            </Text>
            <View style={{ marginTop: theme.spacing.lg, gap: theme.spacing.xs }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: theme.spacing.sm }}>
                <Text variant="label" color={theme.hero.on}>
                  {copy.home.unitProgress.replace('{done}', String(card.doneLessons)).replace('{total}', String(card.totalLessons))}
                </Text>
                <Text variant="label" color={theme.hero.onMuted}>
                  {copy.course.minutes.replace('{n}', String(card.minutes))}
                </Text>
              </View>
              <ProgressBar value={card.completion} height={8} color={theme.hero.on} trackColor={theme.hero.glass} label={`${unit.title} progress`} />
            </View>
          </HeroSurface>
        ) : (
        <Card variant="filled" tone="primary" padding="lg" style={{ gap: theme.spacing.md }}>
          <Text variant="body" color="onPrimaryContainer">
            {unit.description}
          </Text>
          <View style={{ gap: theme.spacing.xs }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: theme.spacing.sm }}>
              <Text variant="label" color="onPrimaryContainer">
                {copy.home.unitProgress.replace('{done}', String(card.doneLessons)).replace('{total}', String(card.totalLessons))}
              </Text>
              <Text variant="label" color="onPrimaryContainer">
                {copy.course.minutes.replace('{n}', String(card.minutes))}
              </Text>
            </View>
            <ProgressBar value={card.completion} height={8} label={`${unit.title} progress`} tone={allDone ? 'success' : 'primary'} />
          </View>
          {card.testedOut ? <Chip variant="status" tone="success" icon="check" label={copy.course.testedOut} /> : null}
        </Card>
        )}
      </Reveal>

      {card.testedOut ? <Banner tone="success" message={copy.unit.testedOutBanner} /> : null}
      {card.canTestOut ? (
        <Banner
          tone="info"
          message={avail.allowed ? copy.unit.testOutBanner : copy.course.skipCooldown.replace('{m}', cooldownLabel(avail.remainingMs))}
          actionLabel={avail.allowed ? copy.course.testOut : undefined}
          onAction={avail.allowed ? () => nav.testOut(unit.id) : undefined}
        />
      ) : null}

      {unit.objectives.length > 0 ? (
        <Reveal index={1}>
          <SectionHeader title={copy.unit.objectives} />
          <Card tint={theme.isKids ? undefined : 'success'} style={{ gap: theme.spacing.md }}>
            {unit.objectives.map((o) => (
              <View key={o} style={{ flexDirection: 'row', gap: theme.spacing.md, alignItems: 'flex-start' }}>
                {theme.isKids ? (
                  <View style={{ marginTop: 2 }}>
                    <Icon name="check-circle" size={20} color="primaryText" />
                  </View>
                ) : (
                  <IconBadge icon="check" tone="success" size={26} shape="circle" onTint />
                )}
                <Text variant="body" style={{ flex: 1 }}>
                  {o}
                </Text>
              </View>
            ))}
          </Card>
        </Reveal>
      ) : null}

      {unit.skills.length > 0 ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm }}>
          {unit.skills.map((s) => {
            if (theme.isKids) return <Chip key={s} variant="status" icon={SKILL_ICON[s]} label={SKILL_LABEL[s]} />;
            // Teens and adults: each skill pill wears its own colour family.
            const pair = toneColors(theme, skillToneForIcon(SKILL_ICON[s]) ?? 'primary');
            return (
              <View key={s} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 32, paddingHorizontal: theme.spacing.md, borderRadius: theme.radius.pill, backgroundColor: pair.bg }}>
                <Icon name={SKILL_ICON[s]} size={16} color={pair.fg} />
                <Text variant="label" color={pair.fg}>
                  {SKILL_LABEL[s]}
                </Text>
              </View>
            );
          })}
        </View>
      ) : null}

      <Reveal index={2}>
        <SectionHeader title={copy.unit.lessons} />
        <View style={{ gap: theme.spacing.sm }}>
          {views.map((v) => (
            <LessonRow
              key={v.lesson.id}
              title={`${v.number}. ${v.lesson.title}`}
              skillIcon={SKILL_ICON[v.lesson.skill]}
              minutes={v.lesson.estMinutes}
              state={v.state}
              score={v.score}
              subtitle={SKILL_LABEL[v.lesson.skill]}
              onPress={() => start(v.lesson.id)}
            />
          ))}
        </View>
      </Reveal>
      {sheet}
    </Screen>
  );
}
