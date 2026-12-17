import React from 'react';
import { View } from 'react-native';
import { AppBar, Button, Card, EmptyState, HeroPill, PressableScale, HeroSurface, Icon, IconBadge, IconButton, LessonRow, ProgressBar, Screen, SectionHeader, Text, useTheme, Chip } from '../components/ui';
import { useActivity, useContinue, useCourseSrs, useStreak, useTesterMode } from '@/state/hooks';
import { useStreakCalendar } from '@/features/play/StreakCalendarSheet';
import { QuestsCard } from '@/features/play/QuestsCard';
import { TesterChip } from '@/features/tester/TesterChip';
import { useRouter } from 'expo-router';
import { metWords, unitCompletion } from '@/core';
import { wordsCopy } from '@/features/play/copy';
import { t } from '@/i18n/ui.en';
import { GoalCard, StreakCard } from '../components/GoalCards';
import { Reveal } from '../components/Reveal';
import { SkillsStrip } from '../components/SkillsStrip';
import { HomeSkeleton } from '../components/Skeletons';
import { copy } from '../copy';
import { goalRecommendations, weeklyGrammar } from '../logic/recommend';
import { SKILL_ICON, skillStrip } from '../logic/mastery';
import { SwitchLearnerButton } from '@/features/profiles/SwitchLearnerButton';
import { LanguagePill, useLanguages } from '@/features/profiles/LanguagesSheet';
import { learnerLanguages, splitLanguages } from '@/features/profiles/logic/languages';
import { useLearn, useLearnNav } from '../useLearn';
import { useStartLesson } from '../useStartLesson';

