import type { LangData } from './types';

/**
 * Hindi rules. Answers compare after folding the spellings people really type: the danda (।) is punctuation,
 * nukta dots are optional (ज़ = ज), chandrabindu and anusvara are the same nasal (हूँ = हूं), and Devanagari digits
 * count as numerals. The phonetic key works for Devanagari and for Hindi typed in English letters, so a word heard
 * as "pani" or "पानी" scores the same. Aspirated and plain letters share a key because learners and speech engines
 * often blur them.
 */
const NUM = ['शून्य', 'एक', 'दो', 'तीन', 'चार', 'पाँच', 'छह', 'सात', 'आठ', 'नौ', 'दस', 'ग्यारह', 'बारह', 'तेरह', 'चौदह', 'पंद्रह', 'सोलह', 'सत्रह', 'अठारह', 'उन्नीस', 'बीस'];

const CONSONANT: Record<string, string> = {
  क: 'k', ख: 'k', ग: 'g', घ: 'g', ङ: 'n', च: 'c', छ: 'c', ज: 'j', झ: 'j', ञ: 'n',
  ट: 't', ठ: 't', ड: 'd', ढ: 'd', ण: 'n', त: 't', थ: 't', द: 'd', ध: 'd', न: 'n',
  प: 'p', फ: 'p', ब: 'b', भ: 'b', म: 'm', य: 'y', र: 'r', ल: 'l', ळ: 'l', व: 'v',
  श: 's', ष: 's', स: 's', ह: 'h',
};
const VOWEL: Record<string, string> = {
  अ: 'a', आ: 'a', इ: 'i', ई: 'i', उ: 'u', ऊ: 'u', ऋ: 'ri', ए: 'e', ऐ: 'e', ओ: 'o', औ: 'o',
  'ा': 'a', 'ि': 'i', 'ी': 'i', 'ु': 'u', 'ू': 'u', 'ृ': 'ri', 'े': 'e', 'ै': 'e', 'ो': 'o', 'ौ': 'o',
  'ं': 'n', 'ँ': 'n', 'ः': 'h',
};
const NUKTA = '़';
const HALANT = '्';

function fromDevanagari(word: string): string {
  const s = word.normalize('NFD');
  let out = '';
  for (let i = 0; i < s.length; i++) {
    const ch = s[i]!;
    if (ch === NUKTA || ch === HALANT) continue;
    const c = CONSONANT[ch];
    if (c) {
      // ड़ and ढ़ are flaps, usually written "r" in English letters.
      out += s[i + 1] === NUKTA && (ch === 'ड' || ch === 'ढ') ? 'r' : c;
      continue;
    }
    out += VOWEL[ch] ?? (/[a-z0-9]/.test(ch) ? ch : '');
  }
  return out;
}

function fromLatin(word: string): string {
  return word
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z]/g, '')
    .replace(/ee/g, 'i')
    .replace(/oo/g, 'u')
    .replace(/(au|ou)/g, 'o')
    .replace(/(ai|ay)/g, 'e')
    .replace(/sh/g, 's')
    .replace(/ch/g, 'c')
    .replace(/w/g, 'v')
    .replace(/z/g, 'j')
    .replace(/f/g, 'p')
    .replace(/q/g, 'k')
    .replace(/x/g, 'ks');
}

export function hiKey(word: string): string {
  const latin = /[ऀ-ॿ]/.test(word) ? fromDevanagari(word) : fromLatin(word);
  return latin
    .replace(/([kgcjtdpb])h/g, '$1')
    .replace(/a/g, '')
    .replace(/(.)\1+/g, '$1');
}

export const hi: LangData = {
  code: 'hi',
  contractionRules: [
    [/[।॥]/g, ' '],
    [/़/g, ''],
    [/ँ/g, 'ं'],
    ...'०१२३४५६७८९'.split('').map((d, i): [RegExp, string] => [new RegExp(d, 'g'), String(i)]),
  ],
  numberWords: NUM,
  stopwords: ['है', 'हैं', 'हूँ', 'हो', 'का', 'की', 'के', 'में', 'से', 'को', 'पर', 'और', 'यह', 'वह', 'एक'],
  linkingWords: {
    sequence: ['पहले', 'फिर', 'उसके बाद', 'अंत में'],
    contrast: ['लेकिन', 'पर', 'मगर'],
    addition: ['और', 'भी'],
    cause: ['क्योंकि', 'इसलिए'],
    conclusion: ['आख़िर में'],
  },
  irregularVerbs: [],
  tenseMarkers: { pastAux: ['था', 'थी', 'थे'], presentAux: ['है', 'हैं', 'हूँ', 'हो'], futureMarkers: ['गा', 'गी', 'गे'], perfectAux: [], pastTimeWords: ['कल'], presentTimeWords: ['अब', 'आज'], futureTimeWords: ['कल'] },
  misspellings: {},
  aAnExceptions: { an: [], a: [] },
  minimalPairs: [],
  weakWords: {},
  formal: { slang: [] },
  phonicsHints: {},
  letters: { greeting: ['नमस्ते', 'प्रिय'], formalSalutations: ['आदरणीय'], closingsFormal: ['भवदीय'], closingsInformal: ['तुम्हारा', 'तुम्हारी'] },
  phoneticKey: hiKey,
};
