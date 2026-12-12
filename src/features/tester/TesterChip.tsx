import React from 'react';
import { View } from 'react-native';
import { Chip } from '@/components';
import { useTesterMode } from '@/state/hooks';
import { testerCopy } from './copy';

/** Small read-only status chip shown on Learn Home and the Kids map while tester mode is on. Renders nothing otherwise. */
export function TesterChip({ onPress }: { onPress?: () => void }) {
  const { testerMode } = useTesterMode();
  if (!testerMode) return null;
  return (
    <View style={{ flexDirection: 'row', alignSelf: 'flex-start' }} accessibilityLiveRegion="polite">
      {onPress ? (
        <Chip variant="assist" tone="warning" icon="flag" label={testerCopy.chip} onPress={onPress} testID="tester-chip" />
      ) : (
        <Chip variant="status" tone="warning" icon="flag" label={testerCopy.chip} testID="tester-chip" />
      )}
    </View>
  );
}
