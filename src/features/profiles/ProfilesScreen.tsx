import React, { useMemo, useState } from 'react';
import { View } from 'react-native';
import { Redirect, useRouter } from 'expo-router';
import { getCourse, type AgeTrack, type UserProfile } from '@/core';
import { AppBar, Button, BottomSheet, Card, Chip, Dialog, ListItem, Screen, Text, TextField } from '@/components';
import { Icon } from '@/icons/Icon';
import { useTheme } from '@/design/theme';
import { useAppStore } from '@/state/AppStore';
import { useProfiles, useTesterMode } from '@/state/hooks';
import { testerCopy } from '@/features/tester/copy';
import { cleanName, WHO_OPTIONS } from '@/features/onboarding/logic/options';
import { ParentGateModal } from '@/features/parent/ParentGateModal';
import { revokeParentAccess } from '@/features/parent/parentSession';
import { markPickerHandled } from './launch';
import { AddLearnerCard, FamilyHeader, LearnerCard, LearnerRow } from './parts';
import { TrackOptions, useTrackSwitch } from './TrackSwitch';
import { useLanguages } from './LanguagesSheet';
import {
  canAddLearner, filterLearners, findDuplicates, homeFor, MAX_LEARNERS, mergeMessage, mergeNeedsGate, showFinder, shownText, sortLearners, splitLearners, summarizeLearner,
  trackCounts, trackLabel, type LearnerSummary, type TrackFilter,
} from './logic/learners';

const FILTERS: ReadonlyArray<{ id: TrackFilter; label: string }> = [
  { id: 'all', label: 'Everyone' },
  { id: 'kids', label: trackLabel('kids') },
  { id: 'teen', label: trackLabel('teen') },
  { id: 'adult', label: trackLabel('adult') },
];

/**
 * "Who's learning?". The current learner is a full card; everyone else is a compact row, so the page stays short as
 * learners are added. With more than five learners a search box and track filters appear. Manage turns each row into
 * a menu: languages, rename, change track (kids, young learner, adult), join a duplicate or remove. A person added
 * twice under the same name gets a banner to join the records into one learner with all their languages.
 */
