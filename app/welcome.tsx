import React, { useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { coursesForTrack, type AgeTrack, type GoalTag } from '@/core';
import type { AgeBand } from '@/core/engine';
import { useProfiles } from '@/state/hooks';
import { Illustration } from '@/ui/illustrations';
import { Button, Card, ChunkyButton, IconButton, ProgressBar } from '@/ui/components';
import { adultTheme, kidsTheme, ThemeProvider, useTheme } from '@/ui/theme';

type Who = 'little' | 'young' | 'adult';
type Step = 'who' | 'course' | 'name' | 'goal' | 'minutes';

interface WhoOption {
  id: Who;
  title: string;
  subtitle: string;
  track: AgeTrack;
  ageBand: AgeBand;
  art: string;
}

const WHO_OPTIONS: WhoOption[] = [
  { id: 'little', title: 'Little Explorer', subtitle: 'Ages 4 to 8', track: 'kids', ageBand: '4-8', art: 'owl' },
  // Teens use the adult screens for now (labelled "teen" in the profile).
  { id: 'young', title: 'Young Learner', subtitle: 'Ages 9 to 15', track: 'teen', ageBand: '9-15', art: 'kid' },
  { id: 'adult', title: 'Adult', subtitle: 'Ages 16 and up', track: 'adult', ageBand: '16+', art: 'map' },
];

const GOALS: Array<{ id: GoalTag; label: string; hint: string }> = [
  { id: 'travel', label: 'Travel', hint: 'Cafés, hotels, directions' },
  { id: 'work', label: 'Work', hint: 'Meetings, emails, small talk' },
  { id: 'exam', label: 'Exam', hint: 'Test practice and grammar' },
  { id: 'everyday', label: 'Everyday life', hint: 'Greetings and daily chats' },
];
const MINUTES = [5, 10, 15, 20];

function Heading({ children }: { children: React.ReactNode }) {
  const t = useTheme();
  return <Text style={{ fontFamily: t.fonts.headingBold, fontSize: t.text.title, color: t.colors.ink, marginBottom: t.spacing.md }}>{children}</Text>;
}

function Primary({ label, onPress, disabled }: { label: string; onPress: () => void; disabled?: boolean }) {
  const t = useTheme();
  return t.name === 'kids' ? <ChunkyButton label={label} onPress={onPress} disabled={disabled} /> : <Button label={label} onPress={onPress} disabled={disabled} />;
}

export default function Welcome() {
  const [who, setWho] = useState<Who | null>(null);
  const theme = who === 'little' ? kidsTheme : adultTheme;
  return (
    <ThemeProvider theme={theme}>
      <WelcomeFlow who={who} setWho={setWho} />
    </ThemeProvider>
  );
}

function WelcomeFlow({ who, setWho }: { who: Who | null; setWho: (w: Who) => void }) {
  const t = useTheme();
  const router = useRouter();
  const { addProfile } = useProfiles();

  const [step, setStep] = useState<Step>('who');
  const [courseId, setCourseId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [goal, setGoal] = useState<GoalTag | null>(null);
  const [minutes, setMinutes] = useState<number | null>(null);

  const option = WHO_OPTIONS.find((o) => o.id === who) ?? null;
  const courses = useMemo(() => (option ? coursesForTrack(option.track) : []), [option]);
  // Steps for this learner type.
  const steps: Step[] = useMemo(() => {
    if (!option) return ['who'];
    const s: Step[] = ['who'];
    if (courses.length > 1) s.push('course');
    s.push('name');
    if (option.track !== 'kids') s.push('goal', 'minutes');
    return s;
  }, [option, courses.length]);

  const go = (dir: 1 | -1) => {
    const i = steps.indexOf(step);
    const next = steps[i + dir];
    if (next) setStep(next);
  };

  const finish = () => {
    if (!option) return;
    const chosenCourse = courseId ?? courses[0]?.id;
    if (!chosenCourse) return;
    const trimmed = name.trim();
    addProfile({
      name: trimmed,
      track: option.track,
      ageBand: option.ageBand,
      courseId: chosenCourse,
      goal: option.track === 'kids' ? undefined : (goal ?? 'everyday'),
      dailyMinutes: option.track === 'kids' ? undefined : (minutes ?? 10),
      avatar: option.track === 'kids' ? 'owl' : 'initial',
    });
    router.replace(option.track === 'kids' ? '/kids' : '/adult');
  };

  const isLast = steps.indexOf(step) === steps.length - 1;
  const canContinue =
    step === 'who' ? !!option : step === 'course' ? !!courseId : step === 'name' ? name.trim().length > 0 : step === 'goal' ? !!goal : !!minutes;

  const onNext = () => (isLast ? finish() : go(1));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.colors.bg }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={{ paddingHorizontal: t.spacing.lg, paddingTop: t.spacing.md, flexDirection: 'row', alignItems: 'center', gap: t.spacing.sm }}>
          {step !== 'who' ? <IconButton icon={'←'} accessibilityLabel="Back" onPress={() => go(-1)} size={48} /> : <View style={{ width: 48 }} />}
          <ProgressBar value={(steps.indexOf(step) + 1) / steps.length} style={{ flex: 1 }} />
        </View>

        <ScrollView contentContainerStyle={{ padding: t.spacing.lg, gap: t.spacing.md }} keyboardShouldPersistTaps="handled">
          {step === 'who' && (
            <>
              <Heading>Who's learning?</Heading>
              {WHO_OPTIONS.map((o) => (
                <Card key={o.id} selected={who === o.id} onPress={() => { setWho(o.id); setCourseId(null); }} accessibilityLabel={`${o.title}, ${o.subtitle}`}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.spacing.md }}>
                    <Illustration id={o.art} size={64} />
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontFamily: t.fonts.headingBold, fontSize: t.text.title - 4, color: t.colors.ink }}>{o.title}</Text>
                      <Text style={{ fontFamily: t.fonts.body, fontSize: t.text.body, color: t.colors.inkMuted }}>{o.subtitle}</Text>
                    </View>
                  </View>
                </Card>
              ))}
            </>
          )}

          {step === 'course' && (
            <>
              <Heading>What do you want to learn?</Heading>
              {courses.map((c) => (
                <Card key={c.id} selected={courseId === c.id} onPress={() => setCourseId(c.id)}>
                  <Text style={{ fontFamily: t.fonts.headingBold, fontSize: t.text.title - 4, color: t.colors.ink }}>{c.title}</Text>
                  <Text style={{ fontFamily: t.fonts.body, fontSize: t.text.caption, color: t.colors.inkMuted }}>
                    {c.targetLang === 'en' ? 'Learn English from the start' : 'Learn Spanish from the start'}
                  </Text>
                </Card>
              ))}
            </>
          )}

          {step === 'name' && (
            <>
              <Heading>{option?.track === 'kids' ? 'What is your name?' : 'What should we call you?'}</Heading>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="Your name"
                placeholderTextColor={t.colors.inkMuted}
                maxLength={24}
                autoFocus
                autoCapitalize="words"
                returnKeyType="done"
                accessibilityLabel="Your name"
                style={{
                  minHeight: t.minTouch,
                  borderWidth: 2,
                  borderColor: t.colors.border,
                  borderRadius: t.radius.md,
                  paddingHorizontal: t.spacing.md,
                  backgroundColor: t.colors.surface,
                  color: t.colors.ink,
                  fontFamily: t.fonts.bodyMedium,
                  fontSize: t.text.title - 4,
                }}
              />
            </>
          )}

          {step === 'goal' && (
            <>
              <Heading>What is your main goal?</Heading>
              {GOALS.map((g) => (
                <Card key={g.id} selected={goal === g.id} onPress={() => setGoal(g.id)}>
                  <Text style={{ fontFamily: t.fonts.bodyBold, fontSize: t.text.body, color: t.colors.ink }}>{g.label}</Text>
                  <Text style={{ fontFamily: t.fonts.body, fontSize: t.text.caption, color: t.colors.inkMuted }}>{g.hint}</Text>
                </Card>
              ))}
            </>
          )}

          {step === 'minutes' && (
            <>
              <Heading>How many minutes a day?</Heading>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: t.spacing.sm }}>
                {MINUTES.map((m) => (
                  <Card key={m} selected={minutes === m} onPress={() => setMinutes(m)} style={{ minWidth: 140, flexGrow: 1, alignItems: 'center' }}>
                    <Text style={{ fontFamily: t.fonts.headingBold, fontSize: t.text.title, color: t.colors.ink }}>{m} min</Text>
                  </Card>
                ))}
              </View>
            </>
          )}
        </ScrollView>

        <View style={{ padding: t.spacing.lg }}>
          <Primary label={isLast ? "Let's go!" : 'Continue'} onPress={onNext} disabled={!canContinue} />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
