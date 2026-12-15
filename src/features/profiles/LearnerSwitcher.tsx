import React, { useMemo, useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { Avatar, BottomSheet, Button, PressableScale, Text } from '@/components';
import { getCourse, type UserProfile } from '@/core';
import { Icon } from '@/icons/Icon';
import { useTheme } from '@/design/theme';
import { learnerColors } from '@/design/tokens';
import { useAppStore } from '@/state/AppStore';
import { useActiveProfile, useProfiles } from '@/state/hooks';
import { ParentGateModal } from '@/features/parent/ParentGateModal';
import { revokeParentAccess } from '@/features/parent/parentSession';
import { markPickerHandled } from './launch';
import { avatarEmoji, homeFor, quickSwitchNeedsGate, sortLearners, trackLabel } from './logic/learners';
import { learnerLanguages, splitLanguages } from './logic/languages';

/** One learner in the quick switcher: face, full name, track and languages, and "Now" on the current one. */
function SwitchRow({ p, current, onPress }: { p: UserProfile; current: boolean; onPress: () => void }) {
  const theme = useTheme();
  const { state } = useAppStore();
  const lc = learnerColors[p.track][theme.scheme];
  const langs = splitLanguages(learnerLanguages(p, state.progress[p.id])).learning;
  const langText = langs.length ? langs.map((l) => `${l.glyph} ${l.title}`).join('  ') : (getCourse(p.courseId)?.title ?? '');
  return (
    <PressableScale
      onPress={onPress}
      testID={`switch-to-${p.name}`}
      accessibilityRole="button"
      accessibilityState={{ selected: current }}
      accessibilityLabel={`${p.name}, ${trackLabel(p.track)}, ${langs.map((l) => l.title).join(' and ')}${current ? ', learning now' : ''}`}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.spacing.md,
        minHeight: 64,
        paddingHorizontal: theme.spacing.md,
        paddingVertical: theme.spacing.sm,
        borderRadius: theme.radius.lg,
        borderWidth: current ? 2 : 1,
        borderColor: current ? lc.accent : theme.colors.border,
        backgroundColor: current ? lc.container : theme.colors.surface,
      }}
    >
      <Avatar name={p.name} emoji={avatarEmoji(p.avatar)} size={44} />
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="title" numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.8}>
          {p.name}
        </Text>
        <Text variant="caption" color="textMuted" numberOfLines={1}>
          {`${trackLabel(p.track)}  ·  ${langText}`}
        </Text>
      </View>
      {current ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, minHeight: 28, borderRadius: 999, backgroundColor: lc.accent }}>
          <Icon name="check" size={14} color={theme.colors.surface} />
          <Text variant="caption" color={theme.colors.surface}>
            Now
          </Text>
        </View>
      ) : (
        <Icon name="chevron" size={22} color="textMuted" />
      )}
    </PressableScale>
  );
}

/**
 * Switch learner from a home screen in two taps: a sheet with everyone on this phone, and a link to the full
 * learners page. A child moving to an older learner's profile, or opening the learners page, passes the parent gate.
 */
export function useLearnerSwitcher() {
  const theme = useTheme();
  const router = useRouter();
  const active = useActiveProfile();
  const { profiles, setActiveProfile } = useProfiles();
  const [open, setOpen] = useState(false);
  const [gateFor, setGateFor] = useState<UserProfile | 'all' | null>(null);
  const list = useMemo(() => sortLearners(profiles), [profiles]);

  const go = (target: UserProfile | 'all') => {
    revokeParentAccess();
    markPickerHandled();
    if (target === 'all') {
      router.push('/profiles');
      return;
    }
    setActiveProfile(target.id);
    router.replace(homeFor(target.track));
  };
  const pick = (target: UserProfile | 'all') => {
    setOpen(false);
    if (target !== 'all' && target.id === active?.id) return;
    if (quickSwitchNeedsGate(active?.track, target === 'all' ? 'all' : target.track)) setTimeout(() => setGateFor(target), 250);
    else go(target);
  };

  const ui = (
    <>
      <BottomSheet
        visible={open}
        onClose={() => setOpen(false)}
        title="Switch learner"
        scroll
        testID="learner-switcher"
        footer={<Button label="All learners" variant="tonal" icon="users" fullWidth onPress={() => pick('all')} testID="switcher-all" />}
      >
        <View style={{ gap: theme.spacing.sm }}>
          {list.map((p) => (
            <SwitchRow key={p.id} p={p} current={p.id === active?.id} onPress={() => pick(p)} />
          ))}
        </View>
      </BottomSheet>
      <ParentGateModal
        visible={gateFor !== null}
        reason="A grown-up must approve switching to another learner."
        onCancel={() => setGateFor(null)}
        onPass={() => {
          const g = gateFor;
          setGateFor(null);
          if (g) go(g);
        }}
      />
    </>
  );
  return { open: () => setOpen(true), ui };
}

/** The learner's face with a small swap badge, for app bars: tapping it opens the quick switcher. */
export function LearnerFace({ onPress, size = 40, testID = 'switch-learner-avatar' }: { onPress: () => void; size?: number; testID?: string }) {
  const theme = useTheme();
  const profile = useActiveProfile();
  if (!profile) return null;
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={`${profile.name}. Switch learner`}
      onPress={onPress}
      hitSlop={4}
      style={{ minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' }}
      testID={testID}
    >
      <Avatar name={profile.name} emoji={avatarEmoji(profile.avatar)} size={size} />
      <View style={{ position: 'absolute', right: 0, bottom: 2, width: 20, height: 20, borderRadius: 10, backgroundColor: theme.colors.primary, borderWidth: 2, borderColor: theme.colors.surface, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="swap" size={11} color={theme.colors.onPrimary} />
      </View>
    </PressableScale>
  );
}
