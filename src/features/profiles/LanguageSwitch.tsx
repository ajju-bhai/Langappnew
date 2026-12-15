import React from 'react';
import { View } from 'react-native';
import { Text } from '@/components';
import type { UserProfile } from '@/core';
import { useTheme } from '@/design/theme';
import { useProfiles } from '@/state/hooks';
import { LanguageOptions } from './LanguagesSheet';
import { languageSwitchPatch } from './logic/languages';

/**
 * The languages a learner is learning, each with its own level and lessons, plus the ones they can add. Every
 * language lives on the same profile, so switching never needs a new learner and progress is kept both ways.
 * Used in Settings (behind the grown-up check for kids).
 */
export function LanguageSwitch({ profile, hint }: { profile: UserProfile; hint?: string }) {
  const theme = useTheme();
  const { updateProfile } = useProfiles();
  return (
    <View style={{ gap: theme.spacing.sm }}>
      <LanguageOptions
        profile={profile}
        onPick={(l) => {
          const patch = languageSwitchPatch(profile, l.lang);
          if (patch.courseId) updateProfile(profile.id, patch);
        }}
      />
      {hint ? (
        <Text variant="caption" color="textMuted">
          {hint}
        </Text>
      ) : null}
    </View>
  );
}
