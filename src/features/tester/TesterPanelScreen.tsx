import React, { useCallback, useMemo, useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { AppBar, Banner, Button, Card, Chip, Divider, PressableScale, Screen, SectionHeader, Text, useToast } from '@/components';
import { Icon } from '@/icons/Icon';
import { useTheme } from '@/design/theme';
import { useActiveProfile, useProfiles, useTesterMode } from '@/state/hooks';
import { homeFor } from '@/features/profiles/logic/learners';
import type { AgeTrack } from '@/core';
import { testerCopy as copy } from './copy';
import { TesterSwitch } from './TesterSwitch';
import { TESTER_TRACKS, panelCourses, pickProfileOfTrack, testProfileFields, testerTrack, type PanelCourse, type PanelLevel, type PanelUnit } from './logic/panel';

/** One expandable row (course, level or unit). The whole row toggles; actions sit underneath when open. */
function Expandable({ title, subtitle, depth, open, onToggle, children, soon }: { title: string; subtitle?: string; depth: number; open: boolean; onToggle: () => void; children?: React.ReactNode; soon?: boolean }) {
  const theme = useTheme();
  return (
    <View style={{ marginLeft: depth === 0 ? 0 : theme.spacing.md }}>
      <PressableScale
        onPress={onToggle}
        accessibilityRole="button"
        accessibilityLabel={`${title}${subtitle ? `, ${subtitle}` : ''}${soon ? `, ${copy.comingSoon}` : ''}`}
        accessibilityState={{ expanded: open }}
        style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm, minHeight: theme.minTarget, paddingVertical: theme.spacing.xs }}
      >
        <Icon name={open ? 'minus' : 'plus'} size={20} color="primaryText" />
        <View style={{ flex: 1 }}>
          <Text variant={depth === 0 ? 'title' : 'label'} color={soon ? 'textMuted' : 'text'}>
            {title}
          </Text>
          {subtitle ? (
            <Text variant="caption" color="textMuted">
              {subtitle}
            </Text>
          ) : null}
        </View>
        {soon ? <Chip variant="status" label={copy.comingSoon} /> : null}
      </PressableScale>
      {open ? <View style={{ gap: theme.spacing.xs, paddingLeft: theme.spacing.sm, paddingBottom: theme.spacing.xs }}>{children}</View> : null}
    </View>
  );
}

