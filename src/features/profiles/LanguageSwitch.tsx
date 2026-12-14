import React from 'react';
import { View } from 'react-native';
import { Chip, Text } from '@/components';
import { courseFor, getCourse, type UserProfile } from '@/core';
import { useTheme } from '@/design/theme';
import { useProfiles } from '@/state/hooks';
import { LANGUAGE_OPTIONS } from '@/features/onboarding/logic/options';

/**
 * Switch the language a learner is learning. Each language is its own course, so progress in one is kept when
 * switching to the other and back.
 */
export function LanguageSwitch({ profile, hint }: { profile: UserProfile; hint?: string }) {
  const theme = useTheme();
  const { updateProfile } = useProfiles();
  const current = getCourse(profile.courseId)?.targetLang ?? 'en';
  return (
    <View style={{ gap: theme.spacing.sm }}>
      <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm }}>
        {LANGUAGE_OPTIONS.map((o) => (
          <Chip
            key={o.lang}
            label={`${o.glyph}  ${o.title}`}
            selected={current === o.lang}
            testID={`switch-lang-${o.lang}`}
            onPress={() => {
              const next = courseFor(profile.track, o.lang);
              if (next && next.id !== profile.courseId) updateProfile(profile.id, { courseId: next.id });
            }}
          />
        ))}
      </View>
      {hint ? (
        <Text variant="caption" color="textMuted">
          {hint}
        </Text>
      ) : null}
    </View>
  );
}
