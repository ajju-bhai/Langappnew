import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as Speech from 'expo-speech';
import { usePrefs } from '@/state/hooks';
import { effectiveRate } from '@/exercises/logic/speak';
import { speakWithVoice } from './voice';

export interface SpeakOptions {
  /** BCP-47 locale, e.g. 'en-US'. */
  lang: string;
  /** Speech rate, 1 = normal. */
  rate?: number;
  pitch?: number;
  onStart?: () => void;
  onDone?: () => void;
}

const quiet = () => undefined;

/** Speak text with the device voice. Stops whatever was playing first. */
export function speakText(text: string, { lang, rate = 1, pitch = 1, onStart, onDone }: SpeakOptions): void {
  const t = text.trim();
  if (t === '') {
    onDone?.();
    return;
  }
  Speech.stop()
    .catch(quiet)
    .then(() => {
      speakWithVoice(t, { language: lang, rate, pitch, onStart, onDone, onStopped: onDone, onError: onDone });
    });
}

export function stopSpeech(): void {
  Speech.stop().catch(quiet);
}

export interface ScriptLine {
  speaker?: string;
  text: string;
}

const SPEAKER_PITCH = [1, 1.25, 0.85, 1.1];

/** Pitch per distinct speaker so a dialogue sounds like more than one person. */
export function pitchesFor(lines: readonly ScriptLine[]): number[] {
  const order: string[] = [];
  return lines.map((l) => {
    const key = l.speaker ?? '';
    let i = order.indexOf(key);
    if (i < 0) {
      order.push(key);
      i = order.length - 1;
    }
    return SPEAKER_PITCH[i % SPEAKER_PITCH.length]!;
  });
}

/** Play dialogue lines one after another. Returns a cancel function. */
export function playScript(lines: readonly ScriptLine[], opts: { lang: string; rate?: number; onLine?: (index: number) => void; onDone?: () => void }): () => void {
  let cancelled = false;
  const pitches = pitchesFor(lines);
  const finish = () => {
    if (cancelled) return;
    cancelled = true;
    opts.onDone?.();
  };
  const run = (i: number) => {
    if (cancelled) return;
    if (i >= lines.length) {
      finish();
      return;
    }
    opts.onLine?.(i);
    speakWithVoice(lines[i]!.text, {
      language: opts.lang,
      rate: opts.rate ?? 1,
      pitch: pitches[i],
      onDone: () => run(i + 1),
      onStopped: finish,
      onError: () => run(i + 1),
    });
  };
  Speech.stop()
    .catch(quiet)
    .then(() => run(0));
  return () => {
    if (cancelled) return;
    cancelled = true;
    Speech.stop().catch(quiet);
  };
}

export interface TtsApi {
  speak: (text: string, onDone?: () => void) => void;
  speakSlow: (text: string, onDone?: () => void) => void;
  stop: () => void;
  speaking: boolean;
  /** Rate from the learner's preferences. */
  rate: number;
}

/** Text-to-speech bound to a locale and the learner's speech-rate preference. Stops on unmount. */
export function useTts(locale: string): TtsApi {
  const { prefs } = usePrefs();
  const [speaking, setSpeaking] = useState(false);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      stopSpeech();
    };
  }, []);
  const rate = effectiveRate(prefs.speechRate);
  const play = useCallback(
    (text: string, r: number, onDone?: () => void) => {
      speakText(text, {
        lang: locale,
        rate: r,
        onStart: () => mounted.current && setSpeaking(true),
        onDone: () => {
          if (mounted.current) setSpeaking(false);
          onDone?.();
        },
      });
    },
    [locale],
  );
  const speak = useCallback((text: string, onDone?: () => void) => play(text, rate, onDone), [play, rate]);
  const speakSlow = useCallback((text: string, onDone?: () => void) => play(text, effectiveRate(rate, true), onDone), [play, rate]);
  return useMemo(() => ({ speak, speakSlow, stop: stopSpeech, speaking, rate }), [speak, speakSlow, speaking, rate]);
}
