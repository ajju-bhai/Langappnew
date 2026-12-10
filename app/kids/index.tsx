import React, { useEffect, useMemo, useRef } from 'react';
import { Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { unitCompletion, type Unit } from '@/core';
import { useActiveProfile, useCoursePath, useProgress } from '@/state/hooks';
import { ProgressBar } from '@/ui/components';
import { Illustration } from '@/ui/illustrations';
import { useTheme } from '@/ui/theme';
import { BottomNav } from '@/ui/kids/BottomNav';
import { MapBackground } from '@/ui/kids/MapBackground';
import { NODE_SIZE, PathNode, SpeechBubble, type NodeState } from '@/ui/kids/PathNode';
import { LockIcon, StarIcon } from '@/ui/kids/icons';
import { useKidsSpeech } from '@/ui/kids/useKidsSpeech';

const ROW_H = 124;
const UNIT_H = 96;
const TOP_PAD = 24;
const BOTTOM_PAD = 140;

let greeted = false; // greet by voice once per app run

interface LessonItem {
  kind: 'lesson';
  key: string;
  lessonId: string;
  title: string;
  state: NodeState;
  stars: number;
  x: number;
  y: number;
}
interface UnitItem {
  kind: 'unit';
  key: string;
  unit: Unit;
  locked: boolean;
  y: number;
}
type MapItem = LessonItem | UnitItem;

function Avatar({ avatar, name, size }: { avatar: string; name: string; size: number }) {
  const t = useTheme();
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: '#ede9fe', borderWidth: 3, borderColor: t.colors.secondary, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      {avatar !== 'initial' ? (
        <Illustration id={avatar} size={size * 0.9} />
      ) : (
        <Text style={{ fontFamily: t.fonts.headingBold, fontSize: size * 0.5, color: t.colors.secondary }}>{name.slice(0, 1).toUpperCase()}</Text>
      )}
    </View>
  );
}

