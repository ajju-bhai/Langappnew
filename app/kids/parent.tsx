import React, { useCallback, useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { checkChallenge, flattenLessons, generateChallenge, type GateChallenge } from '@/core';
import { useActiveProfile, useCourse, useProfiles, useProgress } from '@/state/hooks';
import { ChunkyButton, Card } from '@/ui/components';
import { Illustration } from '@/ui/illustrations';
import { useTheme } from '@/ui/theme';
import { BottomNav } from '@/ui/kids/BottomNav';
import { ConfirmModal } from '@/ui/kids/ConfirmModal';
import { NumberPad } from '@/ui/kids/NumberPad';

const MAX_DIGITS = 3;
/** Daily time limit choices in minutes (0 = no limit). */
const LIMITS = [0, 10, 15, 20, 30, 45];

/** Parent gate: arithmetic challenge on a number pad, then the Grown-ups panel. */
export default function KidsParent() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);

  return (
    <View style={{ flex: 1, backgroundColor: t.colors.bg }}>
      <View style={{ flex: 1, paddingTop: insets.top }}>{open ? <GrownUpsPanel /> : <Gate onPass={() => setOpen(true)} />}</View>
      <BottomNav active="grownups" />
    </View>
  );
}

function Gate({ onPass }: { onPass: () => void }) {
  const t = useTheme();
  const [challenge, setChallenge] = useState<GateChallenge>(() => generateChallenge());
  const [input, setInput] = useState('');
  const [wrong, setWrong] = useState(false);

  const submit = useCallback(() => {
    if (input.length === 0) return;
    if (checkChallenge(challenge, input)) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
      onPass();
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => undefined);
    setWrong(true);
    setInput('');
    setChallenge(generateChallenge()); // wrong answer: brand new question
  }, [challenge, input, onPass]);

  return (
    <View style={{ flex: 1, padding: t.spacing.lg, gap: t.spacing.lg, justifyContent: 'center', maxWidth: 460, width: '100%', alignSelf: 'center' }}>
      <View style={{ alignItems: 'center', gap: t.spacing.sm }}>
        <Illustration id="owl" size={96} />
        <Text accessibilityRole="header" style={{ fontFamily: t.fonts.headingBold, fontSize: t.text.title, color: t.colors.ink }}>
          Grown-ups only
        </Text>
        <Text style={{ fontFamily: t.fonts.bodyBold, fontSize: t.text.title - 2, color: t.colors.secondary, textAlign: 'center' }}>{challenge.question}</Text>
        {wrong ? <Text style={{ fontFamily: t.fonts.body, fontSize: t.text.caption + 2, color: t.colors.danger }}>Not quite. Here is a new question.</Text> : null}
      </View>
      <View
        accessible
        accessibilityLabel={input ? `Your answer: ${input}` : 'Your answer is empty'}
        style={{ minHeight: t.minTouch, borderRadius: t.radius.md, borderWidth: 3, borderColor: t.colors.border, backgroundColor: t.colors.surface, alignItems: 'center', justifyContent: 'center' }}
      >
        <Text style={{ fontFamily: t.fonts.headingBold, fontSize: 36, color: t.colors.ink, letterSpacing: 4 }}>{input || ' '}</Text>
      </View>
      <NumberPad
        onDigit={(d) => setInput((v) => (v.length >= MAX_DIGITS ? v : v + d))}
        onBackspace={() => setInput((v) => v.slice(0, -1))}
        onSubmit={submit}
        submitDisabled={input.length === 0}
      />
    </View>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  const t = useTheme();
  return (
    <View accessible accessibilityLabel={`${label}: ${value}`} style={{ flex: 1, minWidth: 100, alignItems: 'center', gap: 2 }}>
      <Text style={{ fontFamily: t.fonts.headingBold, fontSize: t.text.display - 12, color: t.colors.secondary }}>{value}</Text>
      <Text style={{ fontFamily: t.fonts.bodyMedium, fontSize: t.text.caption, color: t.colors.inkMuted, textAlign: 'center' }}>{label}</Text>
    </View>
  );
}

function SectionTitle({ children }: { children: string }) {
  const t = useTheme();
  return (
    <Text accessibilityRole="header" style={{ fontFamily: t.fonts.headingBold, fontSize: t.text.title - 4, color: t.colors.ink }}>
      {children}
    </Text>
  );
}

