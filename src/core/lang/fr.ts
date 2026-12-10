import type { LangData } from './types';

/**
 * Minimal French rule set. It exists to prove that a new language needs only data:
 * elisions are expanded so "j'ai" and "je ai" compare equal, numerals 0-20 are spelled out,
 * and the phonetic key ignores accents, silent final consonants and doubled letters.
 */
const NUM = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf', 'vingt'];

function frKey(word: string): string {
  return word
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z]/g, '')
    .replace(/(.)\1+/g, '$1')
    .replace(/(eau|au)/g, 'o')
    .replace(/(ai|ei)/g, 'e')
    .replace(/qu/g, 'k')
    .replace(/ph/g, 'f')
    .replace(/[sxtdp]+$/g, '')
    .replace(/(ent|es|e)$/g, '');
}

export const fr: LangData = {
  code: 'fr',
  contractionRules: [
    [/\bj'/g, 'je '],
    [/\bl'/g, 'le '],
    [/\bd'/g, 'de '],
    [/\bn'/g, 'ne '],
    [/\bc'/g, 'ce '],
    [/\bqu'/g, 'que '],
    [/\bm'/g, 'me '],
    [/\bt'/g, 'te '],
    [/\bs'/g, 'se '],
  ],
  numberWords: NUM.map((w) => w.replace('-', ' ')),
  stopwords: ['le', 'la', 'les', 'un', 'une', 'des', 'de', 'du', 'et', 'ou', 'a', 'à', 'en', 'dans', 'sur', 'je', 'tu', 'il', 'elle', 'nous', 'vous', 'ils', 'elles', 'est', 'sont'],
  linkingWords: {
    sequence: ['d abord', 'ensuite', 'puis', 'enfin'],
    contrast: ['mais', 'cependant', 'pourtant'],
    addition: ['aussi', 'de plus'],
    cause: ['parce que', 'donc', 'car'],
    conclusion: ['en conclusion', 'pour finir'],
  },
  irregularVerbs: [
    { base: 'être', past: 'été', participle: 'été' },
    { base: 'avoir', past: 'eu', participle: 'eu' },
    { base: 'faire', past: 'fait', participle: 'fait' },
  ],
  tenseMarkers: { pastAux: ['ai', 'as', 'a', 'avons', 'avez', 'ont'], presentAux: [], futureMarkers: ['vais', 'va', 'vont'], perfectAux: [], pastTimeWords: ['hier'], presentTimeWords: ['maintenant'], futureTimeWords: ['demain'] },
  misspellings: { bonjoure: 'bonjour', merçi: 'merci' },
  aAnExceptions: { an: [], a: [] },
  minimalPairs: [],
  weakWords: {},
  formal: { slang: [] },
  phonicsHints: {},
  letters: { greeting: ['bonjour', 'cher', 'chère'], formalSalutations: ['madame, monsieur'], closingsFormal: ['cordialement'], closingsInformal: ['bises', 'à bientôt'] },
  phoneticKey: frKey,
};
