import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, View, useWindowDimensions } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { useRouter } from 'expo-router';
import { unitCompletion, type Level, type Unit } from '../../core';
import { Avatar, BottomSheet, Button, Chip, HeroSurface, PressableScale, ProgressBar, Screen, Text, useToast } from '../../components';
import { useTheme } from '../../design/theme';
import { CANDY_ORDER, kidsLevelHero, type CandyColor } from '../../design/tokens';
import { Icon } from '../../icons/Icon';
import { LanguagePill, useLanguages } from '../profiles/LanguagesSheet';
import { useLearnerSwitcher } from '../profiles/LearnerSwitcher';
import { avatarEmoji } from '../profiles/logic/learners';
import { learnerLanguages, splitLanguages } from '../profiles/logic/languages';
import { useActiveProfile, useCoursePath, useLessonAccess, useParental, useProgress, useSpelling, useStreak, useTestOuts, useTesterMode } from '../../state/hooks';
import { playCopy } from '../play/copy';
import { useStreakCalendar } from '../play/StreakCalendarSheet';
import { TesterChip } from '../tester/TesterChip';
import { testerCopy } from '../tester/copy';
import { levelPickerOptions } from '../tester/logic/panel';
import { kidsCopy as copy } from './copy';
import { KidsPicture } from './KidsPicture';
import { mapColumns, mapFocus, nodeState, snakeHeight, snakePoints, snakeTrail, type NodeState } from './logic';
import { CandyBubble, CornerBadge, KidsStatPill } from './parts';

const NODE = 56;
/** Units cycle through every candy colour except sun, which is kept for the current lesson. */
const UNIT_CANDY = CANDY_ORDER.filter((k) => k !== 'sun');
/** Height of one row of lesson stones (stone, its star badge and a little air). */
const ROW = 84;

/** One lesson stone in its unit's colour. The current one is orange, a bit bigger, and pulses. */
function LessonNode({ state, title, number, stars, x, y, candy, onPress }: { state: NodeState; title: string; number: number; stars: number; x: number; y: number; candy: CandyColor; onPress: () => void }) {
  const theme = useTheme();
  const reduce = useReducedMotion();
  const pulse = useSharedValue(1);
  useEffect(() => {
    if (state !== 'current' || reduce) {
      pulse.value = 1;
      return;
    }
    pulse.value = withRepeat(withSequence(withTiming(1.16, { duration: 700, easing: Easing.inOut(Easing.quad) }), withTiming(1, { duration: 700, easing: Easing.inOut(Easing.quad) })), -1);
  }, [state, reduce, pulse]);
  const ring = useAnimatedStyle(() => ({ transform: [{ scale: pulse.value }], opacity: state === 'current' ? 2 - pulse.value : 0 }));

  const { colors } = theme;
  const size = state === 'current' ? NODE + 8 : NODE;
  const palette: Record<NodeState, { bg: string; fg: string; edge: string; rim: string }> = {
    done: { bg: candy.fill, fg: candy.onFill, edge: candy.edge, rim: candy.edge },
    current: { bg: colors.primary, fg: colors.onPrimary, edge: colors.primaryPressed, rim: colors.primaryPressed },
    open: { bg: colors.surface, fg: candy.onContainer, edge: candy.edge, rim: candy.edge },
    locked: { bg: colors.disabledBg, fg: colors.disabledText, edge: colors.borderStrong, rim: colors.border },
  };
  const p = palette[state];
  const stateLabel = state === 'done' ? `done, ${stars} stars` : state === 'current' ? 'next lesson' : state === 'locked' ? 'locked' : 'open';
  const box = NODE + 20;
  return (
    <View style={{ position: 'absolute', left: x - box / 2, top: y - box / 2 - 6, width: box, height: box, alignItems: 'center', justifyContent: 'center' }}>
      {state === 'current' ? <Animated.View pointerEvents="none" style={[{ position: 'absolute', width: NODE + 20, height: NODE + 20, borderRadius: (NODE + 20) / 2, backgroundColor: colors.primaryContainer }, ring]} /> : null}
      <PressableScale
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`Lesson ${number}, ${title}, ${stateLabel}`}
        accessibilityState={{ disabled: state === 'locked' }}
        testID={state === 'current' ? 'kids-current-stone' : undefined}
        style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: p.bg, borderWidth: 3, borderColor: p.rim, borderBottomWidth: 7, borderBottomColor: p.edge, alignItems: 'center', justifyContent: 'center' }}
      >
        {state === 'open' ? (
          <Text variant="h3" color={p.fg} allowFontScaling={false}>
            {number}
          </Text>
        ) : (
          <Icon name={state === 'done' ? 'check' : state === 'locked' ? 'lock' : 'play'} size={state === 'current' ? 32 : state === 'done' ? 28 : 24} color={p.fg} />
        )}
      </PressableScale>
      {state === 'done' ? (
        <View style={{ position: 'absolute', bottom: -2, flexDirection: 'row', gap: 1, backgroundColor: colors.surface, borderRadius: theme.radius.pill, borderWidth: 2, borderColor: colors.border, paddingHorizontal: 4, paddingVertical: 1 }}>
          {[1, 2, 3].map((n) => (
            <Icon key={n} name={n <= stars ? 'star' : 'star-outline'} size={12} color={n <= stars ? 'star' : 'textSubtle'} />
          ))}
        </View>
      ) : null}
    </View>
  );
}

