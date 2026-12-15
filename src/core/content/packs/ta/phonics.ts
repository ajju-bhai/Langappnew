import type { PhonemeInfo } from '../../types';
import { LETTERS, SOUNDS } from './data';

/**
 * Tamil phonics table: the 12 vowels, the 18 consonants and the vowel signs shown on க (with the pulli).
 * `ttsSound` is read by the Tamil voice; `acceptAlso` lists what a Tamil speech recogniser may return.
 */
function table(kids: boolean): PhonemeInfo[] {
  const letters = LETTERS.map((l): PhonemeInfo => ({
    grapheme: l.letter,
    ipa: l.roman,
    ttsSound: l.say,
    letterName: l.roman,
    anchor: l.word,
    anchorImage: l.imageId,
    mouthHint: kids ? l.kidsHint : `Said "${l.roman}". ${l.hint}`,
    acceptAlso: Array.from(new Set([l.letter, l.roman, l.word, l.wordRoman])),
  }));
  const sounds = SOUNDS.map((s): PhonemeInfo => ({
    grapheme: s.grapheme,
    ipa: s.roman,
    ttsSound: s.say,
    letterName: s.grapheme,
    anchor: s.word,
    anchorImage: s.imageId,
    mouthHint: kids ? s.kidsHint : s.hint,
    acceptAlso: Array.from(new Set([s.grapheme, s.say, s.word, s.wordRoman, ...s.examples])),
  }));
  return [...letters, ...sounds];
}

export const kidsPhonics: PhonemeInfo[] = table(true);
export const proPhonics: PhonemeInfo[] = table(false);
