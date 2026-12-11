import { useMemo } from 'react';
import * as Haptics from 'expo-haptics';
import { usePrefs } from '@/state/hooks';

const quiet = () => undefined;

export interface HapticsApi {
  /** Light tick for selections. */
  tap: () => void;
  success: () => void;
  warning: () => void;
}

/** Haptic helpers that respect `prefs.haptics`. Safe to call on devices without a vibration motor. */
export function useHaptics(): HapticsApi {
  const { prefs } = usePrefs();
  const on = prefs.haptics;
  return useMemo<HapticsApi>(
    () => ({
      tap: () => {
        if (on) Haptics.selectionAsync().catch(quiet);
      },
      success: () => {
        if (on) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(quiet);
      },
      warning: () => {
        if (on) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(quiet);
      },
    }),
    [on],
  );
}
