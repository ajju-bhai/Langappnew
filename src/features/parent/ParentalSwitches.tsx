import React from 'react';
import { View } from 'react-native';
import { SwitchRow } from '@/components';
import { useTheme } from '@/design/theme';
import type { Parental } from '@/core';

/** The three on/off parental controls. Used by onboarding (draft values) and the controls screen (live values). */
export function ParentalSwitches({ value, onChange }: { value: Parental; onChange: (patch: Partial<Parental>) => void }) {
  const theme = useTheme();
  return (
    <View style={{ gap: theme.spacing.xs }}>
      <SwitchRow
        icon="skip"
        label="Let my child skip ahead"
        description="Allows level tests that unlock later lessons."
        value={value.allowSkip}
        onValueChange={(v) => onChange({ allowSkip: v })}
        testID="switch-skip"
      />
      <SwitchRow
        icon="unlock"
        label="Let my child open any lesson"
        description="Off means lessons open in order."
        value={value.allowFreeBrowse}
        onValueChange={(v) => onChange({ allowFreeBrowse: v })}
        testID="switch-browse"
      />
      <SwitchRow
        icon="mic"
        label="Speaking exercises"
        description="Your child says words aloud. Audio stays on the phone."
        value={value.speakingEnabled}
        onValueChange={(v) => onChange({ speakingEnabled: v })}
        testID="switch-speaking"
      />
    </View>
  );
}
