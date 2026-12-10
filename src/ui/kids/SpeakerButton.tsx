import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { useTheme } from '@/ui/theme';
import { SpeakerIcon } from './icons';

interface Props {
  onPress: () => void;
  size?: number;
  accessibilityLabel: string;
  tone?: 'primary' | 'secondary';
}

/** Round 3D speaker button (SVG icon, no emoji). `onPress` should trigger speech. */
export function SpeakerButton({ onPress, size = 96, accessibilityLabel, tone = 'primary' }: Props) {
  const t = useTheme();
  const [on, setOn] = useState(false);
  const face = tone === 'primary' ? t.colors.primary : t.colors.secondary;
  const lip = tone === 'primary' ? t.colors.primaryShadow : t.colors.secondaryShadow;
  const dim = Math.max(size, t.minTouch);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={() => {
        setOn(true);
        setTimeout(() => setOn(false), 900);
        onPress();
      }}
    >
      {({ pressed }) => (
        <View style={{ width: dim, height: dim + 6, borderRadius: dim / 2 + 3, backgroundColor: lip, paddingBottom: pressed ? 2 : 6, marginTop: pressed ? 4 : 0 }}>
          <View style={{ flex: 1, borderRadius: dim / 2, backgroundColor: face, alignItems: 'center', justifyContent: 'center' }}>
            <SpeakerIcon size={dim * 0.52} waves={on || pressed} />
          </View>
        </View>
      )}
    </Pressable>
  );
}
