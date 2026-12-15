import type { PhonemeInfo } from '../../types';
import { ALPHABET, SOUNDS } from './data';

/**
 * German phonics table: the 26 letters (with their German names) and German sounds spelled with an umlaut, ß or a
 * letter team. `ttsSound` is read by the German voice; `acceptAlso` lists what a German speech recogniser may return.
 */
function table(kids: boolean): PhonemeInfo[] {
  const letters = ALPHABET.map((l): PhonemeInfo => ({
    grapheme: l.letter,
    ipa: l.name,
    ttsSound: l.say,
    letterName: l.name,
    anchor: l.word,
    anchorImage: l.imageId,
    mouthHint: kids ? l.kidsHint : `Name: "${l.name}". ${l.hint}`,
    acceptAlso: Array.from(new Set([l.letter, l.name, l.word])),
  }));
  const sounds = SOUNDS.map((s): PhonemeInfo => ({
    grapheme: s.grapheme,
    ipa: s.ipa,
    ttsSound: s.say,
    letterName: s.grapheme,
    anchor: s.word,
    anchorImage: s.imageId,
    mouthHint: kids ? s.kidsHint : s.hint,
    acceptAlso: Array.from(new Set([s.grapheme, s.say, s.word, ...s.examples])),
  }));
  return [...letters, ...sounds];
}

export const kidsPhonics: PhonemeInfo[] = table(true);
export const proPhonics: PhonemeInfo[] = table(false);
