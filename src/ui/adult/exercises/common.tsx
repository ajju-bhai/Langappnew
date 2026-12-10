import React from 'react';
import { Text, View } from 'react-native';
import { useTheme } from '../../theme';

export function Prompt({ children, caption }: { children: React.ReactNode; caption?: string }) {
  const t = useTheme();
  return (
    <View style={{ marginBottom: t.spacing.lg }}>
      {caption ? <Text style={{ fontFamily: t.fonts.bodyMedium, fontSize: t.text.caption, color: t.colors.primary, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.6 }}>{caption}</Text> : null}
      <Text accessibilityRole="header" style={{ fontFamily: t.fonts.heading, fontSize: t.text.title, color: t.colors.ink, lineHeight: t.text.title * 1.3 }}>
        {children}
      </Text>
    </View>
  );
}
