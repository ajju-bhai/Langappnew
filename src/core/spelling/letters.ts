/**
 * Splitting a word into the letters a learner spells it with.
 *
 * - Latin: one letter each; accents stay on their letter (é is one letter).
 * - Devanagari: one akshara each, so a vowel sign stays on its consonant (कि) and a half letter joins the
 *   letter after it (स्ते).
 * - Tamil: one written letter each, so a vowel sign stays on its consonant (கா, கி) and a consonant with a pulli
 *   is its own letter (ம்).
 *
 * - Japanese kana: one kana each, so a small ゃ, ゅ, ょ (or a small vowel) stays with the kana before it (しゃ, ちょ).
 *   A small っ and the long line ー are tiles of their own.
 *
 * Plain code-point ranges are used (no \p{} classes) so this runs on every JS engine the app ships on.
 */

const MARKS: ReadonlyArray<readonly [number, number]> = [
  [0x0300, 0x036f], // Latin combining accents
  [0x0900, 0x0903], // Devanagari candrabindu, anusvara, visarga
  [0x093a, 0x093c], // Devanagari vowel signs + nukta
  [0x093e, 0x094f], // Devanagari vowel signs + virama
  [0x0951, 0x0957],
  [0x0962, 0x0963],
  [0x0b82, 0x0b82], // Tamil aytham sign used as a mark
  [0x0bbe, 0x0bcd], // Tamil vowel signs + pulli
  [0x0bd7, 0x0bd7], // Tamil au length mark
  [0x200c, 0x200d], // zero width (non-)joiner
];

const DEVANAGARI_VIRAMA = 0x094d;

/** Small kana that join the kana before them: ぁぃぅぇぉ ゃゅょ ゎ and their katakana. */
const SMALL_KANA = new Set(Array.from('ぁぃぅぇぉゃゅょゎァィゥェォャュョヮ'));

function isMark(cp: number): boolean {
  for (const [a, b] of MARKS) if (cp >= a && cp <= b) return true;
  return false;
}

function isDevanagariConsonant(cp: number): boolean {
  return (cp >= 0x0915 && cp <= 0x0939) || (cp >= 0x0958 && cp <= 0x095f);
}

/** The letters of a word, in order. Spaces are dropped. */
export function spellingLetters(word: string): string[] {
  const chars = Array.from(word.normalize('NFC'));
  const out: string[] = [];
  for (const ch of chars) {
    const cp = ch.codePointAt(0) ?? 0;
    if (ch === ' ' || ch === ' ') continue;
    const last = out[out.length - 1];
    if (last !== undefined && (isMark(cp) || cp === 0x3099 || cp === 0x309a || SMALL_KANA.has(ch))) {
      out[out.length - 1] = last + ch;
      continue;
    }
    // A Devanagari half letter (ending in virama) joins the consonant that follows it.
    if (last !== undefined && isDevanagariConsonant(cp) && last.codePointAt(last.length - 1) === DEVANAGARI_VIRAMA) {
      out[out.length - 1] = last + ch;
      continue;
    }
    out.push(ch);
  }
  return out;
}

export type Script = 'latin' | 'devanagari' | 'tamil' | 'hiragana' | 'katakana' | 'other';

export function scriptOf(word: string): Script {
  for (const ch of word) {
    const cp = ch.codePointAt(0) ?? 0;
    if (cp >= 0x0900 && cp <= 0x097f) return 'devanagari';
    if (cp >= 0x0b80 && cp <= 0x0bff) return 'tamil';
    if (cp >= 0x3041 && cp <= 0x309f) return 'hiragana';
    if (cp >= 0x30a1 && cp <= 0x30fa) return 'katakana';
    if ((cp >= 0x41 && cp <= 0x5a) || (cp >= 0x61 && cp <= 0x7a) || (cp >= 0xc0 && cp <= 0x24f)) return 'latin';
  }
  return 'other';
}

/** Strip accents from a Latin letter (é -> e). */
export function baseLetter(letter: string): string {
  return letter.normalize('NFD').replace(/[̀-ͯ]/g, '');
}
