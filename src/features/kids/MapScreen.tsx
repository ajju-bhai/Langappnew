import React, { useEffect, useMemo, useState } from 'react';
import { View, useWindowDimensions } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { useRouter } from 'expo-router';
import { unitCompletion, type Level, type Unit } from '../../core';
import { BottomSheet, Button, Chip, HeroPill, HeroSurface, PressableScale, ProgressBar, Screen, Text, useToast } from '../../components';
import { useTheme } from '../../design/theme';
import { CANDY_ORDER, kidsLevelHero, type CandyColor } from '../../design/tokens';
import { Icon } from '../../icons/Icon';
import { Illustration } from '../../ui/illustrations';
import { LanguagePill, useLanguages } from '../profiles/LanguagesSheet';
import { learnerLanguages, splitLanguages } from '../profiles/logic/languages';
import { useActiveProfile, useCoursePath, useLessonAccess, useParental, useProgress, useTestOuts, useTesterMode } from '../../state/hooks';
import { TesterChip } from '../tester/TesterChip';
import { testerCopy } from '../tester/copy';
import { levelPickerOptions } from '../tester/logic/panel';
import { kidsCopy as copy } from './copy';
import { KidsPicture } from './KidsPicture';
import { nodeState, nodeX, trailPath, type NodeState } from './logic';
import { CandyBubble, CornerBadge, Doodle, KidsStatPill } from './parts';

const NODE = 72;
/** Units cycle through every candy colour except sun, which is kept for the current lesson. */
const UNIT_CANDY = CANDY_ORDER.filter((k) => k !== 'sun');
const ROW = 104;

/** One lesson on the winding path, in its unit's colour. The current node is the big orange one and pulses. */
function LessonNode({ state, title, stars, x, y, candy, onPress }: { state: NodeState; title: string; stars: number; x: number; y: number; candy: CandyColor; onPress: () => void }) {
  const theme = useTheme();
  const reduce = useReducedMotion();
  const pulse = useSharedValue(1);
  useEffect(() => {
    if (state !== 'current' || reduce) {
      pulse.value = 1;
      return;
    }
    pulse.value = withRepeat(withSequence(withTiming(1.14, { duration: 700, easing: Easing.inOut(Easing.quad) }), withTiming(1, { duration: 700, easing: Easing.inOut(Easing.quad) })), -1);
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
  return (
    <View style={{ position: 'absolute', left: x - NODE / 2 - 12, top: y - NODE / 2 - 12, width: NODE + 24, height: NODE + 24, alignItems: 'center', justifyContent: 'center' }}>
      {state === 'current' ? <Animated.View pointerEvents="none" style={[{ position: 'absolute', width: NODE + 22, height: NODE + 22, borderRadius: (NODE + 22) / 2, backgroundColor: colors.primaryContainer }, ring]} /> : null}
      <PressableScale
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`${title}, ${stateLabel}`}
        accessibilityState={{ disabled: state === 'locked' }}
        style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: p.bg, borderWidth: 3, borderColor: p.rim, borderBottomWidth: 8, borderBottomColor: p.edge, alignItems: 'center', justifyContent: 'center' }}
      >
        <Icon name={state === 'done' ? 'check' : state === 'locked' ? 'lock' : state === 'current' ? 'play' : 'star'} size={state === 'current' ? 40 : state === 'done' ? 36 : 32} color={p.fg} />
      </PressableScale>
      {state === 'done' ? (
        <View style={{ position: 'absolute', bottom: -4, flexDirection: 'row', gap: 1, backgroundColor: colors.surface, borderRadius: theme.radius.pill, borderWidth: 2, borderColor: colors.border, paddingHorizontal: 5, paddingVertical: 1 }}>
          {[1, 2, 3].map((n) => (
            <Icon key={n} name={n <= stars ? 'star' : 'star-outline'} size={15} color={n <= stars ? 'star' : 'textSubtle'} />
          ))}
        </View>
      ) : null}
    </View>
  );
}

