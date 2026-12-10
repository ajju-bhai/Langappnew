import React from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../theme';

export type ChunkyTone = 'primary' | 'secondary' | 'success';

interface Props {
  label: string;
  onPress: () => void;
  tone?: ChunkyTone;
  disabled?: boolean;
  /** Optional leading glyph / emoji / element. */
  icon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

const DEPTH = 6;

/** Kids 3D button: coloured face over a darker "lip". Min height 64dp. */
export function ChunkyButton({ label, onPress, tone = 'primary', disabled, icon, style, accessibilityLabel }: Props) {
  const t = useTheme();
  const face = tone === 'primary' ? t.colors.primary : tone === 'secondary' ? t.colors.secondary : t.colors.success;
  const lip = tone === 'primary' ? t.colors.primaryShadow : tone === 'secondary' ? t.colors.secondaryShadow : t.colors.successShadow;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
        onPress();
      }}
      style={style}
    >
      {({ pressed }) => (
        <View
          style={{
            backgroundColor: disabled ? '#d6d3d1' : lip,
            borderRadius: t.radius.lg,
            paddingBottom: pressed ? 2 : DEPTH,
            marginTop: pressed ? DEPTH - 2 : 0,
            minHeight: Math.max(t.minTouch, 64),
          }}
        >
          <View
            style={[
              styles.face,
              { backgroundColor: disabled ? '#e7e5e4' : face, borderRadius: t.radius.lg, minHeight: Math.max(t.minTouch, 64) - DEPTH },
            ]}
          >
            {icon}
            <Text style={{ color: t.colors.onPrimary, fontFamily: t.fonts.headingBold, fontSize: t.text.title - 4 }}>{label}</Text>
          </View>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  face: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: 24 },
});
