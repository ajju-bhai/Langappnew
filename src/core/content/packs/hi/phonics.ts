import type { PhonemeInfo } from '../../types';
import { LETTERS, SOUNDS } from './data';

/**
 * Hindi phonics table: the Devanagari vowels and consonants (with क्ष, त्र, ज्ञ) and the vowel signs shown on क, plus
 * ड़. `ttsSound` is read by the Hindi voice; `acceptAlso` lists what a Hindi speech recogniser may return.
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