/** Bobbing owl that sits beside the current node. */
function Mascot({ x, y, width }: { x: number; y: number; width: number }) {
  const theme = useTheme();
  const reduce = useReducedMotion();
  const bob = useSharedValue(0);
  useEffect(() => {
    if (reduce) return;
    bob.value = withRepeat(withSequence(withTiming(-6, { duration: 600 }), withTiming(0, { duration: 600 })), -1);
  }, [reduce, bob]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: bob.value }] }));
  const onRight = x < width / 2;
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', top: y - 36, ...(onRight ? { left: x + NODE / 2 + 10 } : { right: width - x + NODE / 2 + 10 }), alignItems: 'center' }, style]}>
      <View style={{ backgroundColor: theme.colors.surface, borderColor: theme.colors.primaryPressed, borderWidth: 3, borderBottomWidth: 5, borderRadius: theme.radius.pill, paddingHorizontal: 14, paddingVertical: 4, marginBottom: 4 }}>
        <Text variant="label" color="primaryText">
          {copy.start}
        </Text>
      </View>
      <Illustration id="owl" size={60} />
    </Animated.View>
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
  const languages = useLanguages();
  const langs = useMemo(() => (profile ? learnerLanguages(profile, progress) : []), [profile, progress]);
  const nowLang = langs.find((l) => l.current);
  const learningCount = splitLanguages(langs).learning.length;
  const { parental } = useParental();
  const accessFor = useLessonAccess();
  const { availability } = useTestOuts();
  const { testerMode } = useTesterMode();
  const [pending, setPending] = useState<Pending | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  /** Tester mode only: show a single level on the map (null = every level). */
  const [onlyLevelId, setOnlyLevelId] = useState<string | null>(null);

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

  if (!profile || !path) return null;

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

  const currentId = path.next?.lessonId;
  const isDone = (lessonId: string) => progress.completedLessons[lessonId] !== undefined;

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

  const renderUnit = (level: Level, unit: Unit, open: boolean, absIndex: { n: number }, unitIndex: number) => {
    const comingSoon = unit.status === 'coming_soon' || unit.lessons.length === 0;
    const pct = unitCompletion(unit, progress, level.id);
    const candy = theme.candy[UNIT_CANDY[unitIndex % UNIT_CANDY.length]!];
    const doneCount = unit.lessons.filter((l) => isDone(l.id)).length;
    const active = !comingSoon && open;
    const height = comingSoon ? 0 : unit.lessons.length * ROW + 24;
    const points = unit.lessons.map((_, i) => ({ x: nodeX(absIndex.n + i, 0.3) * usable, y: 20 + i * ROW + ROW / 2 }));
    const startIndex = absIndex.n;
    absIndex.n += unit.lessons.length;
    const trail = trailPath(points);
    return (
      <View key={unit.id} style={{ gap: theme.spacing.sm }}>
        <View
          accessible
          accessibilityRole="header"
          accessibilityLabel={`${unit.title}. ${comingSoon ? copy.comingSoon : copy.unitDone(Math.round(pct * 100))}`}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: theme.spacing.md,
            backgroundColor: active ? theme.colors.surface : theme.colors.surfaceAlt,
            borderColor: theme.colors.border,
            borderWidth: 2,
            borderBottomWidth: 6,
            borderBottomColor: active ? candy.edge : theme.colors.border,
            borderRadius: theme.radius.lg,
            padding: theme.spacing.md,
          }}
        >
          <View>
            <CandyBubble candy={candy} size={64} dim={!active}>
              <KidsPicture id={unit.imageId ?? 'map'} size={46} />
            </CandyBubble>
            {!comingSoon && pct >= 1 ? <CornerBadge style={{ right: -4, top: -4 }} /> : null}
          </View>
          <View style={{ flex: 1, gap: 6 }}>
            <Text variant="title" color={active ? 'text' : 'textMuted'}>
              {unit.title}
            </Text>
            {comingSoon ? (
              <Chip variant="status" label={copy.comingSoon} tone="neutral" />
            ) : open ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
                <ProgressBar value={pct} height={14} color={candy.fill} trackColor={candy.container} label={unit.title} style={{ flex: 1 }} />
                <Text variant="label" color={candy.onContainer}>{`${doneCount}/${unit.lessons.length}`}</Text>
              </View>
            ) : null}
          </View>
          {!comingSoon && !open && allowSkip ? <Chip variant="assist" label={copy.testOut} icon="skip" onPress={() => startTest(unit.id)} /> : null}
          {!comingSoon && !open && !allowSkip ? <Icon name="lock" size={28} color="textMuted" /> : null}
        </View>
        {!comingSoon ? (
          <View style={{ height, width: usable }}>
            <Svg width={usable} height={height} style={{ position: 'absolute' }} pointerEvents="none">
              {points.map((pt, i) => {
                // A doodle on the far side of each node, kept clear of the owl beside the current lesson.
                if (unit.lessons[i]!.id === currentId) return null;
                const left = pt.x > usable / 2;
                const dx = left ? Math.max(24, pt.x - NODE - 60) : Math.min(usable - 44, pt.x + NODE + 30);
                return <Doodle key={`d${i}`} kind={startIndex + i} x={dx} y={pt.y - 8} color={active ? candy.container : theme.colors.border} />;
              })}
              <Path d={trail} stroke={active ? candy.container : theme.colors.border} strokeWidth={18} strokeLinecap="round" fill="none" />
              <Path d={trail} stroke={active ? candy.edge : theme.colors.borderStrong} strokeWidth={4} strokeDasharray="1 14" strokeLinecap="round" fill="none" opacity={active ? 0.7 : 0.5} />
            </Svg>
            {unit.lessons.map((lesson, i) => {
              const state = nodeState({ done: isDone(lesson.id), isCurrent: lesson.id === currentId, access: open ? 'open' : accessFor(lesson.id).access });
              const pt = points[i]!;
              return (
                <React.Fragment key={lesson.id}>
                  <LessonNode state={state} title={lesson.title} stars={progress.completedLessons[lesson.id]?.stars ?? 0} x={pt.x} y={pt.y} candy={candy} onPress={() => openLesson(lesson.id)} />
                  {state === 'current' ? <Mascot x={pt.x} y={pt.y} width={usable} /> : null}
                </React.Fragment>
              );
            })}
          </View>
        ) : null}
      </View>
    );
  };

  const counter = { n: 0 };
  const unitIndex = new Map(path.course.levels.flatMap((l) => l.units).map((u, i) => [u.id, i] as const));
  const pickerLevels = levelPickerOptions(path.course);
  const shownLevels = testerMode && onlyLevelId ? levels.filter((l) => l.level.id === onlyLevelId) : levels;
  const pickedCode = testerMode && onlyLevelId ? path.course.levels.find((l) => l.id === onlyLevelId)?.code : undefined;
  return (
    <Screen
      edges={['top', 'left', 'right']}
      gap={theme.spacing.xl}
      appBar={
        <View style={{ paddingHorizontal: theme.layout.gutter, paddingVertical: theme.spacing.sm, flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
          <Illustration id="owl" size={48} />
          <Text variant="h2" style={{ flex: 1 }} numberOfLines={2}>
            {copy.hello(name)}
          </Text>
          <KidsStatPill icon="star" value={progress.stars} label={`${progress.stars} ${copy.stars}`} bg={theme.colors.warningContainer} edge={theme.colors.star} ink={theme.colors.onWarningContainer} iconColor={theme.colors.star} />
          <KidsStatPill
            icon="flame"
            value={streakNow}
            label={`${streakNow} ${copy.streak}`}
            bg={theme.candy.rose.container}
            edge={streakNow > 0 ? theme.colors.streak : theme.colors.border}
            ink={theme.candy.rose.onContainer}
            iconColor={streakNow > 0 ? theme.colors.streak : theme.colors.textSubtle}
          />
        </View>
      }
    >
      {testerMode ? (
        <View style={{ gap: theme.spacing.sm }}>
          <TesterChip />
          <Button
            label={pickedCode ? `${testerCopy.levelPicker}: ${pickedCode}` : `${testerCopy.levelPicker}: All`}
            variant="tonal"
            icon="map"
            fullWidth
            onPress={() => setPickerOpen(true)}
            accessibilityLabel={testerCopy.levelPicker}
            testID="kids-level-picker"
          />
        </View>
      ) : null}
      {next ? (
        <HeroSurface sparkles padding={theme.spacing.lg}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}>
            <View style={{ flex: 1, gap: 4 }}>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                <HeroPill>
                  <Icon name="rocket" size={16} color={theme.hero.on} />
                  <Text variant="caption" color={theme.hero.on}>
                    {copy.nextUp}
                  </Text>
                </HeroPill>
                {nowLang && profile ? (
                  <LanguagePill glyph={nowLang.glyph} title={nowLang.title} count={learningCount} ink={theme.hero.on} glass={theme.hero.glass} border={theme.hero.glassBorder} onPress={() => languages.open(profile)} testID="kids-language" />
                ) : null}
              </View>
              <Text variant="h2" color={theme.hero.on} numberOfLines={2}>
                {next.lesson.title}
              </Text>
              <Text variant="bodySm" color={theme.hero.onMuted} numberOfLines={1}>
                {next.unit.title}
              </Text>
            </View>
            <View style={{ width: 86, height: 86, borderRadius: 43, backgroundColor: theme.hero.glass, borderWidth: 2, borderColor: theme.hero.glassBorder, alignItems: 'center', justifyContent: 'center' }}>
              <KidsPicture id={next.unit.imageId ?? 'map'} size={62} />
            </View>
          </View>
          <Button label={copy.letsGo} variant="onHero" size="lg" icon="play" fullWidth onPress={() => openLesson(next.lesson.id)} style={{ marginTop: theme.spacing.base }} testID="kids-next-lesson" />
        </HeroSurface>
      ) : null}
      {shownLevels.map(({ level, units }) => {
        const playable = level.status === 'available';
        const firstOpen = units.some((u) => u.open);
        const levelIndex = path.course.levels.findIndex((l) => l.id === level.id);
        const hero = kidsLevelHero(Math.max(0, levelIndex));
        const allLessons = units.flatMap((u) => u.unit.lessons);
        const doneInLevel = allLessons.filter((l) => isDone(l.id)).length;
        return (
          <View key={level.id} style={{ gap: theme.spacing.base }}>
            {playable ? (
              <HeroSurface stops={hero.stops} sparkles padding={theme.spacing.lg}>
                <View accessible accessibilityRole="header" accessibilityLabel={`${level.code}, ${level.title}`} style={{ gap: 4 }}>
                  <HeroPill style={{ alignSelf: 'flex-start', backgroundColor: hero.glass, borderColor: hero.glassBorder }}>
                    <Text variant="overline" color={hero.on}>
                      {level.code}
                    </Text>
                  </HeroPill>
                  <Text variant="h2" color={hero.on}>
                    {level.title}
                  </Text>
                  <Text variant="bodySm" color={hero.onMuted}>
                    {level.description}
                  </Text>
                </View>
                {allLessons.length > 0 ? (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm, marginTop: theme.spacing.md }}>
                    <ProgressBar value={doneInLevel / allLessons.length} height={12} color={hero.on} trackColor={hero.glass} label={level.title} style={{ flex: 1 }} />
                    <Text variant="caption" color={hero.on}>
                      {copy.lessonsDone(doneInLevel, allLessons.length)}
                    </Text>
                  </View>
                ) : null}
                {allowSkip && !firstOpen ? <Button label={copy.skipLevel} variant="glass" size="sm" icon="skip" onPress={() => startTest(level.id)} style={{ alignSelf: 'flex-start', marginTop: 8 }} /> : null}
              </HeroSurface>
            ) : (
              <View accessible accessibilityRole="header" accessibilityLabel={`${level.code}, ${level.title}`} style={{ backgroundColor: theme.colors.disabledBg, borderRadius: theme.radius.lg, padding: theme.spacing.base, gap: 4 }}>
                <Text variant="overline" color="disabledText">
                  {level.code}
                </Text>
                <Text variant="h2" color="disabledText">
                  {level.title}
                </Text>
                <Text variant="bodySm" color="disabledText">
                  {level.description}
                </Text>
              </View>
            )}
            {units.map(({ unit, open }) => renderUnit(level, unit, open, counter, unitIndex.get(unit.id) ?? 0))}
          </View>
        );
      })}
      <BottomSheet visible={pickerOpen} onClose={() => setPickerOpen(false)} title={testerCopy.levelPickerTitle}>
        <View style={{ gap: theme.spacing.sm }}>
          <Button
            label="All levels"
            variant={onlyLevelId === null ? 'primary' : 'tonal'}
            fullWidth
            onPress={() => {
              setOnlyLevelId(null);
              setPickerOpen(false);
            }}
          />
          {pickerLevels.map((l) => (
            <Button
              key={l.id}
              label={`${l.code}  ${l.title}${l.comingSoon ? `  (${testerCopy.comingSoon})` : ''}`}
              variant={onlyLevelId === l.id ? 'primary' : 'tonal'}
              fullWidth
              onPress={() => {
                setOnlyLevelId(l.id);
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
    </Screen>
  );
}
