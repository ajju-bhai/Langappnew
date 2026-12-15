import React, { useMemo, useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { Avatar, BottomSheet, Button, PressableScale, Text } from '@/components';
import type { UserProfile } from '@/core';
import { Icon } from '@/icons/Icon';
import { useTheme } from '@/design/theme';
import { heroGradients, learnerColors, neutral, type HeroGradient } from '@/design/tokens';
import { useAppStore } from '@/state/AppStore';
import { useActiveProfile, useProfiles } from '@/state/hooks';
import { ParentGateModal } from '@/features/parent/ParentGateModal';
import { revokeParentAccess } from '@/features/parent/parentSession';
import { markPickerHandled } from './launch';
import { avatarEmoji, homeFor, quickSwitchNeedsGate, switcherOrder, trackLabel } from './logic/learners';
import { GradientPanel, RingedAvatar, TRACK_TINT } from './parts';
import { learnerLanguages, splitLanguages } from './logic/languages';

/** Small pill on a learner's gradient: glass for most, solid white for the one that stands out. */
function OnHeroPill({ label, glyph, solid, hero }: { label: string; glyph?: string; solid?: boolean; hero: HeroGradient }) {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: 8,
        minHeight: 24,
        borderRadius: 999,
        backgroundColor: solid ? neutral[0] : hero.glass,
        borderWidth: 1,
        borderColor: solid ? neutral[0] : hero.glassBorder,
      }}
    >
      {glyph ? (
        <Text variant="caption" maxFontSizeMultiplier={1.1}>
          {glyph}
        </Text>
      ) : null}
      <Text variant="caption" maxFontSizeMultiplier={1.15} numberOfLines={1} style={{ color: solid ? hero.stops[1] : hero.on }}>
        {label}
      </Text>
    </View>
  );
}

/**
 * One learner in the quick switcher, on their track's colours like the learners page: a ringed face, the full name,
 * the track and their languages (the one in use is solid). The current learner gets a thick ring and a "Now" badge.
 */
function SwitchRow({ p, current, onPress }: { p: UserProfile; current: boolean; onPress: () => void }) {
  const theme = useTheme();
  const { state } = useAppStore();
  const lc = learnerColors[p.track][theme.scheme];
  const hero = heroGradients[p.track][theme.scheme];
  const all = learnerLanguages(p, state.progress[p.id]);
  const langs = splitLanguages(all).learning;
  return (
    <PressableScale
      onPress={onPress}
      testID={`switch-to-${p.name}`}
      accessibilityRole="button"
      accessibilityState={{ selected: current }}
      accessibilityLabel={`${p.name}, ${trackLabel(p.track)}, ${langs.map((l) => l.title).join(' and ')}${current ? ', learning now' : ''}`}
      style={{ borderRadius: theme.radius.xl, borderWidth: 3, borderColor: current ? lc.accent : 'transparent', padding: current ? 2 : 0 }}
    >
      <GradientPanel
        stops={hero.stops}
        style={{
          flexDirection: 'row',
          justifyContent: 'flex-start',
          gap: theme.spacing.md,
          paddingHorizontal: theme.spacing.md,
          paddingVertical: theme.spacing.sm + 2,
          borderRadius: theme.radius.lg + (current ? 0 : 2),
          minHeight: 76,
        }}
      >
        <RingedAvatar name={p.name} emoji={avatarEmoji(p.avatar)} track={p.track} size={48} />
        <View style={{ flex: 1, gap: 4 }}>
          <Text variant="title" numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.8} style={{ color: hero.on }}>
            {p.name}
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4 }}>
            <OnHeroPill label={trackLabel(p.track)} hero={hero} />
            {(langs.length ? langs : all.filter((l) => l.current)).map((l) => (
              <OnHeroPill key={l.lang} glyph={l.glyph} label={l.title} solid={l.current} hero={hero} />
            ))}
          </View>
        </View>
        {current ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, minHeight: 30, borderRadius: 999, backgroundColor: neutral[0] }}>
            <Icon name="check" size={14} color={hero.stops[1]} />
            <Text variant="caption" maxFontSizeMultiplier={1.15} style={{ color: hero.stops[1] }}>
              Now
            </Text>
          </View>
        ) : (
          <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: hero.glass, borderWidth: 1, borderColor: hero.glassBorder, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="chevron" size={22} color={hero.on} />
          </View>
        )}
      </GradientPanel>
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
  const list = useMemo(() => switcherOrder(profiles, active?.id), [profiles, active?.id]);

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
      <Avatar name={profile.name} emoji={avatarEmoji(profile.avatar)} size={size} tint={TRACK_TINT[profile.track]} />
      <View style={{ position: 'absolute', right: 0, bottom: 2, width: 20, height: 20, borderRadius: 10, backgroundColor: theme.colors.primary, borderWidth: 2, borderColor: theme.colors.surface, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="swap" size={11} color={theme.colors.onPrimary} />
      </View>
    </PressableScale>
  );
}
