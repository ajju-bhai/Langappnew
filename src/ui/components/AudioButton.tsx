import React, { useCallback, useState } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { speak, KIDS_SPEECH_RATE } from '../speech';
import { useTheme } from '../theme';
import { IconButton } from './IconButton';

interface Props {
  text: string;
  /** BCP-47 locale of the text, e.g. 'en-US' (use useCourse().ttsLocale). */
  language: string;
  /** Overrides the default rate (kids theme: 0.85, adult: 1). */
  rate?: number;
  size?: number;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

/** Speaker button that reads `text` aloud with expo-speech. */
export function AudioButton({ text, language, rate, size = 72, style, accessibilityLabel }: Props) {
  const t = useTheme();
  const [playing, setPlaying] = useState(false);
  const onPress = useCallback(() => {
    setPlaying(true);
    speak(text, { language, rate: rate ?? (t.name === 'kids' ? KIDS_SPEECH_RATE : 1), onDone: () => setPlaying(false) });
  }, [text, language, rate, t.name]);
  return (
    <IconButton
      icon={playing ? '\u25A0\uFE0E' : '\u25B6\uFE0E'}
      onPress={onPress}
      size={size}
      tone="primary"
      style={style}
      accessibilityLabel={accessibilityLabel ?? `Play audio: ${text}`}
    />
  );
}
