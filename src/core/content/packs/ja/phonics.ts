import type { PhonemeInfo } from '../../types';
import { HIRAGANA, KANJI, KATAKANA, SOUNDS } from './data';

/**
 * Japanese phonics table: the 46 hiragana, the katakana, the two dots, circle, small letters and long line, and the
 * first kanji. `ttsSound` is read by the Japanese voice; `acceptAlso` lists what a Japanese speech recogniser may
 * return (kana, kanji or the anchor word).
 */
function table(kids: boolean): PhonemeInfo[] {
  const kana = [...HIRAGANA, ...KATAKANA].map((k): PhonemeInfo => ({
    grapheme: k.kana,
    ipa: k.roman,
    ttsSound: k.kana,
    letterName: k.roman,
    anchor: k.word,
    anchorImage: k.imageId,
    mouthHint: kids ? k.kidsHint : `Said "${k.roman}". ${k.hint}`,
    acceptAlso: Array.from(new Set([k.kana, k.roman, k.word, k.wordRoman])),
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
  const kanji = KANJI.map((k): PhonemeInfo => ({
    grapheme: k.kanji,
    ipa: k.roman,
    ttsSound: k.reading,
    letterName: k.reading,
    anchor: k.reading,
    anchorImage: k.imageId,
    mouthHint: kids ? k.kidsHint : `Read "${k.reading}" (${k.roman}), ${k.meaning}. ${k.hint}`,
    acceptAlso: Array.from(new Set([k.kanji, k.reading, k.roman])),
  }));
  return [...kana, ...sounds, ...kanji];
}

export const kidsPhonics: PhonemeInfo[] = table(true);
export const proPhonics: PhonemeInfo[] = table(false);
