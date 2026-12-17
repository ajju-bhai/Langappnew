import React, { useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { AppBar, Button, Card, Dialog, ListItem, Screen, SectionHeader, SegmentedControl, SwitchRow, Text } from '@/components';
import { useTheme } from '@/design/theme';
import { t } from '@/i18n/ui.en';
import { useActiveProfile, useFamilyLeague, usePrefs, useProgress, useTesterMode } from '@/state/hooks';
import { leagueCopy } from '@/features/play/copy';
import { TesterSwitch } from '@/features/tester/TesterSwitch';
import { testerCopy } from '@/features/tester/copy';
import { revokeParentAccess } from './parentSession';
import { LanguageSwitch } from '@/features/profiles/LanguageSwitch';
import { TrackSwitch } from '@/features/profiles/TrackSwitch';
import { homeFor } from '@/features/profiles/logic/learners';
import { useRequireParent } from './useParentAccess';

const SIZES = [
  { value: '1', label: 'Normal' },
  { value: '1.15', label: 'Large' },
  { value: '1.3', label: 'Largest' },
];

export function SettingsScreen() {
  const theme = useTheme();
  const router = useRouter();
  const allowed = useRequireParent();
  const profile = useActiveProfile();
  const { prefs, updatePrefs } = usePrefs();
  const { resetProgress } = useProgress();
  const { testerMode } = useTesterMode();
  const league = useFamilyLeague();
  const [confirm, setConfirm] = useState(false);
  if (!allowed || !profile) return null;

  return (
    <Screen appBar={<AppBar title={t('settings.title')} onBack={() => router.back()} />} gap={theme.spacing.xl}>
      <View style={{ gap: theme.spacing.sm }}>
        <SectionHeader title={t('settings.textSize')} />
        <SegmentedControl
          label={t('settings.textSize')}
          options={SIZES}
          value={String(prefs.textScale)}
          onChange={(v) => updatePrefs({ textScale: Number(v) as 1 | 1.15 | 1.3 })}
        />
        <Card padding="sm">
          <SwitchRow icon="volume" label={t('settings.sound')} description="Cheers and taps in the game." value={prefs.sounds} onValueChange={(v) => updatePrefs({ sounds: v })} testID="switch-sounds" />
        </Card>
      </View>

      <View style={{ gap: theme.spacing.sm }}>
        <SectionHeader title="Language" />
        <Card padding="md">
          <LanguageSwitch profile={profile} hint="The new languages start with the alphabet." />
        </Card>
      </View>

      <View style={{ gap: theme.spacing.sm }}>
        <SectionHeader title="Track" />
        <Card padding="md">
          <TrackSwitch
            profile={profile}
            gated
            hint={`Move ${profile.name} to the young learner or adult track when they outgrow the kids games. Their lessons, stars and streak are kept.`}
            onSwitched={(_p, t) => {
              revokeParentAccess();
              router.replace(homeFor(t));
            }}
          />
        </Card>
      </View>

      <View style={{ gap: theme.spacing.sm }}>
        <SectionHeader title="Level" />
        <Card padding="none">
          <ListItem
            title={`Check ${profile.name}'s level`}
            subtitle="A short quiz to do together, about 5 to 10 minutes. It can unlock later lessons."
            leadingIcon="target"
            chevron
            onPress={() => router.push(`/placement/${profile.courseId}`)}
            testID="parent-run-placement"
          />
        </Card>
      </View>

      <View style={{ gap: theme.spacing.sm }}>
        <SectionHeader title="Learners" />
        <Card padding="none">
          <ListItem
            title="Switch learner"
            subtitle="Choose who is learning on this phone"
            leadingIcon="swap"
            chevron
            onPress={() => {
              revokeParentAccess();
              router.push('/profiles');
            }}
            divider
            testID="parent-switch-learner-settings"
          />
          <ListItem
            title="Add another learner"
            leadingIcon="plus"
            chevron
            onPress={() => {
              revokeParentAccess();
              router.push('/onboarding');
            }}
            testID="parent-add-learner"
          />
        </Card>
      </View>

      <View style={{ gap: theme.spacing.sm }}>
        <SectionHeader title={leagueCopy.kids.settingLabel} />
        <Card padding="sm">
          <SwitchRow
            icon="trophy"
            label={`${profile.name} joins the family cup`}
            description={leagueCopy.kids.settingDesc(profile.name)}
            value={league.takingPart}
            onValueChange={league.setTakingPart}
            testID="parent-family-cup"
          />
        </Card>
      </View>

      <View style={{ gap: theme.spacing.sm }}>
        <SectionHeader title={testerCopy.section} />
        <Card padding="none">
          <TesterSwitch />
          {testerMode ? <ListItem title={testerCopy.openPanel} subtitle={testerCopy.openPanelDesc} leadingIcon="list" chevron onPress={() => router.push('/tester')} testID="parent-open-tester-panel" /> : null}
        </Card>
      </View>

      <View style={{ gap: theme.spacing.sm }}>
        <SectionHeader title="Start again" />
        <Text variant="bodySm" color="textMuted">
          Clears lessons, stars, stickers and review cards for {profile.name}. The profile and the settings stay.
        </Text>
        <Button label="Reset progress" variant="danger" icon="trash" fullWidth onPress={() => setConfirm(true)} testID="parent-reset" />
      </View>

      <Dialog
        visible={confirm}
        title="Reset progress?"
        message={t('settings.resetProgress.confirm', { name: profile.name })}
        onClose={() => setConfirm(false)}
        actions={[
          { label: 'Keep progress', variant: 'ghost', onPress: () => setConfirm(false) },
          {
            label: 'Reset progress',
            variant: 'danger',
            onPress: () => {
              resetProgress();
              setConfirm(false);
            },
          },
        ]}
      />
    </Screen>
  );
}
