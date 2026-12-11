/** Pure rules behind SpeakPanel and the speech recogniser. No React / Expo imports. */

/** Rate of the slow model voice. */
export const SLOW_RATE = 0.6;
/** Maximum recognised attempts per speaking exercise before the escape hatch is offered. */
export const MAX_ATTEMPTS = 3;

/** TTS rate: the learner's preference, or the slow rate when `slow`. Clamped to a sane engine range. */
export function effectiveRate(prefRate: number | undefined, slow = false): number {
  if (slow) return SLOW_RATE;
  const r = Number.isFinite(prefRate) && (prefRate as number) > 0 ? (prefRate as number) : 1;
  return Math.max(0.3, Math.min(1.5, r));
}

export interface LadderStep {
  /** Another recognised attempt is allowed. */
  canRetry: boolean;
  /** Play the model slowly on its own. */
  autoSlow: boolean;
  /** Show the "ba·na·na" syllable split. */
  showSyllables: boolean;
  /** Offer "Skip" and "I said it". */
  offerEscape: boolean;
}

/**
 * What to do after the learner's `failedAttempts`-th failed attempt (1-based; 0 = nothing yet).
 * After the 2nd miss: slow model + syllables. After the 3rd: escape hatch.
 */
export function ladderAfter(failedAttempts: number): LadderStep {
  return {
    canRetry: failedAttempts < MAX_ATTEMPTS,
    autoSlow: failedAttempts === 2,
    showSyllables: failedAttempts >= 2,
    offerEscape: failedAttempts >= MAX_ATTEMPTS,
  };
}

export type SpeakingMode = 'auto' | 'self' | 'off';
export type Availability = 'checking' | 'ready' | 'unavailable' | 'denied' | 'no-native';

/** True when the panel should use listen / say / "I said it" instead of the microphone. */
export function usesSelfAssess(mode: SpeakingMode, availability: Availability): boolean {
  if (mode === 'self') return true;
  return availability === 'unavailable' || availability === 'denied' || availability === 'no-native';
}

export interface StartOptionsInput {
  lang: string;
  target: string;
  /** prefs.onDeviceOnly */
  onDeviceOnly: boolean;
  /** The device has an on-device model for this language. */
  onDeviceSupported: boolean;
}

export interface RecognizerStartOptions {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  requiresOnDeviceRecognition: boolean;
  androidIntentOptions: {
    EXTRA_LANGUAGE_MODEL: 'web_search' | 'free_form';
    EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS: number;
  };
  contextualStrings: string[];
}

export const isSingleWord = (target: string): boolean => target.trim().split(/\s+/).filter(Boolean).length <= 1;

/** Options for `ExpoSpeechRecognitionModule.start` exactly as PLAN section 5 describes. */
export function buildStartOptions(i: StartOptionsInput): RecognizerStartOptions {
  return {
    lang: i.lang,
    interimResults: true,
    maxAlternatives: 5,
    continuous: false,
    requiresOnDeviceRecognition: i.onDeviceOnly && i.onDeviceSupported,
    androidIntentOptions: {
      EXTRA_LANGUAGE_MODEL: isSingleWord(i.target) ? 'web_search' : 'free_form',
      EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS: 1200,
    },
    contextualStrings: [i.target],
  };
}

/** Pull the transcripts out of a recogniser result event (best guess first, de-duplicated, blanks removed). */
export function alternativesFrom(results: ReadonlyArray<{ transcript?: string }> | undefined): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const r of results ?? []) {
    const t = (r.transcript ?? '').trim();
    if (t === '' || seen.has(t.toLowerCase())) continue;
    seen.add(t.toLowerCase());
    out.push(t);
  }
  return out;
}
