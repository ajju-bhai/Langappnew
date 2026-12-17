import React, { useState } from 'react';
import { View } from 'react-native';
import { BottomSheet, PressableScale, Text } from '@/components';
import type { UserProfile } from '@/core';
import { Icon } from '@/icons/Icon';
import { useTheme } from '@/design/theme';
import { candyAt, heroFor } from '@/design/tokens';

/** Each language row wears a soft candy tint of its own (by this order), so the list reads in colour, not white. */
const LANG_ORDER = ['en', 'fr', 'hi', 'ta', 'de', 'ja'];
import { useAppStore } from '@/state/AppStore';
import { useProfiles } from '@/state/hooks';
import { ParentGateModal } from '@/features/parent/ParentGateModal';
import { GradientPanel } from './parts';
import { addLanguageNeedsGate, languageSwitchPatch, learnerLanguages, splitLanguages, type LearnerLanguage } from './logic/languages';

function LanguageRow({ l, track, onPress }: { l: LearnerLanguage; track: UserProfile['track']; onPress: () => void }) {
  const theme = useTheme();
  const { colors } = theme;
  const hero = heroFor(track, theme.scheme, l.lang);
  const learning = l.current || l.started;
  const tint = candyAt(Math.max(0, LANG_ORDER.indexOf(l.lang)), theme.scheme);
  const detail = learning ? (l.lessonsDone > 0 ? `${l.level} · ${l.lessonsDone === 1 ? '1 lesson done' : `${l.lessonsDone} lessons done`}` : `${l.level} · Not started yet`) : l.blurb;
  return (
    <PressableScale
      onPress={onPress}
      testID={`language-${l.lang}`}
      accessibilityRole="radio"
      accessibilityState={{ selected: l.current, checked: l.current }}
      accessibilityLabel={`${l.title}. ${detail}${l.current ? '. Learning now' : ''}`}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.spacing.md,
        minHeight: 72,
        padding: theme.spacing.sm,
        borderRadius: theme.radius.lg,
        borderWidth: l.current ? 2 : 1,
        borderColor: l.current ? hero.stops[1] : tint.container,
        backgroundColor: tint.container,
      }}
    >
      <GradientPanel stops={hero.stops} bloom={false} style={{ width: 56, height: 56, borderRadius: 16, gap: 0 }}>
        <Text allowFontScaling={false} style={{ fontSize: 26, lineHeight: 32 }}>
          {l.glyph}
        </Text>
      </GradientPanel>
      <View style={{ flex: 1, gap: 2 }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: theme.spacing.sm }}>
          <Text variant="title">{l.title}</Text>
          {l.nativeName !== l.title ? (
            <Text variant="caption" color="textMuted">
              {l.nativeName}
            </Text>
          ) : null}
        </View>
        <Text variant="caption" color="textMuted" numberOfLines={2}>
          {detail}
        </Text>
      </View>
      {l.current ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, minHeight: 28, borderRadius: 999, backgroundColor: hero.stops[1] }}>
          <Icon name="check" size={14} color={hero.on} />
          <Text variant="caption" style={{ color: hero.on, fontWeight: '700' }}>
            Now
          </Text>
        </View>
      ) : learning ? (
        <Icon name="chevron" size={22} color={tint.onContainer} />
      ) : (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, minHeight: 32, borderRadius: 999, backgroundColor: colors.surface }}>
          <Icon name="plus" size={14} color={tint.onContainer} />
          <Text variant="caption" style={{ color: tint.onContainer, fontWeight: '700' }}>
            Add
          </Text>
        </View>
      )}
    </PressableScale>
  );
}

