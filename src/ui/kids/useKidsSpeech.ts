import { useCallback } from 'react';
import { useCourse } from '@/state/hooks';
import { KIDS_SPEECH_RATE, speak } from '@/ui/speech';

/** Locale used for spoken instructions ("Great job!", "Try again!"). App chrome is English. */
export const UI_LOCALE = 'en-US';

/** Speak helpers bound to the active course: `say` = interface voice, `sayWord` = target-language word. */
export function useKidsSpeech() {
  const course = useCourse();
  const target = course?.ttsLocale ?? UI_LOCALE;
  const say = useCallback(
    (text: string, onDone?: () => void) => speak(text, { language: UI_LOCALE, rate: KIDS_SPEECH_RATE, pitch: 1.1, onDone }),
    [],
  );
  const sayWord = useCallback(
    (text: string, onDone?: () => void) => speak(text, { language: target, rate: KIDS_SPEECH_RATE, onDone }),
    [target],
  );
  return { say, sayWord, targetLocale: target };
}
