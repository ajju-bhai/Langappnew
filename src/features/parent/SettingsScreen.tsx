import React, { useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { AppBar, Avatar, Button, Card, Dialog, ListItem, Screen, SectionHeader, SegmentedControl, SwitchRow, Text } from '@/components';
import { useTheme } from '@/design/theme';
import { t } from '@/i18n/ui.en';
import { useActiveProfile, usePrefs, useProfiles, useProgress } from '@/state/hooks';
import { revokeParentAccess } from './parentSession';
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
  const { profiles, setActiveProfile } = useProfiles();
  const [confirm, setConfirm] = useState(false);
  if (!allowed || !profile) return null;
  const others = profiles.filter((p) => p.id !== profile.id);

  const switchTo = (id: string) => {
    revokeParentAccess();
    setActiveProfile(id);
    router.replace('/');
  };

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
          {others.map((p) => (
            <ListItem
              key={p.id}
              title={`Switch to ${p.name}`}
              leading={<Avatar name={p.name} emoji={/\p{Extended_Pictographic}/u.test(p.avatar) ? p.avatar : undefined} size={40} />}
              chevron
              onPress={() => switchTo(p.id)}
              divider
            />
          ))}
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
