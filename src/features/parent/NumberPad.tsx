import React from 'react';
import { View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { PressableScale, Text } from '@/components';
import { Icon } from '@/icons/Icon';
import { useTheme } from '@/design/theme';

interface Props {
  onDigit: (d: string) => void;
  onBackspace: () => void;
  onSubmit: () => void;
  submitDisabled?: boolean;
  haptics?: boolean;
}

const ROWS: ReadonlyArray<ReadonlyArray<string>> = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
];

/** On-screen number pad so the system keyboard never opens. Keys are 60dp tall. */
export function NumberPad({ onDigit, onBackspace, onSubmit, submitDisabled, haptics = true }: Props) {
  const theme = useTheme();
  const tick = () => {
    if (haptics) Haptics.selectionAsync().catch(() => undefined);
  };
  const keyStyle = (kind: 'digit' | 'action' | 'primary', disabled?: boolean) => ({
    flex: 1,
    height: 60,
    borderRadius: theme.radius.md,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    borderWidth: kind === 'primary' ? 0 : 1,
    borderColor: theme.colors.borderStrong,
    backgroundColor: kind === 'primary' ? (disabled ? theme.colors.disabledBg : theme.colors.primary) : kind === 'action' ? theme.colors.surfaceAlt : theme.colors.surface,
  });
  const digit = (d: string) => (
    <PressableScale
      key={d}
      accessibilityRole="button"
      accessibilityLabel={d}
      testID={`pad-${d}`}
      onPress={() => {
        tick();
        onDigit(d);
      }}
      style={keyStyle('digit')}
    >
      <Text variant="h2">{d}</Text>
    </PressableScale>
  );
  return (
    <View style={{ gap: theme.spacing.sm }}>
      {ROWS.map((row, i) => (
        <View key={i} style={{ flexDirection: 'row', gap: theme.spacing.sm }}>
          {row.map(digit)}
        </View>
      ))}
      <View style={{ flexDirection: 'row', gap: theme.spacing.sm }}>
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel="Delete last digit"
          testID="pad-back"
          onPress={() => {
            tick();
            onBackspace();
          }}
          style={keyStyle('action')}
        >
          <Icon name="back" size={24} color="text" />
        </PressableScale>
        {digit('0')}
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel="Check answer"
          accessibilityState={{ disabled: !!submitDisabled }}
          disabled={submitDisabled}
          testID="pad-submit"
          onPress={() => {
            tick();
            onSubmit();
          }}
          style={keyStyle('primary', submitDisabled)}
        >
          <Icon name="check" size={28} color={submitDisabled ? 'disabledText' : 'onPrimary'} />
        </PressableScale>
      </View>
    </View>
  );
}
