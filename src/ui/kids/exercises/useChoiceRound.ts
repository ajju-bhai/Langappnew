import { useCallback, useRef, useState } from 'react';
import * as Haptics from 'expo-haptics';
import { answer, type Answer } from '@/core';
import type { PictureCardState } from '../PictureCard';
import { useKidsSpeech } from '../useKidsSpeech';
import type { SubmitMeta } from './types';

interface Options {
  answerIndex: number;
  count: number;
  onSubmit: (a: Answer, meta?: SubmitMeta) => void;
}

/** After this many wrong taps the correct option starts pulsing so the child is never stuck. */
const HINT_AFTER = 2;

/**
 * Retry-friendly choice logic. A wrong tap shakes + says "Try again" and the child can keep trying.
 * Only the final (correct) tap submits; if there was an earlier wrong tap, the FIRST wrong index is submitted
 * so the engine records the mistake, and `meta.retried` is set so the UI can still celebrate.
 */
export function useChoiceRound({ answerIndex, count, onSubmit }: Options) {
  const { say } = useKidsSpeech();
  const [wrong, setWrong] = useState<number[]>([]);
  const [shakes, setShakes] = useState<number[]>(() => Array.from({ length: count }, () => 0));
  const [solved, setSolved] = useState(false);
  const firstWrong = useRef<number | null>(null);

  const press = useCallback(
    (i: number) => {
      if (solved) return;
      if (i === answerIndex) {
        setSolved(true);
        const fw = firstWrong.current;
        onSubmit(answer.index(fw ?? i), { retried: fw !== null });
        return;
      }
      if (firstWrong.current === null) firstWrong.current = i;
      setWrong((w) => (w.includes(i) ? w : [...w, i]));
      setShakes((s) => s.map((n, k) => (k === i ? n + 1 : n)));
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => undefined);
      say('Try again!');
    },
    [solved, answerIndex, onSubmit, say],
  );

  const stateFor = (i: number): PictureCardState => {
    if (solved) return i === answerIndex ? 'correct' : 'dim';
    if (i === answerIndex && wrong.length >= HINT_AFTER) return 'hint';
    if (wrong.includes(i)) return 'wrong';
    return 'idle';
  };

  return { press, stateFor, shakes, solved };
}
