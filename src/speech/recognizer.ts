import { useCallback, useEffect, useRef, useState } from 'react';
import * as Speech from 'expo-speech';
import { usePrefs } from '@/state/hooks';
import { alternativesFrom, buildStartOptions, type Availability } from '@/exercises/logic/speak';

export type { Availability } from '@/exercises/logic/speak';

export interface RecognizerResult {
  /** Transcripts, best guess first. */
  alternatives: string[];
  isFinal: boolean;
}

export interface SpeechRecognizerApi {
  availability: Availability;
  listening: boolean;
  /** Start listening. `target` is what the learner should say (boosts recognition, picks the language model). */
  start: (target?: string) => Promise<void>;
  stop: () => void;
  result: RecognizerResult | null;
  /** Last error code from the recogniser ('no-speech', 'network' ...), or null. */
  error: string | null;
  reset: () => void;
}

interface Permission {
  granted: boolean;
  canAskAgain?: boolean;
}
interface RecognitionEvent {
  results?: Array<{ transcript?: string }>;
  isFinal?: boolean;
  error?: string;
  message?: string;
}
interface Subscription {
  remove: () => void;
}
/** The slice of expo-speech-recognition's native module that we use (the package is loaded lazily). */
interface NativeRecognition {
  isRecognitionAvailable?: () => boolean;
  supportsOnDeviceRecognition?: () => boolean;
  getPermissionsAsync?: () => Promise<Permission>;
  requestPermissionsAsync?: () => Promise<Permission>;
  start: (options: unknown) => void;
  stop: () => void;
  abort?: () => void;
  addListener: (event: string, listener: (e: RecognitionEvent) => void) => Subscription;
  androidTriggerOfflineModelDownload?: (opts: { locale: string }) => Promise<unknown>;
}

let cached: NativeRecognition | null | undefined;

/** Lazy require: when the native module is missing (Expo Go, web) this returns null instead of crashing. */
function loadModule(): NativeRecognition | null {
  if (cached !== undefined) return cached;
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const m = require('expo-speech-recognition') as { ExpoSpeechRecognitionModule?: NativeRecognition } | undefined;
    cached = m?.ExpoSpeechRecognitionModule ?? null;
  } catch {
    cached = null;
  }
  return cached;
}

/** Speech recognition hook. Availability is 'no-native' when the module is not part of the build. */
export function useSpeechRecognizer(locale: string): SpeechRecognizerApi {
  const { prefs } = usePrefs();
  const [availability, setAvailability] = useState<Availability>('checking');
  const [listening, setListening] = useState(false);
  const [result, setResult] = useState<RecognizerResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  /** Per-session bookkeeping so an 'end' without a result or error is reported as "did not hear anything". */
  const session = useRef<{ final: boolean; interim: string[]; errored: boolean }>({ final: false, interim: [], errored: false });

  useEffect(() => {
    const mod = loadModule();
    if (!mod) {
      setAvailability('no-native');
      return;
    }
    let alive = true;
    (async () => {
      try {
        if (mod.isRecognitionAvailable && !mod.isRecognitionAvailable()) {
          if (alive) setAvailability('unavailable');
          return;
        }
        const perm = await mod.getPermissionsAsync?.();
        if (perm && !perm.granted && perm.canAskAgain === false) {
          if (alive) setAvailability('denied');
          return;
        }
        if (alive) setAvailability('ready');
      } catch {
        if (alive) setAvailability('unavailable');
      }
    })();
    const subs: Subscription[] = [
      mod.addListener('start', () => setListening(true)),
      mod.addListener('end', () => {
        setListening(false);
        if (timer.current) clearTimeout(timer.current);
        const s = session.current;
        if (s.final || s.errored) return;
        // The recogniser stopped without a final result: use the last interim guess, or report silence.
        if (s.interim.length > 0) setResult({ alternatives: s.interim, isFinal: true });
        else setError('no-speech');
      }),
      mod.addListener('result', (e) => {
        const alternatives = alternativesFrom(e.results);
        if (alternatives.length === 0) return;
        if (e.isFinal) session.current.final = true;
        else session.current.interim = alternatives;
        setResult({ alternatives, isFinal: !!e.isFinal });
      }),
      mod.addListener('error', (e) => {
        setListening(false);
        const code = e.error ?? 'unknown';
        if (code === 'aborted') return;
        session.current.errored = true;
        if (code === 'not-allowed') setAvailability('denied');
        else if (code === 'network' || code === 'service-not-allowed' || code === 'language-not-supported' || code === 'audio-capture') setAvailability('unavailable');
        setError(code);
      }),
    ];
    return () => {
      alive = false;
      subs.forEach((s) => s.remove());
      if (timer.current) clearTimeout(timer.current);
      try {
        mod.abort?.();
      } catch {
        /* ignore */
      }
    };
  }, []);

  const start = useCallback(
    async (target = '') => {
      const mod = loadModule();
      if (!mod) {
        setAvailability('no-native');
        return;
      }
      setError(null);
      setResult(null);
      session.current = { final: false, interim: [], errored: false };
      try {
        const perm = await mod.requestPermissionsAsync?.();
        if (perm && !perm.granted) {
          setAvailability('denied');
          return;
        }
        await Speech.stop();
        mod.start(buildStartOptions({ lang: locale, target, onDeviceOnly: prefs.onDeviceOnly, onDeviceSupported: !!mod.supportsOnDeviceRecognition?.() }));
        if (timer.current) clearTimeout(timer.current);
        timer.current = setTimeout(() => mod.stop(), 15000);
      } catch {
        setAvailability('unavailable');
      }
    },
    [locale, prefs.onDeviceOnly],
  );

  const stop = useCallback(() => {
    try {
      loadModule()?.stop();
    } catch {
      /* ignore */
    }
  }, []);
  const reset = useCallback(() => {
    setResult(null);
    setError(null);
  }, []);

  return { availability, listening, start, stop, result, error, reset };
}

/** For Settings: ask Android to download the offline recognition model. Resolves 'no-native' without the module. */
export async function triggerOfflineModelDownload(locale: string): Promise<'ok' | 'no-native' | 'failed'> {
  const mod = loadModule();
  if (!mod?.androidTriggerOfflineModelDownload) return 'no-native';
  try {
    await mod.androidTriggerOfflineModelDownload({ locale });
    return 'ok';
  } catch {
    return 'failed';
  }
}
