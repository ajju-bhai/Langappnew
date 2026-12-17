import React, { useState } from 'react';
import { View } from 'react-native';
import Constants from 'expo-constants';
import { AppBar, Banner, Button, Card, Chip, Dialog, ListItem, Screen, SectionHeader, SegmentedControl, SwitchRow, Text, useTheme, useToast, type IconBadgeTone } from '../components/ui';
import { useCourse, useFamilyLeague, usePrefs, useProfiles, useProgress, useTesterMode } from '@/state/hooks';
import { leagueCopy } from '@/features/play/copy';
import { LanguageSwitch } from '@/features/profiles/LanguageSwitch';
import { TrackSwitch } from '@/features/profiles/TrackSwitch';
import { homeFor } from '@/features/profiles/logic/learners';
import { languageName } from '@/features/onboarding/logic/options';
import { TesterSwitch } from '@/features/tester/TesterSwitch';
import { testerCopy } from '@/features/tester/copy';
import { useRouter } from 'expo-router';
import { t } from '@/i18n/ui.en';
import { ListSkeleton } from '../components/Skeletons';
import { copy } from '../copy';
import { ON_DEVICE_NOTE, SPEAKING_MODE_OPTIONS, SPEED_OPTIONS, TEXT_SCALE_OPTIONS, THEME_OPTIONS, nearestSpeed } from '../logic/settings';
import { useLearn, useLearnNav } from '../useLearn';
import { triggerOfflineModelDownload } from '@/speech/recognizer';

const GOAL_MINUTES = [5, 10, 15, 20, 30];

