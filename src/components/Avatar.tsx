import React from 'react';
import { Image, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../design/theme';
import { pictureTints, type PictureTint } from '../design/tokens';
import { Text } from './Text';

export interface AvatarProps {
  /** Used for initials and the accessibility label. */
  name?: string;
  /** Emoji glyph avatar (kids). */
  emoji?: string;
  /** Remote or local image. */
  imageUri?: string;
  size?: number;
  tint?: PictureTint;
  style?: StyleProp<ViewStyle>;
}

function initials(name?: string): string {
  const parts = (name ?? '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  const first = parts[0]!.charAt(0);
  const last = parts.length > 1 ? parts[parts.length - 1]!.charAt(0) : '';
  return (first + last).toUpperCase();
}

export function Avatar({ name, emoji, imageUri, size = 40, tint = 'violet', style }: AvatarProps) {
  const theme = useTheme();
  const bg = pictureTints[tint][theme.scheme];
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={name ? `${name} avatar` : 'Avatar'}
      style={[{ width: size, height: size, borderRadius: size / 2, backgroundColor: bg, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }, style]}
    >
      {imageUri ? (
        <Image source={{ uri: imageUri }} style={{ width: size, height: size }} accessibilityIgnoresInvertColors />
      ) : emoji ? (
        <Text allowFontScaling={false} style={{ fontSize: size * 0.52, lineHeight: size * 0.66 }}>
          {emoji}
        </Text>
      ) : (
        <Text allowFontScaling={false} variant="title" color="text" style={{ fontSize: size * 0.4, lineHeight: size * 0.52 }}>
          {initials(name)}
        </Text>
      )}
    </View>
  );
}
