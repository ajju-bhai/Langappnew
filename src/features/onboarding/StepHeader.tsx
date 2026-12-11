import React from 'react';
import { View } from 'react-native';
import { IconButton, ProgressBar } from '@/components';
import { useTheme } from '@/design/theme';

/** Back button and a progress bar for the onboarding steps. */
export function StepHeader({ step, total, onBack }: { step: number; total: number; onBack?: () => void }) {
  const theme = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm, paddingHorizontal: theme.spacing.sm, paddingTop: theme.spacing.sm }}>
      {onBack ? <IconButton icon="back" label="Back" onPress={onBack} /> : <View style={{ width: 48 }} />}
      <View style={{ flex: 1, paddingRight: theme.spacing.base }}>
        <ProgressBar value={step / total} height={8} label={`Step ${step} of ${total}`} />
      </View>
    </View>
  );
}
