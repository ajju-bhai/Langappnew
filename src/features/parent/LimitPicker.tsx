import React from 'react';
import { View } from 'react-native';
import { PressableScale, Text } from '@/components';
import { Icon } from '@/icons/Icon';
import { useTheme } from '@/design/theme';
import { LIMIT_PRESETS, limitLabel } from './logic/limit';

/** Daily time limit presets. 48dp targets, wraps on narrow screens. `null` means no limit. */
export function LimitPicker({ value, onChange }: { value: number | null; onChange: (minutes: number | null) => void }) {
  const theme = useTheme();
  const options = LIMIT_PRESETS.includes(value) ? LIMIT_PRESETS : [...LIMIT_PRESETS, value].sort((a, b) => (a ?? 0) - (b ?? 0));
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel="Daily time limit" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm }}>
      {options.map((m) => {
        const selected = m === value;
        return (
          <PressableScale
            key={String(m)}
            onPress={() => onChange(m)}
            accessibilityRole="radio"
            accessibilityLabel={m === null ? 'No limit' : `${m} minutes`}
            accessibilityState={{ selected, checked: selected }}
            testID={`limit-${m === null ? 'none' : m}`}
            style={{
              minHeight: 48,
              minWidth: 76,
              paddingHorizontal: theme.spacing.base,
              flexDirection: 'row',
              gap: theme.spacing.xs,
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: theme.radius.pill,
              borderWidth: 2,
              borderColor: selected ? theme.colors.primary : theme.colors.borderStrong,
              backgroundColor: selected ? theme.colors.primaryContainer : theme.colors.surface,
            }}
          >
            {selected ? <Icon name="check" size={16} color="onPrimaryContainer" /> : null}
            <Text variant="label" color={selected ? 'onPrimaryContainer' : 'text'}>
              {limitLabel(m)}
            </Text>
          </PressableScale>
        );
      })}
    </View>
  );
}