interface Pending {
  lessonId: string;
  buildsOn?: string;
}

export function MapScreen() {
  const theme = useTheme();
  const router = useRouter();
  const toast = useToast();
  const { width } = useWindowDimensions();
  const profile = useActiveProfile();
  const path = useCoursePath();
  const { progress, streakNow } = useProgress();
  const spelling = useSpelling();
  const calendar = useStreakCalendar();
  const shields = useStreak().status.freezes;
  const play = playCopy.kids;
  const languages = useLanguages();
  const switcher = useLearnerSwitcher();
  const langs = useMemo(() => (profile ? learnerLanguages(profile, progress) : []), [profile, progress]);
  const nowLang = langs.find((l) => l.current);
  const learningCount = splitLanguages(langs).learning.length;
  const { parental } = useParental();
  const accessFor = useLessonAccess();
  const { availability } = useTestOuts();
  const { testerMode } = useTesterMode();
  const [pending, setPending] = useState<Pending | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  /** Tester mode only: show every level at once. */
  const [showAll, setShowAll] = useState(false);
  /** The level shown, and the unit opened; both start where the next lesson is. */
  const [levelPick, setLevelPick] = useState<string | null>(null);
  const [unitPick, setUnitPick] = useState<string | null | undefined>(undefined);

  const usable = width - theme.layout.gutter * 2;
  const name = profile?.name?.trim() || copy.friend;
  const allowSkip = parental?.allowSkip === true && !testerMode;

  const levels = useMemo(() => {
    if (!path) return [];
    let offset = 0;
    return path.course.levels.map((level) => {
      const units = level.units.map((unit, i) => ({ unit, open: path.unlockedFlags[offset + i] ?? false }));
      offset += level.units.length;
      return { level, units };
    });
  }, [path]);
  const currentId = path?.next?.lessonId;
  const focus = useMemo(() => mapFocus(levels.map((l) => ({ id: l.level.id, units: l.units })), currentId), [levels, currentId]);

  if (!profile || !path) return null;

  const levelId = levelPick ?? focus.levelId;
  const openUnitId = unitPick === undefined ? focus.unitId : unitPick;

  const openLesson = (lessonId: string) => {
    const { access, buildsOn } = accessFor(lessonId);
    if (access === 'open') router.push(`/lesson/${lessonId}`);
    else if (access === 'soft_locked') setPending({ lessonId, buildsOn: buildsOn?.title });
    else toast.show({ message: copy.lockedToast, tone: 'info' });
  };

  const startTest = (scopeId: string) => {
    const a = availability(scopeId);
    if (!a.allowed) {
      toast.show({ message: copy.testOutWait(Math.max(1, Math.ceil(a.remainingMs / 60000))), tone: 'info' });
      return;
    }
    router.push(`/lesson/test/${scopeId}`);
  };

  const isDone = (lessonId: string) => progress.completedLessons[lessonId] !== undefined;
  const cols = mapColumns(usable);

  /** Where the next lesson lives, for the "Next adventure" card. */
  const next = (() => {
    if (!currentId) return null;
    for (const { level, units } of levels)
      for (const { unit } of units) {
        const lesson = unit.lessons.find((l) => l.id === currentId);
        if (lesson) return { lesson, unit, level };
      }
    return null;
  })();

  const pickLevel = (id: string) => {
    setShowAll(false);
    setLevelPick(id);
    const lv = levels.find((l) => l.level.id === id);
    const inLevel = lv?.units.some((u) => u.unit.id === focus.unitId);
    setUnitPick(inLevel ? focus.unitId : (lv?.units.find((u) => u.open && u.unit.lessons.length > 0)?.unit.id ?? null));
  };

  const renderUnit = (level: Level, unit: Unit, open: boolean, unitIndex: number) => {
    const comingSoon = unit.status === 'coming_soon' || unit.lessons.length === 0;
    const pct = unitCompletion(unit, progress, level.id);
    const candy = theme.candy[UNIT_CANDY[unitIndex % UNIT_CANDY.length]!];
    const doneCount = unit.lessons.filter((l) => isDone(l.id)).length;
    const active = !comingSoon && open;
    const expanded = !comingSoon && openUnitId === unit.id;
    const hasNext = unit.lessons.some((l) => l.id === currentId);
    const height = snakeHeight(unit.lessons.length, cols, ROW);
    const points = snakePoints(unit.lessons.length, usable, cols, ROW, 6);
    const trail = snakeTrail(points, 30);
    const toggle = () => (comingSoon ? undefined : setUnitPick(expanded ? null : unit.id));
    /** A finished unit that is closed takes one slim line, so the unit you are on sits higher up the screen. */
    const slim = !expanded && !comingSoon && pct >= 1;
    return (
      <View key={unit.id} style={{ gap: theme.spacing.sm }}>
        <PressableScale
          onPress={toggle}
          disabled={comingSoon}
          testID={`kids-unit-${unitIndex}`}
          accessibilityRole="button"
          accessibilityState={{ expanded, disabled: comingSoon }}
          accessibilityLabel={`${unit.title}. ${comingSoon ? copy.comingSoon : copy.unitDone(Math.round(pct * 100))}${hasNext ? `. ${copy.nextHere}` : ''}`}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: theme.spacing.md,
            backgroundColor: active ? theme.colors.surface : theme.colors.surfaceAlt,
            borderColor: expanded ? candy.edge : theme.colors.border,
            borderWidth: 2,
            borderBottomWidth: 5,
            borderBottomColor: active ? candy.edge : theme.colors.border,
            borderRadius: theme.radius.lg,
            paddingHorizontal: theme.spacing.md,
            paddingVertical: slim ? 6 : theme.spacing.sm,
          }}
        >
          <View>
            <CandyBubble candy={candy} size={slim ? 36 : 48} dim={!active}>
              <KidsPicture id={unit.imageId ?? 'map'} size={slim ? 26 : 34} />
            </CandyBubble>
            {!comingSoon && pct >= 1 ? <CornerBadge size={slim ? 18 : 22} style={{ right: -4, top: -4 }} /> : null}
          </View>
          <View style={{ flex: 1, gap: 4 }}>
            <Text variant="label" color={active ? 'text' : 'textMuted'} numberOfLines={slim ? 1 : 2}>
              {unit.title}
            </Text>
            {comingSoon ? (
              <Chip variant="status" label={copy.comingSoon} tone="neutral" />
            ) : open && !slim ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
                <ProgressBar value={pct} height={10} color={candy.fill} trackColor={candy.container} label={unit.title} style={{ flex: 1 }} />
                <Text variant="caption" color={candy.onContainer}>{`${doneCount}/${unit.lessons.length}`}</Text>
              </View>
            ) : null}
          </View>
          {hasNext && !expanded ? (
            <View style={{ backgroundColor: theme.colors.primary, borderRadius: theme.radius.pill, paddingHorizontal: 10, minHeight: 28, justifyContent: 'center' }}>
              <Text variant="caption" color={theme.colors.onPrimary}>
                {copy.nextShort}
              </Text>
            </View>
          ) : null}
          {!comingSoon && !open && allowSkip ? <Chip variant="assist" label={copy.testOut} icon="skip" onPress={() => startTest(unit.id)} /> : null}
          {!comingSoon && !open && !allowSkip ? <Icon name="lock" size={22} color="textMuted" /> : null}
          {!comingSoon && (open || !allowSkip) ? <Icon name={expanded ? 'chevron-up' : 'chevron-down'} size={22} color="textMuted" /> : null}
        </PressableScale>
        {expanded ? (
          <View style={{ height: height + 6, width: usable }} testID={`kids-unit-${unitIndex}-stones`}>
            <Svg width={usable} height={height + 6} style={{ position: 'absolute' }} pointerEvents="none">
              <Path d={trail} stroke={active ? candy.container : theme.colors.border} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" fill="none" />
              <Path d={trail} stroke={active ? candy.edge : theme.colors.borderStrong} strokeWidth={3} strokeDasharray="1 12" strokeLinecap="round" fill="none" opacity={active ? 0.7 : 0.5} />
            </Svg>
            {unit.lessons.map((lesson, i) => {
              const state = nodeState({ done: isDone(lesson.id), isCurrent: lesson.id === currentId, access: open ? 'open' : accessFor(lesson.id).access });
              const pt = points[i]!;
              return <LessonNode key={lesson.id} state={state} title={lesson.title} number={i + 1} stars={progress.completedLessons[lesson.id]?.stars ?? 0} x={pt.x} y={pt.y} candy={candy} onPress={() => openLesson(lesson.id)} />;
            })}
          </View>
        ) : null}
      </View>
    );
  };

  const unitIndex = new Map(path.course.levels.flatMap((l) => l.units).map((u, i) => [u.id, i] as const));
  const pickerLevels = levelPickerOptions(path.course);
  const shownLevels = showAll ? levels : levels.filter((l) => l.level.id === levelId);
  return (
    <Screen
      edges={['top', 'left', 'right']}
      gap={theme.spacing.md}
      appBar={
        <View style={{ paddingHorizontal: theme.layout.gutter, paddingVertical: theme.spacing.xs, flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
          <PressableScale
            onPress={switcher.open}
            testID="kids-switch-learner"
            accessibilityRole="button"
            accessibilityLabel={`${name}. Switch learner`}
            style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm, minHeight: 48 }}
          >
            <View>
              <Avatar name={name} emoji={avatarEmoji(profile.avatar)} size={42} tint="sun" />
              <View style={{ position: 'absolute', right: -3, bottom: -2, width: 20, height: 20, borderRadius: 10, backgroundColor: theme.colors.primary, borderWidth: 2, borderColor: theme.colors.bg, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="swap" size={11} color={theme.colors.onPrimary} />
              </View>
            </View>
            <View style={{ flex: 1 }}>
              <Text variant="caption" color="textMuted" numberOfLines={1}>
                {copy.helloShort}
              </Text>
              <Text variant="title" numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.7} testID="kids-name">
                {name}
              </Text>
            </View>
          </PressableScale>
          <KidsStatPill compact icon="star" value={progress.stars} label={`${progress.stars} ${copy.stars}`} bg={theme.colors.warningContainer} edge={theme.colors.star} ink={theme.colors.onWarningContainer} iconColor={theme.colors.star} />
          <PressableScale
            onPress={calendar.open}
            testID="kids-streak"
            accessibilityRole="button"
            accessibilityLabel={`${streakNow} ${copy.streak}. ${shields > 0 ? play.freezes(shields) : play.freezesNone}`}
            accessibilityHint={play.calendarHint}
            hitSlop={{ top: (theme.minTarget - 48) / 2, bottom: (theme.minTarget - 48) / 2, left: 4, right: 4 }}
            style={{ minHeight: 48, justifyContent: 'center' }}
          >
            <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
              <KidsStatPill
                compact
                icon="flame"
                value={streakNow}
                label={`${streakNow} ${copy.streak}`}
                bg={theme.candy.rose.container}
                edge={streakNow > 0 ? theme.colors.streak : theme.colors.border}
                ink={theme.candy.rose.onContainer}
                iconColor={streakNow > 0 ? theme.colors.streak : theme.colors.textSubtle}
              />
              {shields > 0 ? (
                <View style={{ position: 'absolute', right: -4, top: -6, width: 20, height: 20, borderRadius: 10, backgroundColor: theme.candy.sky.container, borderWidth: 2, borderColor: theme.candy.sky.edge, alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name="shield" size={11} color={theme.candy.sky.onContainer} />
                </View>
              ) : null}
            </View>
          </PressableScale>
        </View>
      }
    >
      {testerMode ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: theme.spacing.sm }}>
          <TesterChip />
          <Chip
            variant="assist"
            label={showAll ? `${testerCopy.levelPicker}: All` : testerCopy.levelPicker}
            icon="map"
            onPress={() => setPickerOpen(true)}
            testID="kids-level-picker"
          />
        </View>
      ) : null}
      {next ? (
        <HeroSurface sparkles padding={theme.spacing.md} testID="kids-next-card">
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}>
            <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: theme.hero.glass, borderWidth: 2, borderColor: theme.hero.glassBorder, alignItems: 'center', justifyContent: 'center' }}>
              <KidsPicture id={next.unit.imageId ?? 'map'} size={38} />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text variant="caption" color={theme.hero.onMuted} numberOfLines={1}>
                {copy.nextUp}
              </Text>
              <Text variant="h3" color={theme.hero.on} numberOfLines={2}>
                {next.lesson.title}
              </Text>
            </View>
            <PressableScale
              onPress={() => openLesson(next.lesson.id)}
              testID="kids-next-lesson"
              accessibilityRole="button"
              accessibilityLabel={`${copy.letsGo} ${next.lesson.title}`}
              style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: theme.hero.on, borderBottomWidth: 5, borderBottomColor: theme.hero.stops[0], alignItems: 'center', justifyContent: 'center' }}
            >
              <Icon name="play" size={30} color={theme.hero.stops[1]} />
            </PressableScale>
          </View>
        </HeroSurface>
      ) : null}
      {spelling.words.length > 0 ? (
        <PressableScale
          onPress={() => router.push('/spelling')}
          accessibilityRole="button"
          accessibilityLabel={`${copy.spellingTitle}. ${copy.spellingBody}`}
          testID="kids-spelling"
          style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md, paddingVertical: theme.spacing.sm, paddingHorizontal: theme.spacing.md, borderRadius: theme.radius.lg, backgroundColor: theme.candy.sun.container, borderWidth: 2, borderColor: theme.candy.sun.edge, borderBottomWidth: 5 }}
        >
          <CandyBubble candy={theme.candy.sun} size={44}>
            <KidsPicture id="bee" size={30} />
          </CandyBubble>
          <View style={{ flex: 1, gap: 0 }}>
            <Text variant="label" color={theme.candy.sun.onContainer} numberOfLines={1}>
              {copy.spellingTitle}
            </Text>
            <Text variant="caption" color={theme.candy.sun.onContainer} numberOfLines={1}>
              {spelling.overview.due > 0 ? copy.spellingDue(spelling.overview.due) : copy.spellingBody}
            </Text>
          </View>
          <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: theme.candy.sun.fill, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="play" size={22} color={theme.candy.sun.onFill} />
          </View>
        </PressableScale>
      ) : null}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: theme.spacing.sm, paddingVertical: 2 }} accessibilityRole="tablist" style={{ flexGrow: 0 }}>
        {nowLang ? <LanguagePill glyph={nowLang.glyph} title={nowLang.title} count={learningCount} ink={theme.colors.text} glass={theme.colors.surface} border={theme.colors.border} onPress={() => languages.open(profile)} testID="kids-language" /> : null}
        {levels.map(({ level, units }, i) => {
          const hero = kidsLevelHero(i);
          const selected = !showAll && level.id === levelId;
          const all = units.flatMap((u) => u.unit.lessons);
          const done = all.filter((l) => isDone(l.id)).length;
          const playable = level.status === 'available';
          const complete = all.length > 0 && done === all.length;
          return (
            <PressableScale
              key={level.id}
              onPress={() => pickLevel(level.id)}
              testID={`kids-level-chip-${level.code}`}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              accessibilityLabel={`${level.code}, ${level.title}${playable ? `, ${copy.lessonsDone(done, all.length)}` : `, ${copy.comingSoon}`}`}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 6,
                minHeight: 40,
                paddingHorizontal: 14,
                borderRadius: theme.radius.pill,
                backgroundColor: selected ? hero.stops[1] : playable ? theme.colors.surface : theme.colors.disabledBg,
                borderWidth: 2,
                borderColor: selected ? hero.stops[2] : theme.colors.border,
              }}
            >
              {complete ? <Icon name="check" size={16} color={selected ? hero.on : theme.colors.success} /> : !playable ? <Icon name="lock" size={14} color="disabledText" /> : null}
              <Text variant="label" color={selected ? hero.on : playable ? 'text' : 'disabledText'}>
                {level.code}
              </Text>
            </PressableScale>
          );
        })}
      </ScrollView>
      {shownLevels.map(({ level, units }) => {
        const playable = level.status === 'available';
        const firstOpen = units.some((u) => u.open);
        const levelIndex = path.course.levels.findIndex((l) => l.id === level.id);
        const hero = kidsLevelHero(Math.max(0, levelIndex));
        const allLessons = units.flatMap((u) => u.unit.lessons);
        const doneInLevel = allLessons.filter((l) => isDone(l.id)).length;
        return (
          <View key={level.id} style={{ gap: theme.spacing.sm }}>
            <View accessible accessibilityRole="header" accessibilityLabel={`${level.code}, ${level.title}${playable && allLessons.length > 0 ? `, ${copy.lessonsDone(doneInLevel, allLessons.length)}` : ''}`} style={{ gap: 6 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
                <View style={{ backgroundColor: playable ? hero.stops[1] : theme.colors.disabledBg, borderRadius: theme.radius.pill, paddingHorizontal: 10, minHeight: 26, justifyContent: 'center' }}>
                  <Text variant="overline" color={playable ? hero.on : 'disabledText'}>
                    {level.code}
                  </Text>
                </View>
                <Text variant="label" color={playable ? 'text' : 'disabledText'} numberOfLines={2} style={{ flex: 1 }}>
                  {level.title}
                </Text>
                {playable && allLessons.length > 0 ? (
                  <Text variant="caption" color="textMuted">{`${doneInLevel}/${allLessons.length}`}</Text>
                ) : null}
              </View>
              {playable && allLessons.length > 0 ? <ProgressBar value={doneInLevel / allLessons.length} height={8} color={hero.stops[1]} label={level.title} /> : null}
              {!playable ? (
                <Text variant="caption" color="disabledText">
                  {copy.comingSoon}
                </Text>
              ) : null}
              {allowSkip && playable && !firstOpen ? <Button label={copy.skipLevel} variant="tonal" size="sm" icon="skip" onPress={() => startTest(level.id)} style={{ alignSelf: 'flex-start' }} /> : null}
            </View>
            {units.map(({ unit, open }) => renderUnit(level, unit, open, unitIndex.get(unit.id) ?? 0))}
          </View>
        );
      })}
      <BottomSheet visible={pickerOpen} onClose={() => setPickerOpen(false)} title={testerCopy.levelPickerTitle}>
        <View style={{ gap: theme.spacing.sm }}>
          <Button
            label="All levels"
            variant={showAll ? 'primary' : 'tonal'}
            fullWidth
            onPress={() => {
              setShowAll(true);
              setPickerOpen(false);
            }}
          />
          {pickerLevels.map((l) => (
            <Button
              key={l.id}
              label={`${l.code}  ${l.title}${l.comingSoon ? `  (${testerCopy.comingSoon})` : ''}`}
              variant={!showAll && levelId === l.id ? 'primary' : 'tonal'}
              fullWidth
              onPress={() => {
                pickLevel(l.id);
                setPickerOpen(false);
              }}
              testID={`kids-level-${l.code}`}
            />
          ))}
        </View>
      </BottomSheet>
      <BottomSheet
        visible={pending !== null}
        onClose={() => setPending(null)}
        title={copy.buildsOnTitle}
        footer={
          <View style={{ gap: theme.spacing.sm }}>
            <Button
              label={copy.startAnyway}
              fullWidth
              onPress={() => {
                const id = pending?.lessonId;
                setPending(null);
                if (id) router.push(`/lesson/${id}`);
              }}
            />
            <Button label={copy.goBack} variant="ghost" fullWidth onPress={() => setPending(null)} />
          </View>
        }
      >
        <Text variant="body">{copy.buildsOn(pending?.buildsOn ?? 'the lesson before')}</Text>
      </BottomSheet>
      {languages.ui}
      {switcher.ui}
      {calendar.ui}
    </Screen>
  );
}
