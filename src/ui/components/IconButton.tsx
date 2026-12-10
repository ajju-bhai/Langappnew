import React from 'react';
import { Pressable, Text, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../theme';

interface Props {
  /** A glyph/emoji string or any element. */
  icon: React.ReactNode;
  onPress: () => void;
  accessibilityLabel: string;
  size?: number;
  tone?: 'primary' | 'secondary' | 'plain';
  style?: StyleProp<ViewStyle>;
}

export function IconButton({ icon, onPress, accessibilityLabel, size, tone = 'plain', style }: Props) {
  const t = useTheme();
  const dim = Math.max(size ?? t.minTouch, t.minTouch);
  const bg = tone === 'primary' ? t.colors.primary : tone === 'secondary' ? t.colors.bgAlt : 'transparent';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      hitSlop={8}
      style={({ pressed }) => [
        { width: dim, height: dim, borderRadius: dim / 2, backgroundColor: bg, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.7 : 1 },
        style,
      ]}
    >
      {typeof icon === 'string' ? <Text style={{ fontSize: dim * 0.45, color: tone === 'primary' ? t.colors.onPrimary : t.colors.ink }}>{icon}</Text> : icon}
    </Pressable>
  );
}