function GrownUpsPanel() {
  const t = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const profile = useActiveProfile();
  const info = useCourse();
  const { progress, streakNow } = useProgress();
  const { profiles, setActiveProfile, updateProfile, removeProfile, addProfile } = useProfiles();
  const [confirmReset, setConfirmReset] = useState(false);

  const totalLessons = useMemo(() => (info ? flattenLessons(info.course).length : 0), [info]);
  const lessonsDone = Object.keys(progress.completedLessons).length;

  if (!profile) return null;

  // NOTE: the limit is stored on the profile (`dailyMinutes`) but not enforced yet.
  // TODO(kids): enforce it, e.g. count minutes played today and show a "time to rest" screen on the map.
  const limit = profile.dailyMinutes ?? 0;

  const resetProgress = () => {
    // The store has no "clear progress" action (and core/state are frozen), so recreate the profile.
    const { name, track, ageBand, courseId, goal, dailyMinutes, avatar } = profile;
    removeProfile(profile.id);
    addProfile({ name, track, ageBand, courseId, goal, dailyMinutes, avatar }, true);
    router.replace('/kids');
  };

  return (
    <>
      <ScrollView contentContainerStyle={{ padding: t.spacing.md, gap: t.spacing.md, paddingBottom: t.spacing.xl, maxWidth: 560, width: '100%', alignSelf: 'center' }}>
        <Text accessibilityRole="header" style={{ fontFamily: t.fonts.headingBold, fontSize: t.text.title + 4, color: t.colors.ink }}>
          Grown-ups
        </Text>

        <Card style={{ gap: t.spacing.md }}>
          <SectionTitle>{`${profile.name}'s progress`}</SectionTitle>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: t.spacing.md }}>
            <Stat label="Lessons done" value={`${lessonsDone}/${totalLessons}`} />
            <Stat label="Words known" value={String(progress.wordsKnown.length)} />
            <Stat label="Day streak" value={String(streakNow)} />
            <Stat label="Stars" value={String(progress.stars)} />
          </View>
        </Card>

        <Card style={{ gap: t.spacing.md }}>
          <SectionTitle>Daily time limit</SectionTitle>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: t.spacing.sm }}>
            {LIMITS.map((m) => {
              const on = m === limit;
              return (
                <Pressable
                  key={m}
                  accessibilityRole="button"
                  accessibilityLabel={m === 0 ? 'No limit' : `${m} minutes`}
                  accessibilityState={{ selected: on }}
                  onPress={() => updateProfile(profile.id, { dailyMinutes: m === 0 ? undefined : m })}
                  style={{ minHeight: t.minTouch, minWidth: 84, paddingHorizontal: 14, borderRadius: t.radius.md, borderWidth: 3, borderColor: on ? t.colors.secondary : t.colors.border, backgroundColor: on ? '#ede9fe' : t.colors.surface, alignItems: 'center', justifyContent: 'center' }}
                >
                  <Text style={{ fontFamily: t.fonts.headingBold, fontSize: t.text.body, color: on ? t.colors.secondary : t.colors.ink }}>{m === 0 ? 'No limit' : `${m} min`}</Text>
                </Pressable>
              );
            })}
          </View>
        </Card>

        <Card style={{ gap: t.spacing.md }}>
          <SectionTitle>Who is playing?</SectionTitle>
          {profiles.map((p) => {
            const active = p.id === profile.id;
            return (
              <Pressable
                key={p.id}
                accessibilityRole="button"
                accessibilityLabel={active ? `${p.name}, playing now` : `Switch to ${p.name}`}
                accessibilityState={{ selected: active }}
                onPress={() => {
                  if (active) return;
                  setActiveProfile(p.id);
                  router.replace('/'); // index redirects to the right track
                }}
                style={{ minHeight: t.minTouch, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 12, borderRadius: t.radius.md, borderWidth: 3, borderColor: active ? t.colors.success : t.colors.border, backgroundColor: active ? '#f0fdf4' : t.colors.surface }}
              >
                <Illustration id={p.avatar === 'initial' ? 'kid' : p.avatar} size={40} />
                <Text style={{ flex: 1, fontFamily: t.fonts.headingBold, fontSize: t.text.body, color: t.colors.ink }}>{p.name}</Text>
              </Pressable>
            );
          })}
          <ChunkyButton label="Add or change learner" tone="secondary" onPress={() => router.replace('/welcome')} />
        </Card>

        <Card style={{ gap: t.spacing.md }}>
          <SectionTitle>Reset</SectionTitle>
          <ChunkyButton label="Reset progress" tone="secondary" onPress={() => setConfirmReset(true)} />
        </Card>

        <View style={{ paddingBottom: insets.bottom }}>
          <ChunkyButton label="Back to map" onPress={() => router.replace('/kids')} />
        </View>
      </ScrollView>

      <ConfirmModal
        visible={confirmReset}
        title={`Erase all of ${profile.name}'s progress?`}
        message="Stars, stickers and words will be removed. This cannot be undone."
        confirmLabel="Yes, erase"
        cancelLabel="No, keep it"
        onCancel={() => setConfirmReset(false)}
        onConfirm={() => {
          setConfirmReset(false);
          resetProgress();
        }}
      />
    </>
  );
}
