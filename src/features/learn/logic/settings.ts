/** Option lists and helpers for the settings screen. Pure TS. */
import type { Prefs } from '../../../core/engine';

export const THEME_OPTIONS: Array<{ value: Prefs['theme']; label: string }> = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

export const TEXT_SCALE_OPTIONS: Array<{ value: Prefs['textScale']; label: string }> = [
  { value: 1, label: 'Normal' },
  { value: 1.15, label: 'Large' },
  { value: 1.3, label: 'Largest' },
];

export const SPEED_OPTIONS: Array<{ value: number; label: string }> = [
  { value: 0.75, label: 'Slow' },
  { value: 1, label: 'Normal' },
  { value: 1.25, label: 'Fast' },
];

export const SPEAKING_MODE_OPTIONS: Array<{ value: Prefs['speakingMode']; label: string; description: string }> = [
  { value: 'auto', label: 'Auto', description: 'Use the microphone when it is available.' },
  { value: 'self', label: 'Self-check', description: 'Listen, say it out loud, then rate yourself.' },
  { value: 'off', label: 'Off', description: 'Skip speaking exercises.' },
];

/** Closest preset speed (stored values from older versions may be 0.85 etc.). */
export function nearestSpeed(rate: number): number {
  return SPEED_OPTIONS.reduce((best, o) => (Math.abs(o.value - rate) < Math.abs(best.value - rate) ? o : best), SPEED_OPTIONS[1]!).value;
}

export const ON_DEVICE_NOTE =
  'When this is on, speech is recognised on your phone only, which needs the offline voice model for the language you are learning. When it is off, Android may send what you say to Google speech recognition, which is free and needs no account. WordTrail keeps your scores, never your recordings.';
