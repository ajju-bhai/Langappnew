/**
 * Picking a device voice for a language. Pure, so it can be unit tested.
 *
 * Why this exists: on Android, expo-speech builds a Java Locale from the whole tag ("ta-IN"), which Android does not
 * recognise, so it quietly falls back to the phone's default (usually English). An English voice skips Tamil, Hindi
 * and Japanese script entirely, so the speaker button played nothing. We now pass the bare language code and, where
 * the phone has one, the exact voice to use.
 */

export interface VoiceInfo {
  identifier: string;
  name: string;
  language: string;
  quality?: string;
}

/** Normalise "ta_IN" / "TA-in" to "ta-in". */
function norm(tag: string): string {
  return tag.trim().replace(/_/g, '-').toLowerCase();
}

/** The bare language code Android's text-to-speech understands: "ta-IN" -> "ta". */
export function engineLanguage(tag: string): string {
  const base = norm(tag).split('-')[0];
  return base && base.length > 0 ? base : 'en';
}

/** Offline voices first (Google names network voices "...-network"), then enhanced quality. */
function rank(v: VoiceInfo): number {
  const n = v.name.toLowerCase();
  let r = 0;
  if (n.includes('network')) r += 10;
  if (n.includes('local')) r -= 1;
  if ((v.quality ?? '').toLowerCase() === 'enhanced') r -= 2;
  return r;
}

/**
 * The best installed voice for a language tag: same language and region first, then same language anywhere.
 * Returns null when the phone has no voice for that language.
 */
export function pickVoice(voices: readonly VoiceInfo[], tag: string): VoiceInfo | null {
  const want = norm(tag);
  const base = engineLanguage(tag);
  const exact = voices.filter((v) => norm(v.language) === want);
  const same = voices.filter((v) => engineLanguage(v.language) === base);
  const pool = exact.length > 0 ? exact : same;
  if (pool.length === 0) return null;
  return [...pool].sort((a, b) => rank(a) - rank(b))[0]!;
}

const LANGUAGE_NAMES: Record<string, string> = {
  en: 'English',
  fr: 'French',
  hi: 'Hindi',
  ta: 'Tamil',
  de: 'German',
  ja: 'Japanese',
};

/** Plain English name for a tag, for messages: "ta-IN" -> "Tamil". */
export function voiceLanguageName(tag: string): string {
  return LANGUAGE_NAMES[engineLanguage(tag)] ?? engineLanguage(tag).toUpperCase();
}

/** What to tell the learner when the phone has no voice for the language. */
export function missingVoiceCopy(tag: string): { title: string; body: string; open: string; later: string } {
  const name = voiceLanguageName(tag);
  return {
    title: `No ${name} voice on this phone yet`,
    body:
      `To hear ${name}, open your phone's text-to-speech settings, choose Google Speech Services as the preferred engine, ` +
      `then tap its settings and install the ${name} voice. It works offline once installed.`,
    open: 'Open voice settings',
    later: 'Not now',
  };
}
