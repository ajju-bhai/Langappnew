import React, { useMemo, useState } from 'react';
import { View } from 'react-native';
import { AppBar, Banner, Button, Card, Chip, EmptyState, HeroSurface, Icon, IconBadge, IconButton, LessonRow, Screen, Tabs, Text, useTheme } from '../components/ui';
import { useCourseSrs, usePrefs, useSpelling, useTesterMode } from '@/state/hooks';
import { useRouter } from 'expo-router';
import { t } from '@/i18n/ui.en';
import { ListSkeleton } from '../components/Skeletons';
import { Reveal } from '../components/Reveal';
import { copy } from '../copy';
import { SKILL_ICON } from '../logic/mastery';
import { genreLabel, practiceLessons, writingTasks, type WritingTaskItem } from '../logic/practice';
import { useLearn, useLearnNav } from '../useLearn';
import { useStartLesson } from '../useStartLesson';

type PracticeTab = 'speak' | 'listen' | 'write';
const PAGE = 8;

function WritingCard({ task, onPress }: { task: WritingTaskItem; onPress: () => void }) {
  const theme = useTheme();
  const status = task.lastScore !== undefined ? copy.practice.lastScore.replace('{n}', String(task.lastScore)) : task.hasDraft ? copy.practice.draft : copy.practice.notStarted;
  return (
    <Card onPress={onPress} accessibilityLabel={`${task.title}. ${task.prompt}. ${status}`} style={{ gap: theme.spacing.sm }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}>
        <IconBadge icon={task.kind === 'essay' ? 'essay' : 'writing'} tone="writing" size={44} />
        <View style={{ flex: 1 }}>
          <Text variant="title">{task.title}</Text>
          <Text variant="caption" color="textMuted">
            {[task.levelCode, task.genre ? genreLabel(task.genre) : null, copy.practice.words.replace('{min}', String(task.minWords)).replace('{max}', String(task.maxWords))].filter(Boolean).join('  ·  ')}
          </Text>
        </View>
        <Icon name="chevron" size={22} color="textSubtle" />
      </View>
      <Text variant="bodySm" color="textMuted" numberOfLines={2}>
        {task.prompt}
      </Text>
      <View style={{ flexDirection: 'row' }}>
        <Chip variant="status" tone={task.lastScore !== undefined ? 'success' : task.hasDraft ? 'warning' : 'neutral'} icon={task.lastScore !== undefined ? 'check' : task.hasDraft ? 'pencil' : undefined} label={status} />
      </View>
    </Card>
  );
}

