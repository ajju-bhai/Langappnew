import React, { useMemo, useState } from 'react';
import { Redirect, useRouter } from 'expo-router';
import { getCourse } from '@/core';
import { AppBar, Button, BottomSheet, Dialog, Screen, TextField } from '@/components';
import { useTheme } from '@/design/theme';
import { useAppStore } from '@/state/AppStore';
import { useProfiles, useTesterMode } from '@/state/hooks';
import { testerCopy } from '@/features/tester/copy';
import { cleanName, WHO_OPTIONS } from '@/features/onboarding/logic/options';
import { ParentGateModal } from '@/features/parent/ParentGateModal';
import { revokeParentAccess } from '@/features/parent/parentSession';
import { markPickerHandled } from './launch';
import { AddLearnerCard, FamilyHeader, LearnerCard } from './parts';
import { homeFor, sortLearners, summarizeLearner, type LearnerSummary } from './logic/learners';

/** "Who's learning?": every learner on this phone as a big card. Tap to switch, Manage to rename or remove. */
export function ProfilesScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { state } = useAppStore();
  const { ready, profiles, activeProfileId, setActiveProfile, updateProfile, removeProfile } = useProfiles();
  const { testerMode } = useTesterMode();
  const [manage, setManage] = useState(false);
  const [renaming, setRenaming] = useState<LearnerSummary | null>(null);
  const [draftName, setDraftName] = useState('');
  const [removing, setRemoving] = useState<LearnerSummary | null>(null);
  const [gateFor, setGateFor] = useState<LearnerSummary | null>(null);

  const learners = useMemo(() => {
    const now = Date.now();
    const tz = -new Date().getTimezoneOffset();
    return sortLearners(profiles).map((p) => summarizeLearner(p, getCourse(p.courseId), state.progress[p.id], activeProfileId, now, tz));
  }, [profiles, state.progress, activeProfileId]);

  if (ready && profiles.length === 0) return <Redirect href="/onboarding" />;

  const choose = (l: LearnerSummary) => {
    revokeParentAccess();
    markPickerHandled();
    setActiveProfile(l.id);
    router.replace(homeFor(l.track));
  };
  const addLearner = () => {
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
      <FamilyHeader title="Who's learning?" subtitle={manage ? 'Rename or remove a learner' : 'Tap a card to jump back in'} learners={learners} />

      {learners.map((l) => (
        <LearnerCard key={l.id} learner={l} manage={manage} onChoose={() => choose(l)} onRename={() => startRename(l)} onRemove={() => askRemove(l)} />
      ))}

      <AddLearnerCard onPress={addLearner} glyphs={WHO_OPTIONS} />

      {testerMode ? (
        <Button label={testerCopy.openPanel} variant="tonal" icon="list" fullWidth onPress={() => router.push('/tester')} testID="profiles-open-tester-panel" />
      ) : null}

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

      <ParentGateModal
        visible={!!gateFor}
        reason="A grown-up must approve removing a child's profile."
        onCancel={() => setGateFor(null)}
        onPass={() => {
          setRemoving(gateFor);
          setGateFor(null);
        }}
      />
    </Screen>
  );
}
