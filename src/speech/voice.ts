import { Alert, Linking, Platform } from 'react-native';
import * as Speech from 'expo-speech';
import { engineLanguage, missingVoiceCopy, pickVoice, type VoiceInfo } from '@/exercises/logic/voice';

/**
 * One place that turns a language tag into what the device's text-to-speech needs.
 * See src/exercises/logic/voice.ts for why Android needs the bare language code.
 */

let voices: VoiceInfo[] | null = null;
let loading: Promise<VoiceInfo[]> | null = null;

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** Installed voices. The engine starts lazily, so an empty first answer is retried a few times. */
async function loadVoices(): Promise<VoiceInfo[]> {
  if (voices) return voices;
  if (!loading) {
    loading = (async () => {
      for (let i = 0; i < 5; i++) {
        try {
          const list = await Speech.getAvailableVoicesAsync();
          if (list.length > 0) {
            voices = list.map((v) => ({ identifier: v.identifier, name: v.name, language: v.language, quality: String(v.quality) }));
            return voices;
          }
        } catch {
          // engine not ready yet
        }
        await wait(400);
      }
      return [];
    })().finally(() => {
      loading = null;
    });
  }
  return loading;
}

/** 'ok' when a voice is installed, 'missing' when the phone has voices but none for this language, 'unknown' otherwise. */
export async function voiceStatus(tag: string): Promise<'ok' | 'missing' | 'unknown'> {
  if (Platform.OS === 'web') return 'unknown';
  const list = await loadVoices();
  if (list.length === 0) return 'unknown';
  return pickVoice(list, tag) ? 'ok' : 'missing';
}

/** Speech options for a tag: the language code the engine understands, plus the exact voice where one is installed. */
async function optionsFor(tag: string): Promise<{ language: string; voice?: string }> {
  if (Platform.OS !== 'android') return { language: tag };
  const list = await loadVoices();
  const v = pickVoice(list, tag);
  return v ? { language: engineLanguage(tag), voice: v.identifier } : { language: engineLanguage(tag) };
}

const warned = new Set<string>();

/** Tell the learner once per language per session how to add a missing voice. */
export function warnIfNoVoice(tag: string): void {
  const base = engineLanguage(tag);
  if (Platform.OS !== 'android' || warned.has(base)) return;
  voiceStatus(tag)
    .then((s) => {
      if (s !== 'missing' || warned.has(base)) return;
      warned.add(base);
      const c = missingVoiceCopy(tag);
      Alert.alert(c.title, c.body, [
        { text: c.later, style: 'cancel' },
        {
          text: c.open,
          onPress: () => {
            Linking.sendIntent('com.android.settings.TTS_SETTINGS').catch(() => Linking.openSettings().catch(() => undefined));
          },
        },
      ]);
    })
    .catch(() => undefined);
}

/** Speak with the right voice for the language. Same options as expo-speech's speak. */
export function speakWithVoice(text: string, options: Speech.SpeechOptions & { language: string }): void {
  optionsFor(options.language)
    .catch(() => ({ language: Platform.OS === 'android' ? engineLanguage(options.language) : options.language }))
    .then((o) => {
      Speech.speak(text, { ...options, ...o });
    });
  if (engineLanguage(options.language) !== 'en') warnIfNoVoice(options.language);
}

/** Start the engine early so the first tap speaks without a delay. */
export function warmUpVoices(): void {
  if (Platform.OS !== 'web') loadVoices().catch(() => undefined);
}