export function TesterPanelScreen() {
  const theme = useTheme();
  const router = useRouter();
  const toast = useToast();
  const profile = useActiveProfile();
  const { profiles, addProfile, setActiveProfile } = useProfiles();
  const { testerMode, setTesterMode } = useTesterMode();
  const courses = useMemo(() => panelCourses(), []);
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const toggle = (key: string) => setOpen((o) => ({ ...o, [key]: !o[key] }));

  /** Make a learner of this track the active one (creating a test learner when there is none). Returns whether it had to be created. */
  const ensureTrack = useCallback(
    (track: AgeTrack): { ok: boolean; created: boolean } => {
      if (profile?.track === track) return { ok: true, created: false };
      const existing = pickProfileOfTrack(profiles, track);
      if (existing) {
        setActiveProfile(existing.id);
        return { ok: true, created: false };
      }
      const fields = testProfileFields(track);
      if (!fields) return { ok: false, created: false };
      addProfile(fields, true);
      return { ok: true, created: true };
    },
    [profile?.track, profiles, addProfile, setActiveProfile],
  );

  const switchTo = (track: AgeTrack) => {
    const label = testerTrack(track).label;
    const r = ensureTrack(track);
    if (!r.ok) {
      toast.show({ message: copy.noCourse, tone: 'warning' });
      return;
    }
    toast.show({ message: r.created ? copy.createdAndSwitched(label) : copy.switchedTo(label), tone: 'success' });
    router.replace(homeFor(track));
  };

  /** Run something that needs the learner of a course's track to be active, then navigate. */
  const withTrack = (course: PanelCourse, go: () => void) => {
    const r = ensureTrack(course.track);
    if (!r.ok) {
      toast.show({ message: copy.noCourse, tone: 'warning' });
      return;
    }
    go();
  };
  const openLesson = (course: PanelCourse, lessonId: string) => withTrack(course, () => router.push(`/lesson/${lessonId}`));
  const openTest = (course: PanelCourse, scopeId: string) => withTrack(course, () => router.push(`/lesson/test/${scopeId}`));
  const openPlacement = (course: PanelCourse) => withTrack(course, () => router.push(`/placement/${course.id}`));

  const back = () => (router.canGoBack() ? router.back() : router.replace(profile ? homeFor(profile.track) : '/profiles'));

  const renderUnit = (course: PanelCourse, unit: PanelUnit) => {
    const key = `u:${unit.id}`;
    return (
      <Expandable key={unit.id} title={unit.title} subtitle={unit.comingSoon ? undefined : copy.lessonsCount(unit.lessons.length)} depth={2} open={!!open[key]} onToggle={() => toggle(key)} soon={unit.comingSoon}>
        {unit.comingSoon ? null : (
          <>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm }}>
              <Button label={copy.unitTest} size="sm" variant="tonal" icon="skip" onPress={() => openTest(course, unit.id)} testID={`tester-unit-test-${unit.id}`} />
            </View>
            {unit.lessons.map((l) => (
              <PressableScale
                key={l.id}
                onPress={() => openLesson(course, l.id)}
                accessibilityRole="button"
                accessibilityLabel={`Open lesson ${l.number}, ${l.title}`}
                style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm, minHeight: theme.minTarget, paddingHorizontal: theme.spacing.sm, borderRadius: theme.radius.md, backgroundColor: theme.colors.surfaceAlt }}
              >
                <Icon name="play" size={18} color="primaryText" />
                <Text variant="bodySm" style={{ flex: 1 }}>{`${l.number}. ${l.title}`}</Text>
              </PressableScale>
            ))}
          </>
        )}
      </Expandable>
    );
  };

  const renderLevel = (course: PanelCourse, level: PanelLevel) => {
    const key = `l:${level.id}`;
    return (
      <Expandable key={level.id} title={`${level.code}  ${level.title}`} subtitle={level.comingSoon ? undefined : copy.lessonsCount(level.lessonCount)} depth={1} open={!!open[key]} onToggle={() => toggle(key)} soon={level.comingSoon}>
        {level.comingSoon ? null : (
          <>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm }}>
              <Button label={copy.levelTest} size="sm" variant="tonal" icon="skip" onPress={() => openTest(course, level.id)} testID={`tester-level-test-${level.id}`} />
            </View>
            {level.units.map((u) => renderUnit(course, u))}
          </>
        )}
      </Expandable>
    );
  };

  return (
    <Screen appBar={<AppBar title={copy.panelTitle} subtitle={profile ? profile.name : undefined} onBack={back} />} gap={theme.layout.cardGap}>
      {testerMode ? (
        <Card padding="none">
          <TesterSwitch />
        </Card>
      ) : (
        <Banner tone="warning" title={copy.panelOffTitle} message={copy.panelOffBody} actionLabel={copy.turnOn} onAction={() => setTesterMode(true)} />
      )}

      <View style={{ gap: theme.spacing.sm }}>
        <SectionHeader title={copy.learnerSection} subtitle={copy.learnerHint} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm }}>
          {TESTER_TRACKS.map((t) => (
            <Button key={t.track} label={t.label} variant={profile?.track === t.track ? 'primary' : 'tonal'} size="md" onPress={() => switchTo(t.track)} testID={`tester-switch-${t.track}`} />
          ))}
        </View>
      </View>

      <View style={{ gap: theme.spacing.sm }}>
        <SectionHeader title={copy.coursesSection} subtitle={copy.coursesHint} />
        {courses.map((course) => {
          const key = `c:${course.id}`;
          return (
            <Card key={course.id} padding="md" variant="outlined">
              <Expandable title={course.title} subtitle={`${testerTrack(course.track).label} · ${copy.lessonsCount(course.lessonCount)}`} depth={0} open={!!open[key]} onToggle={() => toggle(key)}>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm }}>
                  <Button label={copy.placement} size="sm" variant="tonal" icon="target" onPress={() => openPlacement(course)} testID={`tester-placement-${course.id}`} />
                </View>
                <Divider />
                {course.levels.map((l) => renderLevel(course, l))}
              </Expandable>
            </Card>
          );
        })}
      </View>
    </Screen>
  );
}