export default function KidsMap() {
  const t = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const profile = useActiveProfile();
  const path = useCoursePath();
  const { progress } = useProgress();
  const { say } = useKidsSpeech();
  const scrollRef = useRef<ScrollView>(null);
  const scrolled = useRef(false);

  const name = profile?.name?.trim() || 'friend';

  useEffect(() => {
    if (!greeted && profile) {
      greeted = true;
      const id = setTimeout(() => say(`Hi, ${name}! Let's play!`), 500);
      return () => clearTimeout(id);
    }
    return undefined;
  }, [profile, name, say]);

  const layout = useMemo(() => {
    const items: MapItem[] = [];
    if (!path) return { items, height: 0, currentY: 0, current: undefined as LessonItem | undefined };
    const amp = width * 0.24;
    let y = TOP_PAD;
    let n = 0;
    let current: LessonItem | undefined;
    path.units.forEach((unit, ui) => {
      const open = path.unlockedFlags[ui] ?? false;
      items.push({ kind: 'unit', key: `u-${unit.id}`, unit, locked: !open, y });
      y += UNIT_H;
      const firstTodo = unit.lessons.find((l) => !progress.completedLessons[l.id]);
      unit.lessons.forEach((lesson) => {
        const rec = progress.completedLessons[lesson.id];
        let state: NodeState;
        if (rec) state = 'done';
        else if (path.next?.lessonId === lesson.id) state = 'current';
        else if (open && firstTodo?.id === lesson.id) state = 'open';
        else state = 'locked';
        const x = width / 2 + Math.sin(n * 1.15) * amp;
        const item: LessonItem = { kind: 'lesson', key: `l-${lesson.id}`, lessonId: lesson.id, title: lesson.title, state, stars: rec?.stars ?? 0, x, y: y + ROW_H / 2 };
        if (state === 'current') current = item;
        items.push(item);
        y += ROW_H;
        n += 1;
      });
    });
    return { items, height: y + BOTTOM_PAD, currentY: current?.y ?? 0, current };
  }, [path, progress.completedLessons, width]);

  const lessons = useMemo(() => layout.items.filter((i): i is LessonItem => i.kind === 'lesson'), [layout.items]);
  const trailD = useMemo(() => {
    if (lessons.length < 2) return '';
    let d = `M ${lessons[0]!.x} ${lessons[0]!.y}`;
    for (let i = 1; i < lessons.length; i++) {
      const a = lessons[i - 1]!;
      const b = lessons[i]!;
      const mid = (a.y + b.y) / 2;
      d += ` C ${a.x} ${mid} ${b.x} ${mid} ${b.x} ${b.y}`;
    }
    return d;
  }, [lessons]);

  const currentUnit = path && path.next ? path.units[path.next.unitIndex] : path?.units[path.units.length - 1];
  const unitPct = currentUnit ? unitCompletion(currentUnit, progress) : 0;

  const onContentSize = () => {
    if (scrolled.current || layout.currentY <= 0) return;
    scrolled.current = true;
    scrollRef.current?.scrollTo({ y: Math.max(0, layout.currentY - 260), animated: false });
  };

  if (!profile || !path) return null;

  const onNode = (item: LessonItem) => {
    if (item.state === 'locked') {
      say('This one is locked. Finish the one before it first!');
      return;
    }
    router.push(`/kids/lesson/${item.lessonId}`);
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#bae6fd' }}>
      <View style={{ paddingTop: insets.top + 8, paddingHorizontal: t.spacing.md, paddingBottom: t.spacing.sm, backgroundColor: t.colors.surface, borderBottomWidth: 3, borderColor: t.colors.border, gap: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Pressable accessibilityRole="button" accessibilityLabel={`Hi ${name}`} onPress={() => say(`Hi, ${name}!`)} hitSlop={8}>
            <Avatar avatar={profile.avatar} name={name} size={56} />
          </Pressable>
          <Text numberOfLines={1} style={{ flex: 1, fontFamily: t.fonts.headingBold, fontSize: t.text.title, color: t.colors.ink }}>
            Hi, {name}!
          </Text>
          <View accessible accessibilityLabel={`${progress.stars} stars`} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#fef9c3', borderRadius: t.radius.pill, paddingVertical: 6, paddingHorizontal: 14, borderWidth: 2, borderColor: '#fde047' }}>
            <StarIcon size={30} />
            <Text style={{ fontFamily: t.fonts.headingBold, fontSize: t.text.title - 4, color: '#a16207' }}>{progress.stars}</Text>
          </View>
        </View>
        {currentUnit ? (
          <View accessible accessibilityLabel={`${currentUnit.title}, ${Math.round(unitPct * 100)} percent done`} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#fff7ed', borderRadius: t.radius.md, padding: 10, borderWidth: 2, borderColor: t.colors.border }}>
            <Illustration id={currentUnit.imageId ?? 'map'} size={44} />
            <View style={{ flex: 1, gap: 6 }}>
              <Text numberOfLines={1} style={{ fontFamily: t.fonts.headingBold, fontSize: 20, color: t.colors.ink }}>
                {currentUnit.title}
              </Text>
              <ProgressBar value={unitPct} height={16} />
            </View>
          </View>
        ) : null}
      </View>

      <ScrollView ref={scrollRef} onContentSizeChange={onContentSize} showsVerticalScrollIndicator={false} contentContainerStyle={{ height: layout.height }}>
        <MapBackground width={width} height={layout.height} />
        <Svg width={width} height={layout.height} style={{ position: 'absolute', left: 0, top: 0 }} pointerEvents="none">
          {trailD ? <Path d={trailD} stroke="#ffffff" strokeWidth={16} strokeLinecap="round" fill="none" opacity={0.9} /> : null}
          {trailD ? <Path d={trailD} stroke="#f59e0b" strokeWidth={4} strokeDasharray="2 14" strokeLinecap="round" fill="none" /> : null}
        </Svg>

        {layout.items.map((item) => {
          if (item.kind === 'unit') {
            return (
              <View key={item.key} style={{ position: 'absolute', top: item.y + 8, left: 0, right: 0, alignItems: 'center' }}>
                <View
                  accessible
                  accessibilityRole="header"
                  accessibilityLabel={item.unit.title}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: item.locked ? '#e7e5e4' : t.colors.secondary, borderRadius: t.radius.pill, paddingVertical: 8, paddingLeft: 10, paddingRight: 20, borderBottomWidth: 5, borderColor: item.locked ? '#a8a29e' : t.colors.secondaryShadow }}
                >
                  <View style={{ width: 50, height: 50, borderRadius: 25, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}>
                    {item.locked ? <LockIcon size={28} /> : <Illustration id={item.unit.imageId ?? 'map'} size={44} />}
                  </View>
                  <Text style={{ fontFamily: t.fonts.headingBold, fontSize: 22, color: item.locked ? '#78716c' : '#fff' }}>{item.unit.title}</Text>
                </View>
              </View>
            );
          }
          const size = NODE_SIZE[item.state];
          const isCurrent = item.state === 'current';
          const bubbleOnRight = item.x <= width / 2;
          const bubbleW = isCurrent ? Math.max(90, Math.min(170, bubbleOnRight ? width - (item.x + size / 2 + 22) - 8 : item.x - size / 2 - 22 - 8)) : 0;
          return (
            <React.Fragment key={item.key}>
              <View style={{ position: 'absolute', left: item.x - size / 2, top: item.y - size / 2 }}>
                <PathNode state={item.state} title={item.title} stars={item.stars} onPress={() => onNode(item)} />
              </View>
              {isCurrent ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Start ${item.title}`}
                  onPress={() => onNode(item)}
                  style={{ position: 'absolute', top: item.y - 28, left: bubbleOnRight ? item.x + size / 2 + 18 : item.x - size / 2 - 18 - bubbleW }}
                >
                  <SpeechBubble text={item.title} width={bubbleW} tail={bubbleOnRight ? 'left' : 'right'} />
                </Pressable>
              ) : null}
            </React.Fragment>
          );
        })}
      </ScrollView>
      <BottomNav active="map" />
    </View>
  );
}
