import React, { useEffect, useMemo, useRef } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { findLesson, type SessionSummary } from '@/core';
import { useCourse, useProgress, useSrs } from '@/state/hooks';
import { Button } from '@/ui/components';
import { useTheme } from '@/ui/theme';
import { BoltIcon, FlameIcon, StarIcon } from '@/ui/adult/icons';

function parseSummary(raw: string | undefined): SessionSummary | null {
  if (!raw) return null;
  try {
    const o = JSON.parse(raw) as Partial<SessionSummary>;
    if (typeof o.total !== 'number' || typeof o.correct !== 'number' || typeof o.accuracy !== 'number' || typeof o.xp !== 'number') return null;
    const stars = o.stars === 0 || o.stars === 1 || o.stars === 2 || o.stars === 3 ? o.stars : 0;
    return { total: o.total, correct: o.correct, accuracy: o.accuracy, xp: o.xp, stars, skipped: o.skipped ?? 0, mistakes: Array.isArray(o.mistakes) ? o.mistakes : [] };
  } catch {
    return null;
  }
}

export default function Complete() {
  const t = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams<{ lessonId?: string; summary?: string }>();
  const info = useCourse();
  const { streakNow, recordLesson } = useProgress();
  const { addWords } = useSrs();
  const summary = useMemo(() => parseSummary(typeof params.summary === 'string' ? params.summary : undefined), [params.summary]);
  const lesson = info && params.lessonId ? findLesson(info.course, String(params.lessonId)) : undefined;
  const recorded = useRef(false);

  // Record exactly once per visit (ref guards re-renders / strict-mode double effects).
  useEffect(() => {
    if (recorded.current || !summary || !lesson) return;
    recorded.current = true;
    recordLesson(lesson.id, summary, lesson.words ?? []);
    if (summary.stars >= 1) addWords(lesson.words ?? []);
  }, [summary, lesson, recordLesson, addWords]);

  if (!summary || !lesson) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: t.colors.bg, padding: t.spacing.lg, justifyContent: 'center', gap: t.spacing.md }}>
        <Text style={{ fontFamily: t.fonts.heading, fontSize: t.text.title, color: t.colors.ink }}>Nothing to show</Text>
        <Button label="Back to lessons" onPress={() => router.replace('/adult')} />
      </SafeAreaView>
    );
  }

  const pct = Math.round(summary.accuracy * 100);
  const learned = summary.stars >= 1 ? (lesson.words ?? []) : [];
  const stat = (label: string, value: string, icon?: React.ReactNode) => (
    <View key={label} accessible accessibilityLabel={`${label}: ${value}`} style={{ flex: 1, minWidth: 140, padding: 14, borderRadius: t.radius.md, backgroundColor: t.colors.surface, borderWidth: 1, borderColor: t.colors.border }}>
      <Text style={{ fontFamily: t.fonts.body, fontSize: t.text.caption, color: t.colors.inkMuted }}>{label}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 }}>
        {icon}
        <Text style={{ fontFamily: t.fonts.heading, fontSize: t.text.title, color: t.colors.ink }}>{value}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.colors.bg }}>
      <ScrollView contentContainerStyle={{ padding: t.spacing.lg, gap: t.spacing.md }}>
        <View style={{ backgroundColor: t.colors.deep, borderRadius: t.radius.lg, padding: t.spacing.lg, alignItems: 'center', gap: 8 }}>
          <Text style={{ fontFamily: t.fonts.body, fontSize: t.text.caption + 1, color: '#ddd6fe' }}>Lesson complete</Text>
          <Text accessibilityRole="header" style={{ fontFamily: t.fonts.heading, fontSize: t.text.title, color: t.colors.onPrimary, textAlign: 'center' }}>{lesson.title}</Text>
          <View accessible accessibilityLabel={`${summary.stars} of 3 stars`} style={{ flexDirection: 'row', gap: 6, marginVertical: 6 }}>
            {[1, 2, 3].map((n) => <StarIcon key={n} size={36} color={n <= summary.stars ? t.colors.star : '#6d28d9'} filled={n <= summary.stars} />)}
          </View>
          <Text style={{ fontFamily: t.fonts.headingBold, fontSize: t.text.display + 8, color: t.colors.onPrimary }}>{summary.total === 0 ? 'Done' : `${pct}%`}</Text>
          <Text style={{ fontFamily: t.fonts.body, fontSize: t.text.body, color: '#ddd6fe' }}>
            {summary.total === 0 ? 'Teaching lesson finished' : `${summary.correct} of ${summary.total} correct`}
          </Text>
        </View>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: t.spacing.sm }}>
          {stat('XP earned', `+${summary.xp}`, <BoltIcon size={22} />)}
          {stat('Streak', `${streakNow} ${streakNow === 1 ? 'day' : 'days'}`, <FlameIcon size={22} />)}
        </View>

        {learned.length > 0 ? (
          <View style={{ padding: t.spacing.md, borderRadius: t.radius.md, backgroundColor: t.colors.surface, borderWidth: 1, borderColor: t.colors.border }}>
            <Text style={{ fontFamily: t.fonts.heading, fontSize: t.text.body + 1, color: t.colors.ink }}>{`Words learned (${learned.length})`}</Text>
            <Text style={{ fontFamily: t.fonts.body, fontSize: t.text.caption + 1, color: t.colors.inkMuted, marginBottom: 8 }}>Added to your review cards.</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {learned.map((w) => (
                <View key={w} style={{ paddingHorizontal: 12, paddingVertical: 8, borderRadius: t.radius.pill, backgroundColor: t.colors.bgAlt }}>
                  <Text style={{ fontFamily: t.fonts.bodyMedium, fontSize: t.text.body, color: t.colors.deep }}>{w}</Text>
                </View>
              ))}
            </View>
          </View>
        ) : summary.total > 0 ? (
          <Text style={{ fontFamily: t.fonts.body, fontSize: t.text.body, color: t.colors.inkMuted }}>Score at least 50% to add this lesson's words to your review cards. Try again when you are ready.</Text>
        ) : null}

        <Button label="Continue" onPress={() => router.replace('/adult')} />
        <Button label="Retry lesson" variant="secondary" onPress={() => router.replace(`/adult/lesson/${encodeURIComponent(lesson.id)}`)} />
      </ScrollView>
    </SafeAreaView>
  );
}
