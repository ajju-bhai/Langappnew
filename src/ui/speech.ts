import * as Speech from 'expo-speech';

export interface SpeakOptions {
  /** BCP-47 locale, e.g. 'en-US', 'es-ES'. */
  language: string;
  /** 1 = normal. Kids use 0.85. */
  rate?: number;
  pitch?: number;
  onDone?: () => void;
}

export const KIDS_SPEECH_RATE = 0.85;

export function speak(text: string, { language, rate = 1, pitch = 1, onDone }: SpeakOptions): void {
  Speech.stop();
  Speech.speak(text, { language, rate, pitch, onDone, onStopped: onDone, onError: onDone });
}

export function stopSpeaking(): void {
  Speech.stop();
}
