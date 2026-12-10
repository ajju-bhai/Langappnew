import React, { useMemo } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { isUnitCompleted, unitCompletion, type GoalTag } from '@/core';
import { tzOffsetMinutesEast, useActiveProfile, useCoursePath, useProgress, useSrs } from '@/state/hooks';
import { ProgressBar } from '@/ui/components';
import { useTheme } from '@/ui/theme';
import { CheckIcon, ChevronRight, LockIcon, SpeakIcon, LearnIcon, ReviewIcon } from '@/ui/adult/icons';
import { IconBadge, Ring, RowCard, SectionTitle, StreakPill } from '@/ui/adult/kit';
import {
  canDoLine,
  cefrLabel,
  cefrLadder,
  currentUnitIndex,
  dailyTargetLessons,
  findFocusLesson,
  greetingFor,
  lessonsToday,
  orderedOpenLessons,
  overallAccuracy,
} from '@/ui/adult/logic/path';

const GOAL_LABEL: Record<GoalTag, string> = { travel: 'Travel', work: 'Work', exam: 'Exam', everyday: 'Everyday life' };

export default function LearnHome() {
  const t = useTheme();
  const router = useRouter();
  const profile = useActiveProfile();
  const path = useCoursePath();
  const { progress, streakNow } = useProgress();
  const { getDue } = useSrs();

  const model = useMemo(() => {
    if (!path) return null;
    const open = orderedOpenLessons(path.units, path.unlockedFlags, progress, profile?.goal);
    const curIdx = currentUnitIndex(path.units, path.unlockedFlags, progress);
    return {
      open,
      curIdx,
      ladder: cefrLadder(path.course, progress),
      grammar: findFocusLesson(path.units, open, 'grammar'),
      listening: findFocusLesson(path.units, open, 'listening'),
    };
  }, [path, progress, profile?.goal]);

  if (!path || !model) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: t.colors.bg, padding: t.spacing.lg }}>
        <Text style={{ fontFamily: t.fonts.body, fontSize: t.text.body, color: t.colors.inkMuted }}>Loading your course...</Text>
      </SafeAreaView>
    );
  }

  const openLesson = (id: string) => router.push(`/adult/lesson/${encodeURIComponent(id)}`);
  const dueCount = getDue(Date.now()).length;
  const target = dailyTargetLessons(profile?.dailyMinutes);
  const today = lessonsToday(progress, Date.now(), tzOffsetMinutesEast());
  const curUnit = path.units[model.curIdx];
  const first = model.open[0];
  const focus = model.listening ?? model.grammar;
  const focusIsListening = !!model.listening;
  const acc = Math.round(overallAccuracy(progress) * 100);
  const goalText = profile?.goal ? `${GOAL_LABEL[profile.goal]} focus` : path.course.title;
  const name = profile?.name?.trim();

  const goalStat = (label: string, value: string) => (
    <View key={label} accessible accessibilityLabel={`${label}: ${value}`} style={{ flex: 1 }}>
      <Text style={{ fontFamily: t.fonts.headingBold, fontSize: t.text.title, color: t.colors.onPrimary }}>{value}</Text>
      <Text style={{ fontFamily: t.fonts.body, fontSize: t.text.caption, color: '#ddd6fe' }}>{label}</Text>
    </View>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.colors.bg }} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: t.spacing.lg, paddingBottom: t.spacing.xl }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flex: 1, paddingRight: 12 }}>
            <Text style={{ fontFamily: t.fonts.body, fontSize: t.text.body, color: t.colors.inkMuted }}>{`${greetingFor(new Date().getHours())}${name ? `, ${name}` : ''}`}</Text>
            <Text accessibilityRole="header" style={{ fontFamily: t.fonts.heading, fontSize: t.text.title + 2, color: t.colors.ink }}>{path.course.title}</Text>
            <Text style={{ fontFamily: t.fonts.bodyMedium, fontSize: t.text.caption + 1, color: t.colors.primary }}>{goalText}</Text>
          </View>
          <StreakPill count={streakNow} />
        </View>

        <View style={{ marginTop: t.spacing.lg, padding: t.spacing.lg, borderRadius: t.radius.lg, backgroundColor: t.colors.deep, gap: t.spacing.md }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.spacing.md }}>
            <Ring size={92} stroke={10} value={today / target} track="rgba(255,255,255,0.18)" color="#c4b5fd">
              <Text style={{ fontFamily: t.fonts.headingBold, fontSize: t.text.title - 2, color: t.colors.onPrimary }}>{`${today}/${target}`}</Text>
            </Ring>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: t.fonts.heading, fontSize: t.text.body + 2, color: t.colors.onPrimary }}>Daily goal</Text>
              <Text style={{ fontFamily: t.fonts.body, fontSize: t.text.caption + 1, color: '#ddd6fe' }}>
                {today >= target ? 'Goal reached. Nice work.' : `${target - today} more ${target - today === 1 ? 'lesson' : 'lessons'} to reach ${profile?.dailyMinutes ?? 10} min today`}
              </Text>
            </View>
          </View>
          <View style={{ flexDirection: 'row' }}>
            {goalStat('Words known', String(progress.wordsKnown.length))}
            {goalStat('Accuracy', Object.keys(progress.completedLessons).length ? `${acc}%` : '-')}
            {goalStat('XP', String(progress.xp))}
          </View>
        </View>

        <SectionTitle right={<Text style={{ fontFamily: t.fonts.body, fontSize: t.text.caption, color: t.colors.inkMuted }}>novice to expert</Text>}>Your path</SectionTitle>
        <View style={{ padding: t.spacing.md, borderRadius: t.radius.lg, backgroundColor: t.colors.surface, borderWidth: 1, borderColor: t.colors.border, gap: 10 }}>
          {model.ladder.map((r) => (
            <View key={r.cefr} accessible accessibilityLabel={`${cefrLabel(r.cefr)}, ${r.status === 'done' ? 'completed' : r.status === 'current' ? `${Math.round(r.percent * 100)} percent complete` : r.hasContent ? 'not started' : 'coming soon'}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Text style={{ width: 54, fontFamily: r.status === 'current' ? t.fonts.headingBold : t.fonts.bodyMedium, fontSize: t.text.body - 1, color: r.status === 'future' ? t.colors.inkMuted : t.colors.ink }}>{cefrLabel(r.cefr)}</Text>
              <ProgressBar value={r.status === 'done' ? 1 : r.percent} height={r.status === 'current' ? 12 : 8} color={r.status === 'done' ? t.colors.success : t.colors.primary} style={{ flex: 1 }} />
              <Text style={{ width: 64, textAlign: 'right', fontFamily: t.fonts.body, fontSize: t.text.caption, color: t.colors.inkMuted }}>
                {r.status === 'done' ? 'Done' : r.status === 'current' ? `${Math.round(r.percent * 100)}%` : r.hasContent ? 'Next' : 'Soon'}
              </Text>
            </View>
          ))}
          {curUnit ? (
            <View style={{ marginTop: 4, padding: 10, borderRadius: t.radius.sm, backgroundColor: t.colors.bgAlt }}>
              <Text style={{ fontFamily: t.fonts.bodyBold, fontSize: t.text.caption + 1, color: t.colors.deep }}>{curUnit.title}</Text>
              <Text style={{ fontFamily: t.fonts.body, fontSize: t.text.caption + 1, color: t.colors.deep }}>{canDoLine(curUnit)}</Text>
            </View>
          ) : null}
        </View>

        <SectionTitle>Up next</SectionTitle>
        {first ? (
          <RowCard
            accent
            title={first.lessonTitle}
            subtitle={`${first.unitTitle}${first.goalMatch ? ' - matches your goal' : ''}`}
            left={<IconBadge bg={t.colors.primary}><LearnIcon size={22} color={t.colors.onPrimary} /></IconBadge>}
            right={<ChevronRight size={20} color={t.colors.inkMuted} />}
            onPress={() => openLesson(first.lessonId)}
          />
        ) : (
          <Text style={{ fontFamily: t.fonts.body, fontSize: t.text.body, color: t.colors.inkMuted, marginBottom: t.spacing.sm }}>You have finished every unlocked lesson. Replay any lesson below, or review your cards.</Text>
        )}
        <RowCard
          title={`Review ${dueCount} ${dueCount === 1 ? 'card' : 'cards'}`}
          subtitle={dueCount === 0 ? 'Nothing due right now' : 'Spaced repetition keeps words fresh'}
          left={<IconBadge><ReviewIcon size={22} color={t.colors.primary} /></IconBadge>}
          right={<ChevronRight size={20} color={t.colors.inkMuted} />}
          onPress={() => router.push('/adult/review')}
        />
        {focus && focus.lessonId !== first?.lessonId ? (
          <RowCard
            title={focus.lessonTitle}
            subtitle={focusIsListening ? 'Listening practice' : 'Grammar'}
            left={<IconBadge>{focusIsListening ? <SpeakIcon size={22} color={t.colors.primary} /> : <LearnIcon size={22} color={t.colors.primary} />}</IconBadge>}
            right={<ChevronRight size={20} color={t.colors.inkMuted} />}
            onPress={() => openLesson(focus.lessonId)}
          />
        ) : null}

        <SectionTitle>All units</SectionTitle>
        {path.units.map((u, i) => {
          const unlocked = path.unlockedFlags[i] ?? false;
          const done = isUnitCompleted(u, progress);
          return (
            <View key={u.id} style={{ marginBottom: t.spacing.md, borderRadius: t.radius.lg, backgroundColor: t.colors.surface, borderWidth: 1, borderColor: t.colors.border, overflow: 'hidden', opacity: unlocked ? 1 : 0.65 }}>
              <View accessible accessibilityLabel={`Unit ${i + 1}: ${u.title}, ${unlocked ? `${Math.round(unitCompletion(u, progress) * 100)} percent complete` : 'locked'}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 }}>
                <IconBadge bg={done ? '#dcfce7' : t.colors.bgAlt}>
                  {unlocked ? (done ? <CheckIcon size={22} color={t.colors.success} /> : <Text style={{ fontFamily: t.fonts.heading, fontSize: t.text.body, color: t.colors.primary }}>{i + 1}</Text>) : <LockIcon size={20} color={t.colors.inkMuted} />}
                </IconBadge>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: t.fonts.heading, fontSize: t.text.body + 1, color: t.colors.ink }}>{u.title}</Text>
                  <Text style={{ fontFamily: t.fonts.body, fontSize: t.text.caption, color: t.colors.inkMuted }}>
                    {unlocked ? `${u.lessons.filter((l) => progress.completedLessons[l.id]).length} of ${u.lessons.length} lessons` : 'Finish the previous unit with 80% accuracy to unlock'}
                  </Text>
                </View>
              </View>
              {unlocked
                ? u.lessons.map((l) => {
                    const rec = progress.completedLessons[l.id];
                    return (
                      <Pressable
                        key={l.id}
                        accessibilityRole="button"
                        accessibilityLabel={`${l.title}${rec ? `, completed with ${rec.stars} stars` : ''}`}
                        onPress={() => openLesson(l.id)}
                        style={({ pressed }) => ({ minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, borderTopWidth: 1, borderColor: t.colors.border, backgroundColor: pressed ? t.colors.bgAlt : t.colors.surface })}
                      >
                        <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: rec ? t.colors.success : t.colors.border, backgroundColor: rec ? t.colors.success : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
                          {rec ? <CheckIcon size={14} color={t.colors.onPrimary} /> : null}
                        </View>
                        <Text style={{ flex: 1, fontFamily: t.fonts.bodyMedium, fontSize: t.text.body, color: t.colors.ink }}>{l.title}</Text>
                        {rec ? <Text style={{ fontFamily: t.fonts.body, fontSize: t.text.caption, color: t.colors.inkMuted }}>{`${Math.round(rec.accuracy * 100)}%`}</Text> : null}
                        <ChevronRight size={18} color={t.colors.inkMuted} />
                      </Pressable>
                    );
                  })
                : null}
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}
