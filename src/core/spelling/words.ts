import type { Course, GlossaryEntry } from '../content/types';
import { getLang } from '../lang';
import { ENGLISH_LISTS } from './englishLists';
import { scriptOf, spellingLetters } from './letters';

export interface SpellingWord {
  word: string;
  /** English meaning, shown as a hint. */
  meaning?: string;
  /** A sentence that uses the word (shown with the word blanked out). */
  example?: string;
  imageId?: string;
  /** Real mistakes people make with this word. */
  known?: string[];
}

export interface SpellingStage {
  id: string;
  title: string;
  /** One short rule or trick for the words in this stage. */
  tip: string;
  words: SpellingWord[];
}

/** correct -> the wrong spellings people write for it (from the English common-mistakes list). */
let knownMistakes: Record<string, string[]> | undefined;
function mistakesFor(word: string): string[] {
  if (!knownMistakes) {
    knownMistakes = {};
    for (const [wrong, right] of Object.entries(getLang('en').misspellings ?? {})) {
      if (!/^[a-z]+$/i.test(right) || !/^[a-z]+$/i.test(wrong)) continue;
      const k = right.toLowerCase();
      (knownMistakes[k] ??= []).push(wrong);
    }
  }
  return knownMistakes[word.toLowerCase()] ?? [];
}

function englishListStages(grades: number[]): SpellingStage[] {
  return ENGLISH_LISTS.filter((l) => grades.includes(l.grade)).map((l) => ({
    id: `en-${l.id}`,
    title: l.title,
    tip: l.tip,
    words: l.lines
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [word, example] = line.split('|');
        const known = mistakesFor(word);
        return { word, example, ...(known.length ? { known } : {}) };
      }),
  }));
}

const isSingleWord = (w: string) => !/[\s?!.,;:…]/.test(w.trim());

function fromGlossary(entries: GlossaryEntry[], kids: boolean, lang: string): SpellingWord[] {
  // Kids spell plain lowercase words; German kids also spell nouns with their capital letter and ä, ö, ü, ß.
  const kidsLatin = lang === 'de' ? /^[A-ZÄÖÜ]?[a-zäöüß]+$/ : /^[a-z]+$/;
  const seen = new Set<string>();
  const out: SpellingWord[] = [];
  for (const g of entries) {
    const word = g.word.trim().normalize('NFC');
    if (!isSingleWord(word) || seen.has(word)) continue;
    if (/^\d+$/.test(word)) continue;
    if (kids && !g.imageId) continue;
    const n = spellingLetters(word).length;
    if (n < 2 || n > (kids ? 7 : 10)) continue;
    if (scriptOf(word) === 'latin' && kids && !kidsLatin.test(word)) continue;
    seen.add(word);
    const entry: SpellingWord = { word, meaning: g.meaning, ...(g.imageId ? { imageId: g.imageId } : {}) };
    // Keep the example only when the word itself (not a longer form like "legs") can be hidden in it.
    if (g.example && g.example.replace(/[.!?।]/g, '').trim() !== word && blankedExample({ word, example: g.example })) entry.example = g.example;
    out.push(entry);
  }
  return out;
}

interface LengthBand {
  id: string;
  title: string;
  tip: string;
  min: number;
  max: number;
}

const KIDS_TIPS: Record<string, LengthBand[]> = {
  en: [
    { id: 'short', title: 'Three-letter words', tip: 'Say each sound, then find its letter: c, a, t makes cat.', min: 1, max: 3 },
    { id: 'four', title: 'Four-letter words', tip: 'Listen for the sound at the start, in the middle and at the end.', min: 4, max: 4 },
    { id: 'long', title: 'Longer words', tip: 'Clap the parts of the word, then spell one part at a time.', min: 5, max: 99 },
  ],
  fr: [
    { id: 'short', title: 'Petits mots', tip: 'Say the word slowly and find each letter. Some letters at the end are quiet!', min: 1, max: 4 },
    { id: 'long', title: 'Grands mots', tip: 'Listen for é, è and ç. The little marks are part of the word.', min: 5, max: 99 },
  ],
  hi: [
    { id: 'short', title: 'छोटे शब्द', tip: 'Find the letter for each sound. A sign on a letter changes how it sounds.', min: 1, max: 2 },
    { id: 'long', title: 'बड़े शब्द', tip: 'Listen for short and long sounds: कि is short, की is long.', min: 3, max: 99 },
  ],
  de: [
    { id: 'short', title: 'Kleine Wörter', tip: 'Say each sound and find its letter. Names of things start with a big letter: Hund, Ball.', min: 1, max: 4 },
    { id: 'long', title: 'Große Wörter', tip: 'Listen for letter teams: sch in Fisch, ei in Eis, au in Maus.', min: 5, max: 99 },
  ],
  ja: [
    { id: 'short', title: 'みじかい ことば', tip: 'Say the word slowly. Each kana is one beat: ね-こ.', min: 1, max: 2 },
    { id: 'long', title: 'ながい ことば', tip: 'Listen for the two little dots (か, が) and for long sounds: おかあさん has two あ beats.', min: 3, max: 99 },
  ],
  ta: [
    { id: 'short', title: 'சின்ன சொற்கள்', tip: 'Find the letter for each sound. A sign on a letter changes how it sounds.', min: 1, max: 2 },
    { id: 'long', title: 'பெரிய சொற்கள்', tip: 'Listen for short and long sounds: கி is short, கீ is long.', min: 3, max: 99 },
  ],
};

