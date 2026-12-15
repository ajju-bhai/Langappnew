import type { LangData } from './types';

/**
 * German rules. Answers compare after folding ä, ö, ü and ß to ae, oe, ue and ss, so a learner on a keyboard
 * without them still scores ("Fuss" for "Fuß", "schoen" for "schön"). Numbers 0-20 are spelled out, and the phonetic
 * key forgives the spellings that sound the same: doubled letters, a silent h after a vowel, ie and i, final d and t.
 */
const NUM = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf', 'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn', 'zwanzig'];

const fold = (s: string): string => s.replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss');

function deKey(word: string): string {
  return fold(word.toLowerCase())
    .replace(/[^a-z]/g, '')
    .replace(/sch/g, 'S')
    .replace(/ph/g, 'f')
    .replace(/v/g, 'f')
    .replace(/w/g, 'v')
    .replace(/tz/g, 'z')
    .replace(/ck/g, 'k')
    .replace(/ie/g, 'i')
    .replace(/(ei|ai|ey|ay)/g, 'Y')
    .replace(/([aeiouy])h/g, '$1')
    .replace(/(.)\1+/g, '$1')
    .replace(/d$/g, 't')
    .replace(/b$/g, 'p')
    .replace(/g$/g, 'k');
}

export const de: LangData = {
  code: 'de',
  contractionRules: [
    [/ä/g, 'ae'],
    [/ö/g, 'oe'],
    [/ü/g, 'ue'],
    [/ß/g, 'ss'],
    [/\bgeht's\b/g, 'geht es'],
    [/\bgehts\b/g, 'geht es'],
    [/\bgibt's\b/g, 'gibt es'],
  ],
  numberWords: NUM.map(fold),
  stopwords: ['der', 'die', 'das', 'den', 'dem', 'des', 'ein', 'eine', 'einen', 'und', 'oder', 'in', 'im', 'auf', 'zu', 'ich', 'du', 'er', 'sie', 'es', 'wir', 'ihr', 'ist', 'sind', 'bin'],
  linkingWords: {
    sequence: ['zuerst', 'dann', 'danach', 'zum schluss'],
    contrast: ['aber', 'trotzdem', 'jedoch'],
    addition: ['auch', 'ausserdem'],
    cause: ['weil', 'denn', 'deshalb'],
    conclusion: ['zum schluss', 'insgesamt'],
  },
  irregularVerbs: [
    { base: 'sein', past: 'war', participle: 'gewesen' },
    { base: 'haben', past: 'hatte', participle: 'gehabt' },
    { base: 'gehen', past: 'ging', participle: 'gegangen' },
  ],
  tenseMarkers: { pastAux: ['habe', 'hast', 'hat', 'haben', 'habt', 'bin', 'bist', 'sind', 'seid'], presentAux: [], futureMarkers: ['werde', 'wirst', 'wird', 'werden'], perfectAux: [], pastTimeWords: ['gestern'], presentTimeWords: ['jetzt', 'heute'], futureTimeWords: ['morgen'] },
  misspellings: {},
  aAnExceptions: { an: [], a: [] },
  minimalPairs: [],
  weakWords: {},
  formal: { slang: [] },
  phonicsHints: {},
  letters: { greeting: ['liebe', 'lieber', 'hallo', 'sehr geehrte', 'sehr geehrter'], formalSalutations: ['sehr geehrte damen und herren'], closingsFormal: ['mit freundlichen grüßen'], closingsInformal: ['viele grüße', 'liebe grüße', 'bis bald'] },
  phoneticKey: deKey,
};