/** The learner's languages (with their own level and lessons) and the languages they can add. */
export function LanguageOptions({ profile, onPick }: { profile: UserProfile; onPick: (l: LearnerLanguage) => void }) {
  const theme = useTheme();
  const { state } = useAppStore();
  const { learning, more } = splitLanguages(learnerLanguages(profile, state.progress[profile.id]));
  return (
    <View style={{ gap: theme.spacing.md }}>
      <View accessibilityRole="radiogroup" style={{ gap: theme.spacing.sm }}>
        <Text variant="label" color="textMuted" accessibilityRole="header">
          {`Learning (${learning.length})`}
        </Text>
        {learning.map((l) => (
          <LanguageRow key={l.lang} l={l} track={profile.track} onPress={() => onPick(l)} />
        ))}
      </View>
      {more.length ? (
        <View style={{ gap: theme.spacing.sm }}>
          <Text variant="label" color="textMuted" accessibilityRole="header">
            Add a language
          </Text>
          {more.map((l) => (
            <LanguageRow key={l.lang} l={l} track={profile.track} onPress={() => onPick(l)} />
          ))}
        </View>
      ) : null}
      <Text variant="caption" color="textMuted">
        {`${profile.name} can learn as many languages as they like on this one profile. Each keeps its own level and lessons, so switching back picks up where they left off.`}
      </Text>
    </View>
  );
}

/**
 * Languages sheet for a learner: switch between the languages they learn or add another, on the same profile.
 * A child adding a brand-new language goes through the grown-up check first (unless the caller is already behind it).
 */
export function useLanguages({ gated = false, onSwitched }: { gated?: boolean; onSwitched?: (profile: UserProfile, lang: string) => void } = {}) {
  const { state } = useAppStore();
  const { updateProfile } = useProfiles();
  const [forId, setForId] = useState<string | null>(null);
  const [gateFor, setGateFor] = useState<{ profile: UserProfile; lang: string } | null>(null);
  const profile = forId ? state.profiles.find((p) => p.id === forId) : undefined;

  const apply = (p: UserProfile, lang: string) => {
    const patch = languageSwitchPatch(p, lang);
    if (patch.courseId) updateProfile(p.id, patch);
    onSwitched?.(p, lang);
  };
  const pick = (l: LearnerLanguage) => {
    if (!profile) return;
    const p = profile;
    setForId(null);
    if (l.current) return;
    if (!gated && addLanguageNeedsGate(p.track, l)) setTimeout(() => setGateFor({ profile: p, lang: l.lang }), 250);
    else apply(p, l.lang);
  };

  const ui = (
    <>
      <BottomSheet visible={!!profile} onClose={() => setForId(null)} title={profile ? `${profile.name}'s languages` : 'Languages'} scroll testID="languages-sheet">
        {profile ? <LanguageOptions profile={profile} onPick={pick} /> : null}
      </BottomSheet>
      <ParentGateModal
        visible={!!gateFor}
        reason="A grown-up must approve starting a new language."
        onCancel={() => setGateFor(null)}
        onPass={() => {
          const g = gateFor;
          setGateFor(null);
          if (g) apply(g.profile, g.lang);
        }}
      />
    </>
  );
  return { open: (p: UserProfile) => setForId(p.id), ui };
}

/** A tappable pill on a hero ("🦚 Hindi ▾") that opens the learner's languages. */
export function LanguagePill({ glyph, title, count, ink, glass, border, onPress, testID = 'language-pill' }: { glyph: string; title: string; count: number; ink: string; glass: string; border: string; onPress: () => void; testID?: string }) {
  return (
    <PressableScale
      onPress={onPress}
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={`Learning ${title}${count > 1 ? `, one of ${count} languages` : ''}. Change or add a language`}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingLeft: 8, paddingRight: 10, minHeight: 32, borderRadius: 999, backgroundColor: glass, borderWidth: 1, borderColor: border }}
    >
      <Text allowFontScaling={false} style={{ fontSize: 16, lineHeight: 20 }}>
        {glyph}
      </Text>
      <Text variant="label" style={{ color: ink }}>
        {count > 1 ? `${title} +${count - 1}` : title}
      </Text>
      <Icon name="swap" size={14} color={ink} />
    </PressableScale>
  );
}
