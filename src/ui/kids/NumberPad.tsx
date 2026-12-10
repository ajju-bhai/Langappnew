import React from 'react';
import { Pressable, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/ui/theme';
import { BackspaceIcon } from './icons';

interface Props {
  onDigit: (d: string) => void;
  onBackspace: () => void;
  onSubmit: () => void;
  submitDisabled?: boolean;
}

/** On-screen number pad (no system keyboard). 1-9, backspace, 0, OK. */
export function NumberPad({ onDigit, onBackspace, onSubmit, submitDisabled }: Props) {
  const t = useTheme();
  const key = (label: string, onPress: () => void, content: React.ReactNode, opts?: { primary?: boolean; disabled?: boolean }) => (
    <Pressable
      key={label}
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={opts?.disabled}
      onPress={() => {
        Haptics.selectionAsync().catch(() => undefined);
        onPress();
      }}
      style={({ pressed }) => ({
        flex: 1,
        minHeight: t.minTouch,
        height: 68,
        borderRadius: t.radius.md,
        backgroundColor: opts?.disabled ? '#e7e5e4' : opts?.primary ? t.colors.success : t.colors.surface,
        borderWidth: 2,
        borderColor: opts?.primary ? t.colors.successShadow : t.colors.border,
        borderBottomWidth: pressed ? 2 : 6,
        alignItems: 'center',
        justifyContent: 'center',
      })}
    >
      {content}
    </Pressable>
  );
  const digit = (d: string) =>
    key(d, () => onDigit(d), <Text style={{ fontFamily: t.fonts.headingBold, fontSize: 30, color: t.colors.ink }}>{d}</Text>);
  const rows = [['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9']];
  return (
    <View style={{ gap: 10 }}>
      {rows.map((r, i) => (
        <View key={i} style={{ flexDirection: 'row', gap: 10 }}>
          {r.map(digit)}
        </View>
      ))}
      <View style={{ flexDirection: 'row', gap: 10 }}>
        {key('Delete', onBackspace, <BackspaceIcon size={32} />)}
        {digit('0')}
        {key('Check answer', onSubmit, <Text style={{ fontFamily: t.fonts.headingBold, fontSize: 24, color: '#fff' }}>OK</Text>, { primary: true, disabled: submitDisabled })}
      </View>
    </View>
  );
}