export function HomeScreen() {
  const theme = useTheme();
  const { loading, profile, info, progress, streakNow } = useLearn();
  const nav = useLearnNav();
  const { start, sheet } = useStartLesson();
  const act = useActivity();
  const cont = useContinue();
  const { cards, getDue } = useCourseSrs();
  const { unlockOptions } = useTesterMode();
  const router = useRouter();
  const languages = useLanguages();
  const streak = useStreak();
  const calendar = useStreakCalendar();
  const langs = React.useMemo(() => (profile ? learnerLanguages(profile, progress) : []), [profile, progress]);
  const nowLang = langs.find((l) => l.current);
  const learningCount = splitLanguages(langs).learning.length;

  const dueCount = getDue(Date.now()).length;
  // Words met in this language only (wordsKnown holds every language the learner studies).
  const wordCount = React.useMemo(() => (info ? metWords(info.course, progress).length : 0), [info, progress]);
  const hour = new Date().getHours();
  const greeting = hour < 12 ? copy.home.morning : hour < 18 ? copy.home.afternoon : copy.home.evening;
  const isAdult = profile?.track === 'adult';
  const recs = React.useMemo(() => (info && isAdult ? goalRecommendations(info.course, progress, profile?.goal, 3, unlockOptions) : []), [info, progress, isAdult, profile?.goal, unlockOptions]);
  const grammar = React.useMemo(() => (info && !isAdult ? weeklyGrammar(info.course, progress, 3, unlockOptions) : []), [info, progress, isAdult, unlockOptions]);
  const chips = React.useMemo(() => skillStrip(info?.course, act.mastery), [info, act.mastery]);

  const appBar = (scrollY: import('react-native-reanimated').SharedValue<number>) => (
    <AppBar
      variant="small"
      // The name gets the whole line so it is never cut short; the greeting moves to the small line under it.
      title={profile?.name?.trim() || greeting}
      subtitle={profile?.name?.trim() ? (cont ? `${greeting} · ${cont.level.code} ${cont.level.title}` : greeting) : cont ? `${cont.level.code} · ${cont.level.title}` : undefined}
      scrollY={scrollY}
      actions={
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <IconButton icon="settings" label={t('settings.title')} onPress={nav.settings} testID="home-settings" />
          <SwitchLearnerButton />
        </View>
      }
    />
  );

  if (loading) {
    return (
      <Screen appBar={appBar} edges={['top', 'left', 'right']}>
        <HomeSkeleton />
      </Screen>
    );
  }

  const goalLabel = profile?.goal ? copy.goals[profile.goal] : undefined;
  let idx = 0;

  return (
    <Screen appBar={appBar} edges={['top', 'left', 'right']} gap={theme.layout.cardGap}>
      <TesterChip onPress={() => router.push('/tester')} />
      <Reveal index={idx++}>
        {cont ? (
          <HeroSurface padding={theme.spacing.lg} testID="home-hero">
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: theme.spacing.lg }}>
              {nowLang && profile ? (
                <LanguagePill glyph={nowLang.glyph} title={nowLang.title} count={learningCount} ink={theme.hero.on} glass={theme.hero.glass} border={theme.hero.glassBorder} onPress={() => languages.open(profile)} testID="home-language" />
              ) : null}
              <HeroPill>
                <Icon name="flame" size={14} color={theme.colors.streak} />
                <Text variant="label" color={theme.hero.on}>
                  {streakNow === 1 ? copy.home.statStreakOne : copy.home.statStreak.replace('{n}', String(streakNow))}
                </Text>
              </HeroPill>
              <HeroPill>
                <Icon name="star" size={14} color={theme.colors.star} />
                <Text variant="label" color={theme.hero.on}>
                  {copy.home.statXp.replace('{n}', String(progress.xp))}
                </Text>
              </HeroPill>
              <PressableScale
                onPress={() => router.push('/learn/words')}
                accessibilityRole="button"
                accessibilityLabel={copy.home.statWords.replace('{n}', String(wordCount))}
                accessibilityHint={wordsCopy.title}
                hitSlop={9}
                testID="home-words"
              >
                <HeroPill>
                  <Icon name="vocabulary" size={14} color={theme.hero.on} />
                  <Text variant="label" color={theme.hero.on}>
                    {copy.home.statWords.replace('{n}', String(wordCount))}
                  </Text>
                  <Icon name="chevron" size={14} color={theme.hero.onMuted} />
                </HeroPill>
              </PressableScale>
            </View>
            <Text variant="overline" color={theme.hero.onMuted}>
              {cont.lessonNumber === 1 && unitCompletion(cont.unit, progress, cont.level.id) === 0 ? copy.home.startOverline : copy.home.continueOverline}
            </Text>
            <Text variant="h1" color={theme.hero.on} accessibilityRole="header" style={{ marginTop: theme.spacing.xs }}>
              {cont.lesson.title}
            </Text>
            <Text variant="bodySm" color={theme.hero.onMuted} style={{ marginTop: theme.spacing.xs }}>
              {`${cont.unit.title} · ${copy.home.lessonOf.replace('{n}', String(cont.lessonNumber)).replace('{total}', String(cont.lessonCount))} · ${cont.lesson.estMinutes} min`}
            </Text>
            <View style={{ marginTop: theme.spacing.lg, gap: theme.spacing.xs }}>
              <ProgressBar value={unitCompletion(cont.unit, progress, cont.level.id)} height={6} color={theme.hero.on} trackColor={theme.hero.glass} label={`${cont.unit.title} progress`} />
              <Text variant="caption" color={theme.hero.onMuted}>
                {copy.home.unitPct.replace('{n}', String(Math.round(unitCompletion(cont.unit, progress, cont.level.id) * 100)))}
              </Text>
            </View>
            <Button
              label={cont.lessonNumber === 1 && unitCompletion(cont.unit, progress, cont.level.id) === 0 ? copy.home.startCta : copy.home.continueCta}
              icon="play"
              variant="onHero"
              size="lg"
              fullWidth
              onPress={() => start(cont.lesson.id)}
              style={{ marginTop: theme.spacing.lg }}
            />
          </HeroSurface>
        ) : (
          <Card variant="outlined">
            <EmptyState icon="trophy" title={copy.home.allDoneTitle} message={copy.home.allDoneBody} actionLabel={copy.home.seeCourse} onAction={nav.course} />
          </Card>
        )}
      </Reveal>

      <Reveal index={idx++} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.layout.cardGap }}>
        <GoalCard minutes={act.goal.minutes} goal={act.goal.goal} ratio={act.goal.ratio} reached={act.goal.reached} xp={act.today.xp} />
        <StreakCard days={streakNow} practisedToday={streak.status.practisedToday} freezes={streak.status.freezes} onPress={calendar.open} />
      </Reveal>

      <Reveal index={idx++}>
        <QuestsCard />
      </Reveal>

      {cards.length > 0 ? (
        <Reveal index={idx++}>
          <Card
            onPress={dueCount > 0 ? nav.review : nav.practice}
            accessibilityLabel={dueCount > 0 ? (dueCount === 1 ? copy.home.reviewOne : copy.home.reviewTitle.replace('{n}', String(dueCount))) : copy.home.reviewNone}
            style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md, minHeight: theme.minTarget + 24 }}
          >
            <IconBadge icon="cards" tone={dueCount > 0 ? 'secondary' : 'neutral'} size={44} />
            <View style={{ flex: 1 }}>
              <Text variant="title">{dueCount === 0 ? copy.home.reviewNone : dueCount === 1 ? copy.home.reviewOne : copy.home.reviewTitle.replace('{n}', String(dueCount))}</Text>
              <Text variant="bodySm" color="textMuted">
                {dueCount > 0 ? copy.home.reviewBody.replace('{m}', String(Math.max(1, Math.round(dueCount * 0.3)))) : copy.home.reviewNoneBody}
              </Text>
            </View>
            <Icon name="chevron" size={22} color="textSubtle" />
          </Card>
        </Reveal>
      ) : null}

      <Reveal index={idx++}>
        <SectionHeader title={copy.home.skills} subtitle={copy.home.skillsHint} />
        <SkillsStrip chips={chips} onPress={nav.practice} />
      </Reveal>

      {isAdult && recs.length > 0 ? (
        <Reveal index={idx++}>
          <SectionHeader title={goalLabel ? copy.home.goalPicksFor.replace('{goal}', goalLabel) : copy.home.goalPicks} />
          <View style={{ gap: theme.spacing.md }}>
            {recs.map((r) => {
              const done = r.unit.lessons.filter((l) => progress.completedLessons[l.id]).length;
              return (
                <Card
                  key={r.unit.id}
                  onPress={() => nav.unit(r.unit.id)}
                  accessibilityLabel={`${r.unit.title}, level ${r.level.code}. ${r.unlocked ? copy.home.unitProgress.replace('{done}', String(done)).replace('{total}', String(r.unit.lessons.length)) : copy.home.lockedUnit}`}
                  style={{ gap: theme.spacing.md }}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}>
                    <IconBadge icon={r.unlocked ? 'book' : 'lock'} tone={r.unlocked ? 'primary' : 'neutral'} size={44} />
                    <View style={{ flex: 1 }}>
                      <Text variant="title">{r.unit.title}</Text>
                      <Text variant="bodySm" color="textMuted">
                        {r.unlocked ? copy.home.unitProgress.replace('{done}', String(done)).replace('{total}', String(r.unit.lessons.length)) : copy.home.lockedUnit}
                      </Text>
                    </View>
                    <Chip variant="status" tone={r.goalMatch ? 'primary' : 'neutral'} label={r.level.code} />
                  </View>
                  {r.unlocked ? <ProgressBar value={r.completion} height={6} label={`${r.unit.title} progress`} /> : null}
                </Card>
              );
            })}
          </View>
        </Reveal>
      ) : null}

      {!isAdult && grammar.length > 0 ? (
        <Reveal index={idx++}>
          <SectionHeader title={copy.home.weekGrammar} subtitle={copy.home.weekGrammarHint} />
          <View style={{ gap: theme.spacing.sm }}>
            {grammar.map((g) => (
              <LessonRow key={g.lesson.id} title={g.lesson.title} skillIcon={SKILL_ICON.grammar} minutes={g.lesson.estMinutes} subtitle={g.unit.title} state="available" onPress={() => start(g.lesson.id)} />
            ))}
          </View>
        </Reveal>
      ) : null}
      {sheet}
      {languages.ui}
      {calendar.ui}
    </Screen>
  );
}
