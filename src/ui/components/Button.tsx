import React from 'react';
import { ActivityIndicator, Pressable, Text, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../theme';

type Variant = 'primary' | 'secondary' | 'ghost';

interface Props {
  label: string;
  onPress: () => void;
  variant?: Variant;
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** Adult flat button. */
export function Button({ label, onPress, variant = 'primary', disabled, loading, style }: Props) {
  const t = useTheme();
  const bg = variant === 'primary' ? t.colors.primary : variant === 'secondary' ? t.colors.bgAlt : 'transparent';
  const fg = variant === 'primary' ? t.colors.onPrimary : t.colors.deep;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled || !!loading }}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        {
          minHeight: t.minTouch,
          paddingHorizontal: 20,
          borderRadius: t.radius.md,
          backgroundColor: bg,
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'row',
          gap: 8,
          opacity: disabled ? 0.45 : pressed ? 0.85 : 1,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
        style,
      ]}
    >
      {loading ? <ActivityIndicator color={fg} /> : null}
      <Text style={{ color: fg, fontFamily: t.fonts.bodyBold, fontSize: t.text.body }}>{label}</Text>
    </Pressable>
  );
}
