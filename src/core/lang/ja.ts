import type { LangData } from './types';

/**
 * Japanese rules. Learners may type an answer in kana, in kanji or in romaji (Japanese in English letters), with or
 * without spaces. Answers compare after Japanese punctuation and all spaces are removed, full-width digits become
 * ASCII, and the romaji spellings people really type are folded together: wo/o and ha/wa for the particles を and は,
 * si/shi, tu/tsu, zi/ji, hu/fu, and long vowels written ou, oo, uu or with a macron. The phonetic key turns kana into
 * romaji (and folds long vowels and doubled consonants), so "ありがとう" and "arigato" score the same in speech. Kanji
 * are kept as they are, so a kanji answer must be listed among the accepted answers.
 */
const NUM = ['ぜろ', 'いち', 'に', 'さん', 'よん', 'ご', 'ろく', 'なな', 'はち', 'きゅう', 'じゅう', 'じゅういち', 'じゅうに', 'じゅうさん', 'じゅうよん', 'じゅうご', 'じゅうろく', 'じゅうなな', 'じゅうはち', 'じゅうきゅう', 'にじゅう'];

const BASE: Record<string, string> = {
  あ: 'a', い: 'i', う: 'u', え: 'e', お: 'o',
  か: 'ka', き: 'ki', く: 'ku', け: 'ke', こ: 'ko', が: 'ga', ぎ: 'gi', ぐ: 'gu', げ: 'ge', ご: 'go',
  さ: 'sa', し: 'shi', す: 'su', せ: 'se', そ: 'so', ざ: 'za', じ: 'ji', ず: 'zu', ぜ: 'ze', ぞ: 'zo',
  た: 'ta', ち: 'chi', つ: 'tsu', て: 'te', と: 'to', だ: 'da', ぢ: 'ji', づ: 'zu', で: 'de', ど: 'do',
  な: 'na', に: 'ni', ぬ: 'nu', ね: 'ne', の: 'no',
  は: 'ha', ひ: 'hi', ふ: 'fu', へ: 'he', ほ: 'ho', ば: 'ba', び: 'bi', ぶ: 'bu', べ: 'be', ぼ: 'bo', ぱ: 'pa', ぴ: 'pi', ぷ: 'pu', ぺ: 'pe', ぽ: 'po',
  ま: 'ma', み: 'mi', む: 'mu', め: 'me', も: 'mo', や: 'ya', ゆ: 'yu', よ: 'yo',
  ら: 'ra', り: 'ri', る: 'ru', れ: 're', ろ: 'ro', わ: 'wa', を: 'o', ん: 'n', ゔ: 'vu',
  ぁ: 'a', ぃ: 'i', ぅ: 'u', ぇ: 'e', ぉ: 'o',
};
const SMALL_Y: Record<string, string> = { ゃ: 'a', ゅ: 'u', ょ: 'o' };

/** Katakana to hiragana (the code points are 0x60 apart). */
export function toHiragana(text: string): string {
  return text.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
}

/** Kana to plain romaji. Anything else (kanji, Latin letters) is kept. */
export function kanaToRomaji(text: string): string {
  const s = toHiragana(text.normalize('NFC'));
  let out = '';
  let double = false;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i]!;
    if (ch === 'っ') {
      double = true;
      continue;
    }
    if (ch === 'ー') {
      const last = out.match(/[aeiou]$/);
      if (last) out += last[0];
      continue;
    }
    let r = BASE[ch];
    if (r === undefined) {
      out += ch;
      double = false;
      continue;
    }
    const y = SMALL_Y[s[i + 1] ?? ''];
    if (y && r.endsWith('i') && r !== 'i') {
      // き + ゃ = kya; し + ゃ = sha; ち + ゃ = cha; じ + ゃ = ja.
      const stem = r.slice(0, -1);
      r = /(sh|ch|j)$/.test(stem) ? stem + y : stem + 'y' + y;
      i++;
    }
    if (double) {
      out += r.startsWith('ch') ? 't' : r[0];
      double = false;
    }
    out += r;
  }
  return out;
}

