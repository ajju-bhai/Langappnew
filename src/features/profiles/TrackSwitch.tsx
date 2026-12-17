import React, { useState } from 'react';
import { View } from 'react-native';
import { Dialog, PressableScale, Text } from '@/components';
import { courseFor, getCourse, type AgeTrack, type UserProfile } from '@/core';
import { Icon } from '@/icons/Icon';
import { useTheme } from '@/design/theme';
import { heroGradients, learnerColors } from '@/design/tokens';
import { useAppStore } from '@/state/AppStore';
import { useProfiles } from '@/state/hooks';
import { WHO_OPTIONS } from '@/features/onboarding/logic/options';
import { ParentGateModal } from '@/features/parent/ParentGateModal';
import { GradientPanel } from './parts';
import { hasProgressIn, switchNeedsGate, trackLabel, trackSwitchMessage, trackSwitchPatch } from './logic/learners';

/** The three tracks as compact rows: picture on the track's gradient, title, ages and a check on the current one. */
export function TrackOptions({ current, onPick, testPrefix = 'track' }: { current: AgeTrack; onPick: (track: AgeTrack) => void; testPrefix?: string }) {
  const theme = useTheme();
  const { colors } = theme;
  return (
    <View accessibilityRole="radiogroup" style={{ gap: theme.spacing.sm }}>
      {WHO_OPTIONS.map((o) => {
        const selected = o.track === current;
        const hero = heroGradients[o.track][theme.scheme];
        const lc = learnerColors[o.track][theme.scheme];
        return (
          <PressableScale
            key={o.track}
            onPress={() => onPick(o.track)}
            testID={`${testPrefix}-${o.track}`}
            accessibilityRole="radio"
            accessibilityState={{ selected, checked: selected }}
            accessibilityLabel={`${o.title}, ${o.range}${selected ? ', current track' : ''}`}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: theme.spacing.md,
              minHeight: 64,
              padding: theme.spacing.sm,
              borderRadius: theme.radius.lg,
              borderWidth: selected ? 2 : 1,
              // Every track row wears its learner tint; the current one is outlined in its accent and says "Now".
              borderColor: selected ? lc.accent : lc.container,
              backgroundColor: lc.container,
            }}
          >
            <GradientPanel stops={hero.stops} bloom={false} style={{ width: 48, height: 48, borderRadius: 14 }}>
              <Text allowFontScaling={false} style={{ fontSize: 24, lineHeight: 30 }}>
                {o.glyph}
              </Text>
            </GradientPanel>
            <View style={{ flex: 1, gap: 2 }}>
              <Text variant="title">{o.title}</Text>
              <Text variant="caption" color="textMuted">
                {o.range}
              </Text>
            </View>
            {selected ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, minHeight: 28, borderRadius: 999, backgroundColor: lc.accent }}>
                <Icon name="check" size={14} color={colors.surface} />
                <Text variant="caption" style={{ color: colors.surface, fontWeight: '700' }}>
                  Now
                </Text>
              </View>
            ) : (
              <Icon name="chevron" size={22} color={lc.accent} />
            )}
          </PressableScale>
        );
      })}
    </View>
  );
}

/**
 * Confirm-and-apply flow for moving a learner to another track. Shows the parent gate first when a child leaves the
 * kids track (unless the caller is already behind the gate), then a plain dialog that says what is kept.
 */
export function useTrackSwitch({ gated = false, onSwitched }: { gated?: boolean; onSwitched?: (profile: UserProfile, track: AgeTrack) => void } = {}) {
  const { state } = useAppStore();
  const { updateProfile } = useProfiles();
  const [pending, setPending] = useState<{ profile: UserProfile; track: AgeTrack } | null>(null);
  const [gateFor, setGateFor] = useState<{ profile: UserProfile; track: AgeTrack } | null>(null);

  const request = (profile: UserProfile, track: AgeTrack) => {
    if (track === profile.track) return;
    if (!gated && switchNeedsGate(profile.track, track)) setGateFor({ profile, track });
    else setPending({ profile, track });
  };

  const apply = () => {
    if (!pending) return;
    const { profile, track } = pending;
    setPending(null);
    updateProfile(profile.id, trackSwitchPatch(profile, track));
    onSwitched?.(profile, track);
  };

  const lang = pending ? (getCourse(pending.profile.courseId)?.targetLang ?? 'en') : 'en';
  const nextCourse = pending ? courseFor(pending.track, lang) : undefined;
  const message = pending ? trackSwitchMessage(pending.profile.name, pending.profile.track, pending.track, hasProgressIn(nextCourse?.id, state.progress[pending.profile.id])) : undefined;

  const ui = (
    <>
      <Dialog
        visible={!!pending}
        title={pending ? `Move ${pending.profile.name} to ${trackLabel(pending.track)}?` : 'Change track?'}
        message={message}
        onClose={() => setPending(null)}
        testID="track-switch-dialog"
        actions={[
          { label: 'Cancel', variant: 'ghost', onPress: () => setPending(null) },
          { label: pending ? `Move to ${trackLabel(pending.track)}` : 'Move', onPress: apply },
        ]}
      />
      <ParentGateModal
        visible={!!gateFor}
        reason="A grown-up must approve moving a child out of the kids track."
        onCancel={() => setGateFor(null)}
        onPass={() => {
          setPending(gateFor);
          setGateFor(null);
        }}
      />
    </>
  );
  return { request, ui };
}

/** Track picker with its confirm flow, for Settings screens. */
export function TrackSwitch({ profile, gated, hint, onSwitched }: { profile: UserProfile; gated?: boolean; hint?: string; onSwitched?: (profile: UserProfile, track: AgeTrack) => void }) {
  const theme = useTheme();
  const { request, ui } = useTrackSwitch({ gated, onSwitched });
  return (
    <View style={{ gap: theme.spacing.sm }}>
      <TrackOptions current={profile.track} onPick={(t) => request(profile, t)} testPrefix="switch-track" />
      {hint ? (
        <Text variant="caption" color="textMuted">
          {hint}
        </Text>
      ) : null}
      {ui}
    </View>
  );
}
