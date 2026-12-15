/** Per-language data that drives normalisation, speech scoring and the writing checker. Pure data + tiny functions. */
export type LinkGroup = 'sequence' | 'contrast' | 'addition' | 'cause' | 'conclusion';
export const LINK_GROUPS: readonly LinkGroup[] = ['sequence', 'contrast', 'addition', 'cause', 'conclusion'];

export interface IrregularVerb {
  base: string;
  past: string;
  participle: string;
}

export interface MinimalPair {
  words: [string, string];
  contrast: string;
  /** hint[i] = advice when the target word is words[i] and the learner said words[1 - i]. */
  hint: [string, string];
}

export interface LangData {
  code: string;
  /** Regex rules applied in order to lower-case text that already uses straight apostrophes. */
  contractionRules: Array<[RegExp, string]>;
  /** Index n holds the written form of n, for 0..100. Empty array = numerals are left alone. */
  numberWords: string[];
  stopwords: string[];
  linkingWords: Record<LinkGroup, string[]>;
  irregularVerbs: IrregularVerb[];
  tenseMarkers: {
    pastAux: string[];
    presentAux: string[];
    futureMarkers: string[];
    perfectAux: string[];
    pastTimeWords: string[];
    presentTimeWords: string[];
    futureTimeWords: string[];
  };
  /** wrong spelling -> correct spelling. */
  misspellings: Record<string, string>;
  /** Words whose article does not follow their first letter. */
  aAnExceptions: { an: string[]; a: string[] };
  minimalPairs: MinimalPair[];
  /** weak word/phrase -> stronger alternatives. */
  weakWords: Record<string, string[]>;
  formal: { slang: string[] };
  /** Letter/digraph -> short mouth hint used for pronunciation feedback. */
  phonicsHints: Record<string, string>;
  /** Letter-writing conventions. */
  letters: {
    greeting: string[];
    formalSalutations: string[];
    closingsFormal: string[];
    closingsInformal: string[];
  };
  /** Written without spaces between words (Japanese): speech is scored on the whole phrase, not word by word. */
  continuousScript?: boolean;
  /** Phonetic key of a single word (language specific). */
  phoneticKey: (word: string) => string;
}