const PRO_TIPS: Record<string, LengthBand[]> = {
  ja: [
    { id: 'short', title: 'Two-beat words', tip: 'One kana is one beat. Clap the word, then find a kana for each clap: ほ-ん is two beats.', min: 1, max: 2 },
    { id: 'mid', title: 'Three-beat words', tip: 'Two dots make a sound voiced (か ka, が ga); the circle makes p (ぱ).', min: 3, max: 3 },
    { id: 'long', title: 'Longer words', tip: 'A small っ is a pause (きって), a small ゃゅょ joins the kana before it (でんしゃ), and long vowels are written: とうきょう.', min: 4, max: 99 },
  ],
  fr: [
    { id: 'short', title: 'Short words', tip: 'Many French words end in a letter you do not hear: petit, grand, vert.', min: 1, max: 5 },
    { id: 'long', title: 'Longer words', tip: 'Split the word into sounds: ou, on, an and eau are each written with more than one letter.', min: 6, max: 99 },
  ],
  de: [
    { id: 'short', title: 'Short words', tip: 'Nouns start with a capital letter. A final d sounds like t and a final g like k: Hund, Tag.', min: 1, max: 4 },
    { id: 'mid', title: 'Middle words', tip: 'Letter teams count as one sound: sch, ch, ei, ie, eu, au.', min: 5, max: 6 },
    { id: 'long', title: 'Longer words', tip: 'Split long words into parts: Schoko-lade, Geburts-tag. ß follows a long vowel: Fuß, groß.', min: 7, max: 99 },
  ],
  hi: [
    { id: 'short', title: 'Two-letter words', tip: 'Short i is ि written before its letter (दिन); long ee is ी after it (नीला).', min: 1, max: 2 },
    { id: 'mid', title: 'Three-letter words', tip: 'Short u is ु and long oo is ू. Listen for how long the vowel is.', min: 3, max: 3 },
    { id: 'long', title: 'Longer words', tip: 'A half letter joins the next letter: स् + त = स्त, as in नमस्ते.', min: 4, max: 99 },
  ],
  ta: [
    { id: 'short', title: 'Two-letter words', tip: 'Short and long vowels are different letters: கி is short, கீ is long.', min: 1, max: 2 },
    { id: 'mid', title: 'Three-letter words', tip: 'A dot on top (புள்ளி) stops the vowel: ம் is just m, ம is ma.', min: 3, max: 3 },
    { id: 'long', title: 'Longer words', tip: 'Three l sounds: ல with the tongue tip, ள with the tongue curled back, ழ curled even further, as in தமிழ்.', min: 4, max: 99 },
  ],
};

function byLength(lang: string, words: SpellingWord[], bands: LengthBand[]): SpellingStage[] {
  return bands
    .map((b) => ({
      id: `${lang}-${b.id}`,
      title: b.title,
      tip: b.tip,
      words: words.filter((w) => {
        const n = spellingLetters(w.word).length;
        return n >= b.min && n <= b.max;
      }),
    }))
    .filter((s) => s.words.length >= 3);
}

const stageCache = new Map<string, SpellingStage[]>();

/** The spelling stages for a course, easiest first. Empty for a course with nothing to spell. */
export function spellingStages(course: Course): SpellingStage[] {
  const cached = stageCache.get(course.id);
  if (cached) return cached;
  const lang = course.targetLang;
  const kids = course.track === 'kids';
  let stages: SpellingStage[];
  if (lang === 'en' && !kids) {
    stages = englishListStages(course.track === 'teen' ? [1, 2, 3] : [2, 3]);
  } else {
    const words = fromGlossary(course.glossary ?? [], kids, lang);
    const bands = kids ? KIDS_TIPS[lang] ?? KIDS_TIPS.en : PRO_TIPS[lang] ?? KIDS_TIPS.en;
    stages = byLength(lang, words, bands);
    if (lang === 'de' && !kids) {
      const umlauts = words.filter((w) => /[äöüß]/i.test(w.word));
      if (umlauts.length >= 3) stages.push({ id: 'de-umlauts', title: 'Umlauts and ß', tip: 'The dots change the sound and the meaning: schon (already), schön (beautiful). No keys for them? Type ae, oe, ue, ss.', words: umlauts });
    }
    if (lang === 'ja' && !kids) {
      const kata = words.filter((w) => scriptOf(w.word) === 'katakana');
      if (kata.length >= 3) stages.push({ id: 'ja-katakana', title: 'Katakana words', tip: 'Words from other languages are written in katakana, with ー for a long sound: ケーキ, コーヒー.', words: kata });
    }
    if (lang === 'fr' && !kids) {
      const accents = words.filter((w) => /[àâçéèêëîïôùûü]/i.test(w.word));
      if (accents.length >= 3) stages.push({ id: 'fr-accents', title: 'Accents', tip: 'Accents are part of the spelling: é (été), è (mère), ç (garçon), ê (fête).', words: accents });
    }
  }
  stageCache.set(course.id, stages);
  return stages;
}

/** Every word in a course's stages, once each, in stage order. */
export function spellingWordList(course: Course): SpellingWord[] {
  const seen = new Set<string>();
  const out: SpellingWord[] = [];
  for (const s of spellingStages(course))
    for (const w of s.words)
      if (!seen.has(w.word)) {
        seen.add(w.word);
        out.push(w);
      }
  return out;
}

/** The example sentence with the word replaced by a blank (whole words only, any case). */
export function blankedExample(word: SpellingWord): string | undefined {
  if (!word.example) return undefined;
  const esc = word.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const latin = scriptOf(word.word) === 'latin';
  const re = latin ? new RegExp(`(^|[^A-Za-zÀ-ÿ'])${esc}(?![A-Za-zÀ-ÿ])`, 'i') : new RegExp(esc);
  if (!re.test(word.example)) return undefined;
  return latin ? word.example.replace(re, (_m, pre: string) => `${pre}_____`) : word.example.replace(re, '_____');
}
