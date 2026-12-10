import React from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import Svg, { Line, Rect, Text as SvgText } from 'react-native-svg';
import { isKnown, unitAccuracy } from '@/core';
import { tzOffsetMinutesEast, useActiveProfile, useCoursePath, useProfiles, useProgress, useSrs } from '@/state/hooks';
import { useAppStore } from '@/state/AppStore';
import { Button, ProgressBar } from '@/ui/components';
import { useTheme } from '@/ui/theme';
import { SectionTitle } from '@/ui/adult/kit';
import { cefrLabel, cefrLadder, last7Days, overallAccuracy } from '@/ui/adult/logic/path';

const MINUTE_CHOICES = [5, 10, 15, 20, 30];

export default function ProgressScreen() {
  const t = useTheme();
  const router = useRouter();
  const profile = useActiveProfile();
  const path = useCoursePath();
  const { progress, streakNow } = useProgress();
  const { cards } = useSrs();
  const { updateProfile, setActiveProfile } = useProfiles();
  const { dispatch } = useAppStore();

  const lessonsDone = Object.keys(progress.completedLessons).length;
  const acc = Math.round(overallAccuracy(progress) * 100);
  const bars = last7Days(progress, Date.now(), tzOffsetMinutesEast());
  const maxCount = Math.max(1, ...bars.map((b) => b.count));
  const ladder = path ? cefrLadder(path.course, progress) : [];
  const knownCards = cards.filter(isKnown).length;

  const stat = (label: string, value: string) => (
    <View key={label} accessible accessibilityLabel={`${label}: ${value}`} style={{ width: '48%', padding: 14, borderRadius: t.radius.md, backgroundColor: t.colors.surface, borderWidth: 1, borderColor: t.colors.border }}>
      <Text style={{ fontFamily: t.fonts.body, fontSize: t.text.caption, color: t.colors.inkMuted }}>{label}</Text>
      <Text style={{ fontFamily: t.fonts.headingBold, fontSize: t.text.title + 2, color: t.colors.ink }}>{value}</Text>
    </View>
  );

  const confirmReset = () => {
    if (!profile) return;
    Alert.alert('Reset progress?', 'This erases your XP, streak, completed lessons and review cards for this profile. This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Reset',
        style: 'destructive',
        onPress: () => {
          // No dedicated reset action: re-create the same profile (same id) with empty progress and SRS.
          dispatch({ type: 'removeProfile', profileId: profile.id, now: Date.now() });
          dispatch({ type: 'addProfile', profile, makeActive: true, now: Date.now() });
        },
      },
    ]);
  };

  const chartW = 300;
  const chartH = 120;
  const slot = chartW / bars.length;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.colors.bg }} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: t.spacing.lg, paddingBottom: t.spacing.xl }}>
        <Text accessibilityRole="header" style={{ fontFamily: t.fonts.heading, fontSize: t.text.display - 6, color: t.colors.ink }}>Progress</Text>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: t.spacing.sm, justifyContent: 'space-between', marginTop: t.spacing.md }}>
          {stat('Day streak', String(streakNow))}
          {stat('Total XP', String(progress.xp))}
          {stat('Lessons completed', String(lessonsDone))}
          {stat('Words known', String(progress.wordsKnown.length))}
          {stat('Accuracy', lessonsDone ? `${acc}%` : '-')}
          {stat('Cards mastered', `${knownCards}/${cards.length}`)}
        </View>

        <SectionTitle>Last 7 days</SectionTitle>
        <View style={{ padding: t.spacing.md, borderRadius: t.radius.lg, backgroundColor: t.colors.surface, borderWidth: 1, borderColor: t.colors.border, alignItems: 'center' }}>
          <Svg
            width="100%"
            height={chartH + 24}
            viewBox={`0 0 ${chartW} ${chartH + 24}`}
            accessibilityLabel={`Lessons per day for the last 7 days: ${bars.map((b) => b.count).join(', ')}`}
          >
            <Line x1={0} y1={chartH} x2={chartW} y2={chartH} stroke={t.colors.border} strokeWidth={1} />
            {bars.map((b, i) => {
              const h = b.count === 0 ? 3 : Math.max(8, (b.count / maxCount) * (chartH - 20));
              const x = i * slot + slot * 0.2;
              return (
                <React.Fragment key={b.day}>
                  <Rect x={x} y={chartH - h} width={slot * 0.6} height={h} rx={5} fill={b.count === 0 ? t.colors.border : b.isToday ? t.colors.primary : '#a78bfa'} />
                  {b.count > 0 ? <SvgText x={x + slot * 0.3} y={chartH - h - 4} fontSize={11} fill={t.colors.inkMuted} textAnchor="middle">{String(b.count)}</SvgText> : null}
                  <SvgText x={x + slot * 0.3} y={chartH + 16} fontSize={12} fill={b.isToday ? t.colors.primary : t.colors.inkMuted} textAnchor="middle" fontWeight={b.isToday ? 'bold' : 'normal'}>{b.label}</SvgText>
                </React.Fragment>
              );
            })}
          </Svg>
          <Text style={{ fontFamily: t.fonts.body, fontSize: t.text.caption, color: t.colors.inkMuted }}>Lessons per day (by most recent completion)</Text>
        </View>

        <SectionTitle>CEFR level</SectionTitle>
        <View style={{ padding: t.spacing.md, borderRadius: t.radius.lg, backgroundColor: t.colors.surface, borderWidth: 1, borderColor: t.colors.border, gap: 10 }}>
          {ladder.filter((r) => r.hasContent).map((r) => (
            <View key={r.cefr} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Text style={{ width: 54, fontFamily: t.fonts.bodyMedium, fontSize: t.text.body - 1, color: t.colors.ink }}>{cefrLabel(r.cefr)}</Text>
              <ProgressBar value={r.status === 'done' ? 1 : r.percent} color={r.status === 'done' ? t.colors.success : t.colors.primary} style={{ flex: 1 }} />
              <Text style={{ width: 44, textAlign: 'right', fontFamily: t.fonts.body, fontSize: t.text.caption, color: t.colors.inkMuted }}>{`${Math.round((r.status === 'done' ? 1 : r.percent) * 100)}%`}</Text>
            </View>
          ))}
        </View>

        {path ? (
          <>
            <SectionTitle>Accuracy by unit</SectionTitle>
            <View style={{ padding: t.spacing.md, borderRadius: t.radius.lg, backgroundColor: t.colors.surface, borderWidth: 1, borderColor: t.colors.border, gap: 10 }}>
              {path.units.map((u) => {
                const attempted = u.lessons.some((l) => progress.completedLessons[l.id]);
                const a = unitAccuracy(u, progress);
                return (
                  <View key={u.id} style={{ gap: 4 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                      <Text style={{ fontFamily: t.fonts.bodyMedium, fontSize: t.text.body - 1, color: t.colors.ink }}>{u.title}</Text>
                      <Text style={{ fontFamily: t.fonts.body, fontSize: t.text.caption, color: t.colors.inkMuted }}>{attempted ? `${Math.round(a * 100)}%` : 'Not started'}</Text>
                    </View>
                    <ProgressBar value={attempted ? a : 0} color={t.colors.primary} />
                  </View>
                );
              })}
            </View>
          </>
        ) : null}

        <SectionTitle>Settings</SectionTitle>
        <View style={{ padding: t.spacing.md, borderRadius: t.radius.lg, backgroundColor: t.colors.surface, borderWidth: 1, borderColor: t.colors.border, gap: t.spacing.md }}>
          <View>
            <Text style={{ fontFamily: t.fonts.bodyBold, fontSize: t.text.body, color: t.colors.ink }}>Daily goal</Text>
            <Text style={{ fontFamily: t.fonts.body, fontSize: t.text.caption + 1, color: t.colors.inkMuted, marginBottom: 8 }}>Minutes per day</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {MINUTE_CHOICES.map((m) => {
                const sel = (profile?.dailyMinutes ?? 10) === m;
                return (
                  <Pressable
                    key={m}
                    accessibilityRole="radio"
                    accessibilityLabel={`${m} minutes per day`}
                    accessibilityState={{ selected: sel }}
                    onPress={() => profile && updateProfile(profile.id, { dailyMinutes: m })}
                    style={{ minHeight: 48, minWidth: 64, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 14, borderRadius: t.radius.md, borderWidth: 2, borderColor: sel ? t.colors.primary : t.colors.border, backgroundColor: sel ? t.colors.bgAlt : t.colors.surface }}
                  >
                    <Text style={{ fontFamily: t.fonts.bodyBold, fontSize: t.text.body, color: t.colors.ink }}>{m}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
          <Button
            label="Switch profile"
            variant="secondary"
            onPress={() => {
              setActiveProfile(null);
              router.replace('/welcome');
            }}
          />
          <Button label="Reset progress" variant="ghost" onPress={confirmReset} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
