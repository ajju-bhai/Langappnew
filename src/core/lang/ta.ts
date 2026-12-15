import type { LangData } from './types';

/**
 * Tamil rules. Answers compare after folding the spellings people really type: a two-part vowel sign typed as its
 * parts (the e sign plus the aa sign) counts as the one o sign, and Tamil digits count as numerals. The phonetic key works for Tamil
 * script and for Tamil typed in English letters, so "vanakkam" and "வணக்கம்" score the same. Tamil writes one letter
 * for k/g, t/d, p/b and ch/s, so the key folds those pairs, and ல ள ழ share a key because learners and speech
 * engines often blur them.
 */
const NUM = ['பூஜ்ஜியம்', 'ஒன்று', 'இரண்டு', 'மூன்று', 'நான்கு', 'ஐந்து', 'ஆறு', 'ஏழு', 'எட்டு', 'ஒன்பது', 'பத்து', 'பதினொன்று', 'பன்னிரண்டு', 'பதின்மூன்று', 'பதினான்கு', 'பதினைந்து', 'பதினாறு', 'பதினேழு', 'பதினெட்டு', 'பத்தொன்பது', 'இருபது'];

const CONSONANT: Record<string, string> = {
  க: 'k', ங: 'n', ச: 's', ஞ: 'n', ட: 't', ண: 'n', த: 't', ந: 'n', ப: 'p', ம: 'm',
  ய: 'y', ர: 'r', ல: 'l', வ: 'v', ழ: 'l', ள: 'l', ற: 'r', ன: 'n', ஜ: 'j', ஷ: 's', ஸ: 's', ஹ: 'h',
};
const VOWEL: Record<string, string> = {
  அ: 'a', ஆ: 'a', இ: 'i', ஈ: 'i', உ: 'u', ஊ: 'u', எ: 'e', ஏ: 'e', ஐ: 'e', ஒ: 'o', ஓ: 'o', ஔ: 'o',
  'ா': 'a', 'ி': 'i', 'ீ': 'i', 'ு': 'u', 'ூ': 'u', 'ெ': 'e', 'ே': 'e', 'ை': 'e', 'ொ': 'o', 'ோ': 'o', 'ௌ': 'o', 'ஃ': 'k',
};
const PULLI = '்';

/** Two-part vowel signs typed as their parts, folded to the single sign. */
export function joinTamilSigns(text: string): string {
  return text.replace(/\u0BC6\u0BBE/g, '\u0BCA').replace(/\u0BC7\u0BBE/g, '\u0BCB').replace(/\u0BC6\u0BD7/g, '\u0BCC');
}

function fromTamil(word: string): string {
  const s = joinTamilSigns(word.normalize('NFC'));
  let out = '';
  for (let i = 0; i < s.length; i++) {
    const ch = s[i]!;
    if (ch === PULLI) continue;
    // ற்ற is said "tr" and ன்ற "ndr"; both are usually typed that way in English letters.
    if (ch === 'ற' && s[i - 1] === PULLI && s[i - 2] === 'ற') {
      out = out.slice(0, -1) + 't' + 'r';
      continue;
    }
    const c = CONSONANT[ch];
    if (c) {
      out += c;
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
    .replace(/zh/g, 'l')
    .replace(/ndr/g, 'nr')
    .replace(/ee/g, 'i')
    .replace(/oo/g, 'u')
    .replace(/(au|ou)/g, 'o')
    .replace(/(ai|ay|ae)/g, 'e')
    .replace(/sh/g, 's')
    .replace(/ch/g, 's')
    .replace(/c/g, 's')
    .replace(/w/g, 'v')
    .replace(/z/g, 'l')
    .replace(/f/g, 'p')
    .replace(/q/g, 'k')
    .replace(/x/g, 'ks')
    .replace(/g/g, 'k')
    .replace(/d/g, 't')
    .replace(/b/g, 'p');
}

export function taKey(word: string): string {
  const latin = /[஀-௿]/.test(word) ? fromTamil(word) : fromLatin(word);
  return latin
    .replace(/h/g, '')
    .replace(/a/g, '')
    .replace(/(.)\1+/g, '$1');
}

export const ta: LangData = {
  code: 'ta',
  contractionRules: [
    [/\u0BC6\u0BBE/g, '\u0BCA'],
    [/\u0BC7\u0BBE/g, '\u0BCB'],
    [/\u0BC6\u0BD7/g, '\u0BCC'],
    ...'௦௧௨௩௪௫௬௭௮௯'.split('').map((d, i): [RegExp, string] => [new RegExp(d, 'g'), String(i)]),
  ],
  numberWords: NUM,
  stopwords: ['ஒரு', 'இது', 'அது', 'மற்றும்', 'உம்', 'இல்', 'என்', 'நான்'],
  linkingWords: {
    sequence: ['முதலில்', 'பிறகு', 'அதன் பிறகு', 'கடைசியில்'],
    contrast: ['ஆனால்'],
    addition: ['மற்றும்', 'கூட'],
    cause: ['ஏனென்றால்', 'அதனால்'],
    conclusion: ['இறுதியாக'],
  },
  irregularVerbs: [],
  tenseMarkers: { pastAux: [], presentAux: ['இருக்கிறது', 'இருக்கிறேன்'], futureMarkers: [], perfectAux: [], pastTimeWords: ['நேற்று'], presentTimeWords: ['இப்போது', 'இன்று'], futureTimeWords: ['நாளை'] },
  misspellings: {},
  aAnExceptions: { an: [], a: [] },
  minimalPairs: [],
  weakWords: {},
  formal: { slang: [] },
  phonicsHints: {},
  letters: { greeting: ['வணக்கம்', 'அன்புள்ள'], formalSalutations: ['மதிப்பிற்குரிய'], closingsFormal: ['இப்படிக்கு'], closingsInformal: ['அன்புடன்'] },
  phoneticKey: taKey,
};