export function ProfilesScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { state } = useAppStore();
  const { ready, profiles, activeProfileId, setActiveProfile, updateProfile, removeProfile, mergeProfiles } = useProfiles();
  const { testerMode } = useTesterMode();
  const [manage, setManage] = useState(false);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<TrackFilter>('all');
  const [menuFor, setMenuFor] = useState<LearnerSummary | null>(null);
  const [trackFor, setTrackFor] = useState<LearnerSummary | null>(null);
  const [renaming, setRenaming] = useState<LearnerSummary | null>(null);
  const [draftName, setDraftName] = useState('');
  const [removing, setRemoving] = useState<LearnerSummary | null>(null);
  const [gateFor, setGateFor] = useState<LearnerSummary | null>(null);
  /** A join waiting for confirmation: keep one record, fold the others into it. */
  const [joining, setJoining] = useState<{ keepId: string; dropIds: string[] } | null>(null);
  const [joinGate, setJoinGate] = useState<{ keepId: string; dropIds: string[] } | null>(null);
  const [mergeFor, setMergeFor] = useState<LearnerSummary | null>(null);

  const learners = useMemo(() => {
    const now = Date.now();
    const tz = -new Date().getTimezoneOffset();
    return sortLearners(profiles).map((p) => summarizeLearner(p, getCourse(p.courseId), state.progress[p.id], activeProfileId, now, tz));
  }, [profiles, state.progress, activeProfileId]);

  const profileOf = (id: string): UserProfile | undefined => profiles.find((p) => p.id === id);
  const { request: requestTrack, ui: trackUi } = useTrackSwitch({
    onSwitched: (p, track) => {
      if (p.id === activeProfileId) router.replace(homeFor(track));
    },
  });

  const languages = useLanguages();
  const duplicates = useMemo(() => findDuplicates(profiles, activeProfileId), [profiles, activeProfileId]);

  if (ready && profiles.length === 0) return <Redirect href="/onboarding" />;

  const finder = showFinder(learners.length);
  const { current, others } = splitLearners(learners);
  const visibleOthers = finder ? filterLearners(others, query, filter) : others;
  const currentVisible = !!current && (!finder || filterLearners([current], query, filter).length === 1);
  const shownCount = visibleOthers.length + (currentVisible ? 1 : 0);
  const counts = trackCounts(learners);
  const full = !canAddLearner(learners.length);

  const choose = (l: LearnerSummary) => {
    revokeParentAccess();
    markPickerHandled();
    setActiveProfile(l.id);
    router.replace(homeFor(l.track));
  };
  const addLearner = () => {
    if (full) return;
    revokeParentAccess();
    markPickerHandled();
    router.push('/onboarding/who');
  };
  const startRename = (l: LearnerSummary) => {
    setDraftName(l.name);
    setRenaming(l);
  };
  const saveRename = () => {
    const name = cleanName(draftName);
    if (renaming && name) updateProfile(renaming.id, { name });
    setRenaming(null);
  };
  const askRemove = (l: LearnerSummary) => (l.removeNeedsGate ? setGateFor(l) : setRemoving(l));
  const confirmRemove = () => {
    if (!removing) return;
    const id = removing.id;
    const wasLast = learners.length === 1;
    setRemoving(null);
    removeProfile(id);
    if (wasLast) router.replace('/onboarding');
  };
  const pickTrack = (track: AgeTrack) => {
    const l = trackFor;
    setTrackFor(null);
    const p = l ? profileOf(l.id) : undefined;
    if (p) setTimeout(() => requestTrack(p, track), 250);
  };
  const openLanguages = (l: LearnerSummary) => {
    const p = profileOf(l.id);
    if (p) languages.open(p);
  };
  const askJoin = (keepId: string, dropIds: string[]) => {
    const drops = dropIds.map(profileOf).filter((p): p is UserProfile => !!p);
    if (mergeNeedsGate(drops)) setJoinGate({ keepId, dropIds });
    else setJoining({ keepId, dropIds });
  };
  const confirmJoin = () => {
    if (!joining) return;
    for (const id of joining.dropIds) mergeProfiles(joining.keepId, id);
    setJoining(null);
  };
  const joinKeep = joining ? profileOf(joining.keepId) : undefined;
  const joinDrops = joining ? joining.dropIds.map(profileOf).filter((p): p is UserProfile => !!p) : [];
  const joinLanguages = joining
    ? Array.from(new Set([joining.keepId, ...joining.dropIds].flatMap((id) => learners.find((x) => x.id === id)?.languages.map((x) => x.title) ?? [])))
    : [];
  // The menu sheet closes before the next sheet or dialog opens, so two pop-ups never stack.
  const fromMenu = (fn: (l: LearnerSummary) => void) => () => {
    const l = menuFor;
    setMenuFor(null);
    if (l) setTimeout(() => fn(l), 250);
  };

  const back = router.canGoBack() ? () => router.back() : undefined;

  return (
    <Screen
      appBar={
        <AppBar
          title="Learners"
          onBack={back}
          actions={<Button label={manage ? 'Done' : 'Manage'} variant="ghost" size="sm" icon={manage ? 'check' : 'edit'} onPress={() => setManage((m) => !m)} testID="profiles-manage" />}
        />
      }
      gap={theme.layout.cardGap}
    >
      <FamilyHeader title="Who's learning?" subtitle={manage ? 'Languages, rename, change track, join or remove' : 'One card per person, with all their languages'} learners={learners} />

      {duplicates.map((d) => (
        <Card key={d.keepId} variant="filled" padding="md" testID={`duplicate-${d.name}`} style={{ borderRadius: theme.radius.lg }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}>
            <Icon name="users" size={26} color={theme.colors.primary} />
            <View style={{ flex: 1, gap: 2 }}>
              <Text variant="title">{`${d.name} is here ${d.dropIds.length + 1} times`}</Text>
              <Text variant="caption" color="textMuted">
                Join them into one learner. Each language keeps its lessons and stars.
              </Text>
            </View>
            <Button label="Join" size="sm" onPress={() => askJoin(d.keepId, d.dropIds)} testID={`join-${d.name}`} />
          </View>
        </Card>
      ))}

      {finder ? (
        <View style={{ gap: theme.spacing.sm }}>
          <TextField label="Find a learner" leadingIcon="search" value={query} onChangeText={setQuery} autoCapitalize="none" autoCorrect={false} returnKeyType="search" testID="profiles-search" />
          <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm }}>
            {FILTERS.filter((f) => f.id === 'all' || counts[f.id] > 0).map((f) => (
              <Chip key={f.id} label={`${f.label} ${counts[f.id]}`} selected={filter === f.id} onPress={() => setFilter(f.id)} testID={`profiles-filter-${f.id}`} />
            ))}
          </View>
        </View>
      ) : null}

      {current && currentVisible ? (
        <LearnerCard
          learner={current}
          manage={manage}
          onChoose={() => choose(current)}
          onRename={() => startRename(current)}
          onChangeTrack={() => setTrackFor(current)}
          onLanguages={() => openLanguages(current)}
          onRemove={() => askRemove(current)}
        />
      ) : null}

      {visibleOthers.length > 0 ? (
        <View style={{ gap: theme.spacing.sm }}>
          <Text variant="label" color="textMuted" accessibilityRole="header">
            {current ? 'Switch to' : 'Learners'}
          </Text>
          {visibleOthers.map((l) => (
            <LearnerRow key={l.id} learner={l} manage={manage} onChoose={() => choose(l)} onMore={() => setMenuFor(l)} />
          ))}
        </View>
      ) : null}

      {finder ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
          <Text variant="caption" color="textMuted" style={{ flex: 1 }}>
            {shownCount === 0 ? 'No learner matches. Try another name or filter.' : shownText(shownCount, learners.length)}
          </Text>
          {query || filter !== 'all' ? (
            <Button
              label="Clear"
              variant="ghost"
              size="sm"
              onPress={() => {
                setQuery('');
                setFilter('all');
              }}
              testID="profiles-clear"
            />
          ) : null}
        </View>
      ) : null}

      <AddLearnerCard onPress={addLearner} glyphs={WHO_OPTIONS} full={full} max={MAX_LEARNERS} />

      {testerMode ? (
        <Button label={testerCopy.openPanel} variant="tonal" icon="list" fullWidth onPress={() => router.push('/tester')} testID="profiles-open-tester-panel" />
      ) : null}

      <BottomSheet visible={!!menuFor} onClose={() => setMenuFor(null)} title={menuFor ? menuFor.name : 'Learner'} testID="learner-menu">
        {menuFor ? (
          <View>
            <ListItem title="Switch to this learner" leadingIcon="forward" onPress={fromMenu(choose)} testID="menu-choose" />
            <ListItem title="Languages" subtitle={menuFor.languagesLabel} leadingIcon="translate" onPress={fromMenu(openLanguages)} testID="menu-languages" />
            <ListItem title="Rename" leadingIcon="edit" onPress={fromMenu(startRename)} testID="menu-rename" />
            <ListItem title="Change track" subtitle={`Now: ${menuFor.trackLabel}`} leadingIcon="swap" onPress={fromMenu((l) => setTrackFor(l))} testID="menu-track" />
            {learners.length > 1 ? <ListItem title="Join with another learner" subtitle="For someone added twice" leadingIcon="users" onPress={fromMenu((l) => setMergeFor(l))} testID="menu-merge" /> : null}
            <ListItem title="Remove" leadingIcon="trash" onPress={fromMenu(askRemove)} testID="menu-remove" />
          </View>
        ) : null}
      </BottomSheet>

      <BottomSheet visible={!!trackFor} onClose={() => setTrackFor(null)} title={trackFor ? `Which track for ${trackFor.name}?` : 'Change track'} testID="track-sheet">
        {trackFor ? (
          <View style={{ gap: theme.spacing.md }}>
            <Text variant="bodySm" color="textMuted">
              {`Lessons, stars and streak stay with ${trackFor.name}. Each track keeps its own place, so switching back is safe.`}
            </Text>
            <TrackOptions current={trackFor.track} onPick={pickTrack} testPrefix="pick-track" />
          </View>
        ) : null}
      </BottomSheet>

      <BottomSheet visible={!!mergeFor} onClose={() => setMergeFor(null)} title={mergeFor ? `Join ${mergeFor.name} with...` : 'Join learners'} scroll testID="merge-sheet">
        {mergeFor ? (
          <View style={{ gap: theme.spacing.sm }}>
            <Text variant="bodySm" color="textMuted">
              {`Pick the other record for the same person. Its lessons, stars and languages move to ${mergeFor.name}, and it leaves the list.`}
            </Text>
            {learners
              .filter((l) => l.id !== mergeFor.id)
              .map((l) => (
                <ListItem
                  key={l.id}
                  title={l.name}
                  subtitle={`${l.trackLabel} · ${l.languagesLabel}`}
                  leadingIcon="user"
                  onPress={() => {
                    const keep = mergeFor;
                    setMergeFor(null);
                    setTimeout(() => askJoin(keep.id, [l.id]), 250);
                  }}
                  testID={`merge-pick-${l.name}`}
                />
              ))}
          </View>
        ) : null}
      </BottomSheet>

      <BottomSheet
        visible={!!renaming}
        onClose={() => setRenaming(null)}
        title="Rename learner"
        footer={<Button label="Save name" fullWidth disabled={!cleanName(draftName)} onPress={saveRename} testID="rename-save" />}
      >
        <TextField label="Name" value={draftName} onChangeText={setDraftName} autoCapitalize="words" maxLength={24} returnKeyType="done" onSubmitEditing={saveRename} testID="rename-input" />
      </BottomSheet>

      <Dialog
        visible={!!removing}
        title={removing ? `Remove ${removing.name}?` : 'Remove learner?'}
        message="Their lessons, stars and review cards are deleted from this phone. This cannot be undone."
        onClose={() => setRemoving(null)}
        actions={[
          { label: 'Keep learner', variant: 'ghost', onPress: () => setRemoving(null) },
          { label: 'Remove', variant: 'danger', onPress: confirmRemove },
        ]}
      />

      <Dialog
        visible={!!joining}
        title={joinKeep ? `Join into one ${joinKeep.name}?` : 'Join learners?'}
        message={joinKeep ? mergeMessage(joinKeep, joinDrops, joinLanguages) : undefined}
        onClose={() => setJoining(null)}
        testID="join-dialog"
        actions={[
          { label: 'Cancel', variant: 'ghost', onPress: () => setJoining(null) },
          { label: 'Join', onPress: confirmJoin },
        ]}
      />

      <ParentGateModal
        visible={!!joinGate}
        reason="A grown-up must approve joining a child's profile."
        onCancel={() => setJoinGate(null)}
        onPass={() => {
          setJoining(joinGate);
          setJoinGate(null);
        }}
      />

      <ParentGateModal
        visible={!!gateFor}
        reason="A grown-up must approve removing a child's profile."
        onCancel={() => setGateFor(null)}
        onPass={() => {
          setRemoving(gateFor);
          setGateFor(null);
        }}
      />

      {trackUi}
      {languages.ui}
    </Screen>
  );
}