export function PracticeScreen() {
  const theme = useTheme();
  const { loading, info, progress } = useLearn();
  const nav = useLearnNav();
  const { start, sheet } = useStartLesson();
  const { prefs } = usePrefs();
  const { unlockOptions } = useTesterMode();
  const { cards, getDue } = useCourseSrs();
  const spelling = useSpelling();
  const router = useRouter();
  const [tab, setTab] = useState<PracticeTab>('speak');
  const [expanded, setExpanded] = useState(false);

  const course = info?.course;
  const speaking = useMemo(() => (course ? practiceLessons(course, progress, 'speaking', unlockOptions) : []), [course, progress, unlockOptions]);
  const listening = useMemo(() => (course ? practiceLessons(course, progress, 'listening', unlockOptions) : []), [course, progress, unlockOptions]);
  const writing = useMemo(() => (course ? writingTasks(course, progress, unlockOptions) : []), [course, progress, unlockOptions]);
  const due = getDue(Date.now()).length;

  const appBar = (scrollY: import('react-native-reanimated').SharedValue<number>) => (
    <AppBar variant="large" title={copy.practice.title} subtitle={copy.practice.subtitle} scrollY={scrollY} actions={<IconButton icon="settings" label={t('settings.title')} onPress={nav.settings} />} />
  );

  if (loading) {
    return (
      <Screen appBar={appBar} edges={['top', 'left', 'right']}>
        <ListSkeleton rows={4} height={72} />
      </Screen>
    );
  }

  const count = tab === 'speak' ? speaking.length : tab === 'listen' ? listening.length : writing.length;
  const shown = expanded ? count : Math.min(count, PAGE);
  const lessonList = tab === 'speak' ? speaking : listening;

  return (
    <Screen appBar={appBar} edges={['top', 'left', 'right']} gap={theme.layout.cardGap}>
      <Reveal>
        <HeroSurface padding={theme.spacing.lg}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.base }}>
            <View style={{ width: 52, height: 52, borderRadius: theme.radius.lg, backgroundColor: theme.hero.glass, borderWidth: 1, borderColor: theme.hero.glassBorder, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="cards" size={28} color={theme.hero.on} />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text variant="h3" color={theme.hero.on}>
                {copy.practice.reviewTitle}
              </Text>
              <Text variant="bodySm" color={theme.hero.onMuted}>
                {due > 0 ? (due === 1 ? copy.practice.reviewDueOne : copy.practice.reviewDue.replace('{n}', String(due))) : cards.length === 0 ? copy.practice.reviewNone : copy.practice.reviewCaughtUp}
              </Text>
            </View>
          </View>
          {cards.length > 0 ? (
            <Button label={copy.practice.reviewCta} icon="play" fullWidth onPress={nav.review} variant={due > 0 ? 'onHero' : 'glass'} style={{ marginTop: theme.spacing.base }} />
          ) : null}
        </HeroSurface>
      </Reveal>

      {spelling.words.length > 0 ? (
        <Reveal index={1}>
          <Card onPress={() => router.push('/spelling')} accessibilityLabel={`${copy.practice.spellingTitle}. ${copy.practice.spellingKnown(spelling.overview.known, spelling.overview.total)}`} testID="practice-spelling" style={{ gap: theme.spacing.sm }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}>
              <IconBadge icon="pencil" tone="vocabulary" size={48} />
              <View style={{ flex: 1, gap: 2 }}>
                <Text variant="title">{copy.practice.spellingTitle}</Text>
                <Text variant="caption" color="textMuted">
                  {spelling.overview.due > 0 ? copy.practice.spellingDue(spelling.overview.due) : copy.practice.spellingKnown(spelling.overview.known, spelling.overview.total)}
                </Text>
              </View>
              <Icon name="chevron" size={22} color="textSubtle" />
            </View>
            <Text variant="bodySm" color="textMuted">
              {copy.practice.spellingBody}
            </Text>
          </Card>
        </Reveal>
      ) : null}

      <Tabs
        items={[
          { key: 'speak', label: copy.practice.speak, icon: 'speaking' },
          { key: 'listen', label: copy.practice.listen, icon: 'listening' },
          { key: 'write', label: copy.practice.write, icon: 'writing' },
        ]}
        value={tab}
        onChange={(k) => {
          setTab(k as PracticeTab);
          setExpanded(false);
        }}
      />

      {tab === 'speak' && prefs.speakingMode === 'off' ? <Banner tone="info" title={copy.practice.speakingOff} message={copy.practice.speakingOffBody} actionLabel={copy.practice.openSettings} onAction={nav.settings} /> : null}

      {count === 0 ? (
        <EmptyState
          icon={tab === 'speak' ? 'speaking' : tab === 'listen' ? 'listening' : 'writing'}
          title={tab === 'speak' ? copy.practice.speakEmpty : tab === 'listen' ? copy.practice.listenEmpty : copy.practice.writeEmpty}
          message={tab === 'speak' ? copy.practice.speakEmptyBody : tab === 'listen' ? copy.practice.listenEmptyBody : copy.practice.writeEmptyBody}
        />
      ) : tab === 'write' ? (
        <View style={{ gap: theme.spacing.md }}>
          {writing.slice(0, shown).map((w) => (
            <WritingCard key={w.exerciseId} task={w} onPress={() => nav.write(w.exerciseId)} />
          ))}
        </View>
      ) : (
        <View style={{ gap: theme.spacing.sm }}>
          {lessonList.slice(0, shown).map((p) => (
            <LessonRow
              key={p.lesson.id}
              title={p.lesson.title}
              skillIcon={SKILL_ICON[p.lesson.skill]}
              minutes={p.lesson.estMinutes}
              state={p.done ? 'done' : p.unlocked ? 'available' : 'soft_locked'}
              score={p.score}
              subtitle={`${p.level.code} · ${p.unit.title}`}
              onPress={() => start(p.lesson.id)}
            />
          ))}
        </View>
      )}

      {count > PAGE ? <Button label={expanded ? copy.practice.showLess : copy.practice.showMore} variant="ghost" onPress={() => setExpanded((e) => !e)} /> : null}
      {sheet}
    </Screen>
  );
}