export function SettingsScreen() {
  const theme = useTheme();
  const { loading, profile } = useLearn();
  const nav = useLearnNav();
  const router = useRouter();
  const { testerMode } = useTesterMode();
  const toast = useToast();
  const { prefs, updatePrefs } = usePrefs();
  const { updateProfile } = useProfiles();
  const { resetProgress } = useProgress();
  const league = useFamilyLeague();
  const [confirmReset, setConfirmReset] = useState(false);
  const info = useCourse();
  const langName = languageName(info?.course.targetLang);
  const ttsLocale = info?.ttsLocale ?? 'en-US';
  const version = Constants.expoConfig?.version ?? '1.0.0';

  const bar = <AppBar title={copy.settings.title} onBack={nav.back} />;
  if (loading || !profile) {
    return (
      <Screen appBar={bar}>
        <ListSkeleton rows={4} height={96} />
      </Screen>
    );
  }
  const goal = profile.dailyMinutes ?? 10;
  // Each section card wears its own colour family (teen and adult), so the page reads in colour rather than white.
  const section = (children: React.ReactNode, tint?: IconBadgeTone) => (
    <Card padding="none" tint={theme.isKids ? undefined : tint} style={{ overflow: 'hidden' }}>
      {children}
    </Card>
  );

  return (
    <Screen appBar={bar} gap={theme.layout.cardGap}>
      <View>
        <SectionHeader title={copy.settings.learner} />
        {section(
          <View style={{ padding: theme.spacing.base, gap: theme.spacing.md }}>
            <Text variant="title">{profile.name}</Text>
            <Text variant="label" color="textMuted">
              {copy.settings.learning}
            </Text>
            <LanguageSwitch profile={profile} />
            <Text variant="label" color="textMuted">
              {copy.settings.track}
            </Text>
            <TrackSwitch profile={profile} hint={copy.settings.trackHint} onSwitched={(_p, t) => router.replace(homeFor(t))} />
            <Text variant="label" color="textMuted">
              {copy.settings.dailyGoal}
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm }}>
              {GOAL_MINUTES.map((m) => (
                <Chip
                  key={m}
                  label={`${m} min`}
                  selected={goal === m}
                  onPress={() => {
                    updateProfile(profile.id, { dailyMinutes: m });
                  }}
                />
              ))}
            </View>
          </View>, 'primary'
        )}
      </View>

      <View>
        <SectionHeader title={copy.settings.appearance} />
        {section(
          <View style={{ padding: theme.spacing.base, gap: theme.spacing.base }}>
            <View style={{ gap: theme.spacing.sm }}>
              <Text variant="label">{copy.settings.theme}</Text>
              <SegmentedControl label={copy.settings.theme} options={THEME_OPTIONS} value={prefs.theme} onChange={(v) => updatePrefs({ theme: v })} />
            </View>
            <View style={{ gap: theme.spacing.sm }}>
              <Text variant="label">{copy.settings.textSize}</Text>
              <SegmentedControl
                label={copy.settings.textSize}
                options={TEXT_SCALE_OPTIONS.map((o) => ({ value: String(o.value), label: o.label }))}
                value={String(prefs.textScale)}
                onChange={(v) => updatePrefs({ textScale: Number(v) as 1 | 1.15 | 1.3 })}
              />
              <Text variant="body" color="textMuted">
                {copy.settings.textPreview}
              </Text>
            </View>
          </View>, 'vocabulary'
        )}
      </View>

      <View>
        <SectionHeader title={copy.settings.audio} />
        {section(
          <>
            <View style={{ padding: theme.spacing.base, gap: theme.spacing.sm }}>
              <Text variant="label">{copy.settings.audioSpeed}</Text>
              <SegmentedControl
                label={copy.settings.audioSpeed}
                options={SPEED_OPTIONS.map((o) => ({ value: String(o.value), label: o.label }))}
                value={String(nearestSpeed(prefs.speechRate))}
                onChange={(v) => updatePrefs({ speechRate: Number(v) })}
              />
            </View>
            <SwitchRow icon="volume" label={copy.settings.autoplay} description={copy.settings.autoplayDesc} value={prefs.autoplay} onValueChange={(v) => updatePrefs({ autoplay: v })} />
            <SwitchRow icon="bell" label={copy.settings.sounds} value={prefs.sounds} onValueChange={(v) => updatePrefs({ sounds: v })} />
            <SwitchRow icon="more" label={copy.settings.haptics} value={prefs.haptics} onValueChange={(v) => updatePrefs({ haptics: v })} />
          </>, 'listening'
        )}
      </View>

      <View>
        <SectionHeader title={copy.settings.speaking} />
        {section(
          <>
            <View style={{ padding: theme.spacing.base, gap: theme.spacing.sm }}>
              <Text variant="label">{copy.settings.speakingMode}</Text>
              <SegmentedControl
                label={copy.settings.speakingMode}
                options={SPEAKING_MODE_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
                value={prefs.speakingMode}
                onChange={(v) => updatePrefs({ speakingMode: v })}
              />
              <Text variant="bodySm" color="textMuted">
                {SPEAKING_MODE_OPTIONS.find((o) => o.value === prefs.speakingMode)?.description}
              </Text>
            </View>
            <SwitchRow
              icon="shield"
              label={copy.settings.onDevice}
              description={copy.settings.onDeviceDesc.replace('{lang}', langName)}
              value={prefs.onDeviceOnly}
              disabled={prefs.speakingMode !== 'auto'}
              onValueChange={(v) => updatePrefs({ onDeviceOnly: v })}
            />
            <ListItem
              leadingIcon="download"
              title={copy.settings.downloadModel}
              subtitle={copy.settings.downloadModelDesc.replace('{lang}', langName)}
              onPress={async () => {
                const r = await triggerOfflineModelDownload(ttsLocale);
                toast.show(
                  r === 'ok'
                    ? { message: copy.settings.downloadModelOk.replace('{lang}', langName), tone: 'success' }
                    : { message: r === 'no-native' ? copy.settings.downloadModelNone : copy.settings.downloadModelFailed, tone: 'warning' },
                );
              }}
              divider
            />
            <View style={{ padding: theme.spacing.base, paddingTop: 0 }}>
              <Banner tone="info" title={copy.settings.onDeviceNote} message={ON_DEVICE_NOTE} />
            </View>
          </>, 'speaking'
        )}
      </View>

      <View>
        <SectionHeader title={leagueCopy.pro.settingLabel} />
        {section(
          <SwitchRow
            icon="trophy"
            label={leagueCopy.pro.settingLabel}
            description={leagueCopy.pro.settingDesc(profile.name)}
            value={league.takingPart}
            onValueChange={league.setTakingPart}
            testID="settings-family-league"
          />, 'phonics'
        )}
      </View>

      <View>
        <SectionHeader title={copy.settings.data} />
        {section(
          <>
            <ListItem leadingIcon="users" title={copy.settings.switchLearner} subtitle={copy.settings.switchLearnerDesc} onPress={nav.switchLearner} divider />
            <View style={{ padding: theme.spacing.base, gap: theme.spacing.sm }}>
              <Text variant="bodySm" color="textMuted">
                {copy.settings.resetDesc}
              </Text>
              <Button label={copy.settings.reset} variant="danger" icon="trash" onPress={() => setConfirmReset(true)} />
            </View>
          </>, 'secondary'
        )}
      </View>

      <View>
        <SectionHeader title={testerCopy.section} />
        {section(
          <>
            <TesterSwitch />
            {testerMode ? <ListItem leadingIcon="list" title={testerCopy.openPanel} subtitle={testerCopy.openPanelDesc} onPress={() => router.push('/tester')} testID="settings-open-tester-panel" /> : null}
          </>, 'info'
        )}
      </View>

      <View>
        <SectionHeader title={copy.settings.about} />
        {section(
          <View style={{ padding: theme.spacing.base, gap: theme.spacing.xs }}>
            <Text variant="title">WordTrail</Text>
            <Text variant="bodySm" color="textMuted">
              {copy.settings.version.replace('{v}', version)}
            </Text>
            <Text variant="bodySm" color="textMuted">
              {copy.settings.aboutBody}
            </Text>
          </View>, 'reading'
        )}
      </View>

      <Dialog
        visible={confirmReset}
        title={copy.settings.resetTitle}
        message={t('settings.resetProgress.confirm', { name: profile.name })}
        onClose={() => setConfirmReset(false)}
        actions={[
          { label: t('common.cancel'), onPress: () => setConfirmReset(false) },
          {
            label: copy.settings.resetAction,
            variant: 'danger',
            onPress: () => {
              setConfirmReset(false);
              resetProgress();
              toast.show({ message: copy.settings.resetDone, tone: 'success' });
            },
          },
        ]}
      />
    </Screen>
  );
}