/** Fold long vowels and doubled letters, so spellings of the same sound share a key. */
function fold(r: string): string {
  return r
    .replace(/ou/g, 'o')
    .replace(/([aeiou])\1+/g, '$1')
    .replace(/ei/g, 'e')
    .replace(/([^aeiou])\1+/g, '$1')
    .replace(/m(?=[bpm])/g, 'n');
}

export function jaKey(word: string): string {
  const latin = kanaToRomaji(word.toLowerCase())
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/si/g, 'shi')
    .replace(/ti/g, 'chi')
    .replace(/tu/g, 'tsu')
    .replace(/zi/g, 'ji')
    .replace(/(^|[^sc])hu/g, '$1fu')
    .replace(/'/g, '')
    .replace(/\s+/g, '');
  return fold(latin);
}

const JP = '぀-ヿ㐀-䶿一-鿿';

export const ja: LangData = {
  code: 'ja',
  continuousScript: true,
  contractionRules: [
    // Japanese punctuation and the ideographic space become plain spaces.
    [/[。、！？「」『』・〜～（）　]/g, ' '],
    ...'０１２３４５６７８９'.split('').map((d, i): [RegExp, string] => [new RegExp(d, 'g'), String(i)]),
    // Long-vowel macrons typed as ō, ū, â...
    [/[āâ]/g, 'aa'],
    [/[īî]/g, 'ii'],
    [/[ūû]/g, 'uu'],
    [/[ēê]/g, 'ee'],
    [/[ōô]/g, 'ou'],
    // The particles を, は and へ, typed as they are written or as they are said.
    [/\bwo\b/g, 'o'],
    [/\bha\b/g, 'wa'],
    [/\bhe\b/g, 'e'],
    // Other romaji spellings.
    [/si/g, 'shi'],
    [/tu/g, 'tsu'],
    [/zi/g, 'ji'],
    [/(^|[^sc])hu/g, '$1fu'],
    [/n'/g, 'n'],
    // Punctuation, then every space: answers compare with or without spaces between words.
    [/[.,!?;:"()\[\]{}¿¡…–—\-_']/g, ''],
    [/\s+/g, ''],
    // Long vowels: ou, oo, uu, aa, ii, ee and nn count as one sound in romaji (never in kana).
    [/ou/g, 'o'],
    [/oo/g, 'o'],
    [/uu/g, 'u'],
    [/aa/g, 'a'],
    [/ii/g, 'i'],
    [/ee/g, 'e'],
    [/nn/g, 'n'],
  ],
  numberWords: NUM,
  stopwords: ['は', 'が', 'を', 'に', 'へ', 'で', 'の', 'と', 'も', 'か', 'です', 'ます'],
  linkingWords: {
    sequence: ['まず', 'それから', 'つぎに', 'さいごに'],
    contrast: ['でも', 'しかし'],
    addition: ['そして', 'それに'],
    cause: ['から', 'だから'],
    conclusion: ['つまり'],
  },
  irregularVerbs: [],
  tenseMarkers: { pastAux: ['ました', 'でした'], presentAux: ['ます', 'です'], futureMarkers: [], perfectAux: [], pastTimeWords: ['きのう'], presentTimeWords: ['いま', 'きょう'], futureTimeWords: ['あした'] },
  misspellings: {},
  aAnExceptions: { an: [], a: [] },
  minimalPairs: [],
  weakWords: {},
  formal: { slang: [] },
  phonicsHints: {},
  letters: { greeting: ['こんにちは', 'はいけい'], formalSalutations: ['はいけい'], closingsFormal: ['けいぐ'], closingsInformal: ['またね'] },
  phoneticKey: jaKey,
};

export { JP as JAPANESE_CHARS };
