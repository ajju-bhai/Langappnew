import React, { useEffect, useMemo, useState } from 'react';
import { View, useWindowDimensions } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { useRouter } from 'expo-router';
import { unitCompletion, type Level, type Unit } from '../../core';
import { BottomSheet, Button, Chip, PressableScale, ProgressBar, Screen, StreakFlame, Text, useToast } from '../../components';
import { useTheme } from '../../design/theme';
import { Icon } from '../../icons/Icon';
import { Illustration } from '../../ui/illustrations';
import { useActiveProfile, useCoursePath, useLessonAccess, useParental, useProgress, useTestOuts, useTesterMode } from '../../state/hooks';
import { TesterChip } from '../tester/TesterChip';
import { testerCopy } from '../tester/copy';
import { levelPickerOptions } from '../tester/logic/panel';
import { kidsCopy as copy } from './copy';
import { KidsPicture } from './KidsPicture';
import { nodeState, nodeX, trailPath, type NodeState } from './logic';

const NODE = 72;
const ROW = 104;

/** One lesson on the winding path. The current node pulses. */
function LessonNode({ state, title, stars, x, y, onPress }: { state: NodeState; title: string; stars: number; x: number; y: number; onPress: () => void }) {
  const theme = useTheme();
  const reduce = useReducedMotion();
  const pulse = useSharedValue(1);
  useEffect(() => {
    if (state !== 'current' || reduce) {
      pulse.value = 1;
      return;
    }
    pulse.value = withRepeat(withSequence(withTiming(1.12, { duration: 700, easing: Easing.inOut(Easing.quad) }), withTiming(1, { duration: 700, easing: Easing.inOut(Easing.quad) })), -1);
  }, [state, reduce, pulse]);
  const ring = useAnimatedStyle(() => ({ transform: [{ scale: pulse.value }], opacity: state === 'current' ? 2 - pulse.value : 0 }));

  const { colors } = theme;
  const palette: Record<NodeState, { bg: string; fg: string; edge: string }> = {
    done: { bg: colors.success, fg: colors.onSuccess, edge: colors.onSuccessContainer },
    current: { bg: colors.primary, fg: colors.onPrimary, edge: colors.primaryPressed },
    open: { bg: colors.secondaryContainer, fg: colors.onSecondaryContainer, edge: colors.secondary },
    locked: { bg: colors.disabledBg, fg: colors.disabledText, edge: colors.borderStrong },
  };
  const p = palette[state];
  const stateLabel = state === 'done' ? `done, ${stars} stars` : state === 'current' ? 'next lesson' : state === 'locked' ? 'locked' : 'open';
  return (
    <View style={{ position: 'absolute', left: x - NODE / 2 - 8, top: y - NODE / 2 - 8, width: NODE + 16, height: NODE + 16, alignItems: 'center', justifyContent: 'center' }}>
      {state === 'current' ? <Animated.View pointerEvents="none" style={[{ position: 'absolute', width: NODE + 12, height: NODE + 12, borderRadius: (NODE + 12) / 2, backgroundColor: colors.primaryContainer }, ring]} /> : null}
      <PressableScale
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`${title}, ${stateLabel}`}
        accessibilityState={{ disabled: state === 'locked' }}
        style={{ width: NODE, height: NODE, borderRadius: NODE / 2, backgroundColor: p.bg, borderBottomWidth: 6, borderColor: p.edge, alignItems: 'center', justifyContent: 'center' }}
      >
        <Icon name={state === 'done' ? 'check' : state === 'locked' ? 'lock' : state === 'current' ? 'play' : 'star'} size={state === 'done' ? 38 : 34} color={p.fg} />
      </PressableScale>
      {state === 'done' ? (
        <View style={{ position: 'absolute', bottom: -2, flexDirection: 'row' }}>
          {[1, 2, 3].map((n) => (
            <Icon key={n} name={n <= stars ? 'star' : 'star-outline'} size={16} color="star" />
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
      <View style={{ backgroundColor: theme.colors.surface, borderColor: theme.colors.borderStrong, borderWidth: 2, borderRadius: theme.radius.md, paddingHorizontal: 10, paddingVertical: 2, marginBottom: 2 }}>
        <Text variant="label" color="text">
          {copy.start}
        </Text>
      </View>
      <Illustration id="owl" size={56} />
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

  const renderUnit = (level: Level, unit: Unit, open: boolean, absIndex: { n: number }) => {
    const comingSoon = unit.status === 'coming_soon' || unit.lessons.length === 0;
    const pct = unitCompletion(unit, progress, level.id);
    const height = comingSoon ? 0 : unit.lessons.length * ROW + 24;
    const points = unit.lessons.map((_, i) => ({ x: nodeX(absIndex.n + i, 0.3) * usable, y: 20 + i * ROW + ROW / 2 }));
    absIndex.n += unit.lessons.length;
    return (
      <View key={unit.id} style={{ gap: theme.spacing.sm }}>
        <View
          accessible
          accessibilityRole="header"
          accessibilityLabel={`${unit.title}. ${comingSoon ? copy.comingSoon : copy.unitDone(Math.round(pct * 100))}`}
          style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md, backgroundColor: comingSoon || !open ? theme.colors.surfaceAlt : theme.colors.surface, borderColor: theme.colors.border, borderWidth: 2, borderRadius: theme.radius.lg, padding: theme.spacing.md }}
        >
          <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: theme.colors.primaryContainer, alignItems: 'center', justifyContent: 'center', opacity: comingSoon || !open ? 0.6 : 1 }}>
            <KidsPicture id={unit.imageId ?? 'map'} size={44} />
          </View>
          <View style={{ flex: 1, gap: 4 }}>
            <Text variant="title" color={comingSoon || !open ? 'textMuted' : 'text'}>
              {unit.title}
            </Text>
            {comingSoon ? <Chip variant="status" label={copy.comingSoon} tone="neutral" /> : open ? <ProgressBar value={pct} height={12} label={unit.title} /> : null}
          </View>
          {!comingSoon && !open && allowSkip ? <Chip variant="assist" label={copy.testOut} icon="skip" onPress={() => startTest(unit.id)} /> : null}
          {!comingSoon && !open && !allowSkip ? <Icon name="lock" size={28} color="textMuted" /> : null}
        </View>
        {!comingSoon ? (
          <View style={{ height, width: usable }}>
            <Svg width={usable} height={height} style={{ position: 'absolute' }} pointerEvents="none">
              <Path d={trailPath(points)} stroke={theme.colors.borderStrong} strokeWidth={10} strokeLinecap="round" fill="none" opacity={0.35} />
              <Path d={trailPath(points)} stroke={theme.colors.surface} strokeWidth={4} strokeDasharray="2 12" strokeLinecap="round" fill="none" />
            </Svg>
            {unit.lessons.map((lesson, i) => {
              const done = progress.completedLessons[lesson.id] !== undefined;
              const state = nodeState({ done, isCurrent: lesson.id === currentId, access: open ? 'open' : accessFor(lesson.id).access });
              const pt = points[i]!;
              return (
                <React.Fragment key={lesson.id}>
                  <LessonNode state={state} title={lesson.title} stars={progress.completedLessons[lesson.id]?.stars ?? 0} x={pt.x} y={pt.y} onPress={() => openLesson(lesson.id)} />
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
  const pickerLevels = levelPickerOptions(path.course);
  const shownLevels = testerMode && onlyLevelId ? levels.filter((l) => l.level.id === onlyLevelId) : levels;
  const pickedCode = testerMode && onlyLevelId ? path.course.levels.find((l) => l.id === onlyLevelId)?.code : undefined;
  return (
    <Screen
      edges={['top', 'left', 'right']}
      gap={theme.spacing.xl}
      appBar={
        <View style={{ paddingHorizontal: theme.layout.gutter, paddingVertical: theme.spacing.sm, flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}>
          <Illustration id="owl" size={48} />
          <Text variant="h2" style={{ flex: 1 }} numberOfLines={2}>
            {copy.hello(name)}
          </Text>
          <View accessible accessibilityLabel={`${progress.stars} ${copy.stars}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: theme.colors.warningContainer, borderRadius: theme.radius.pill, paddingHorizontal: 12, minHeight: 40 }}>
            <Icon name="star" size={24} color="star" />
            <Text variant="label" color="onWarningContainer">
              {progress.stars}
            </Text>
          </View>
          <StreakFlame days={streakNow} lit={streakNow > 0} size="sm" />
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
      {shownLevels.map(({ level, units }) => {
        const playable = level.status === 'available';
        const firstOpen = units.some((u) => u.open);
        return (
          <View key={level.id} style={{ gap: theme.spacing.base }}>
            <View
              accessible
              accessibilityRole="header"
              accessibilityLabel={`${level.code}, ${level.title}`}
              style={{ backgroundColor: playable ? theme.colors.secondary : theme.colors.disabledBg, borderRadius: theme.radius.lg, padding: theme.spacing.base, gap: 4 }}
            >
              <Text variant="overline" color={playable ? 'onSecondary' : 'disabledText'}>
                {level.code}
              </Text>
              <Text variant="h2" color={playable ? 'onSecondary' : 'disabledText'}>
                {level.title}
              </Text>
              <Text variant="bodySm" color={playable ? 'onSecondary' : 'disabledText'}>
                {level.description}
              </Text>
              {playable && allowSkip && !firstOpen ? <Button label={copy.skipLevel} variant="tonal" size="sm" icon="skip" onPress={() => startTest(level.id)} style={{ alignSelf: 'flex-start', marginTop: 8 }} /> : null}
            </View>
            {units.map(({ unit, open }) => renderUnit(level, unit, open, counter))}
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
    </Screen>
  );
}
