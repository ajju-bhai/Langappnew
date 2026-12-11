import type { AgeTrack } from '../content/types';
import { getLang } from '../lang';
import type { ScoredWord } from './score';

const DIGRAPHS = ['sh', 'ch', 'th', 'ck', 'ng', 'qu', 'wh', 'ph'];

/** The grapheme a word starts with: a digraph if it begins with one, else its first letter. */
export function initialGrapheme(word: string): string {
  const w = word.toLowerCase();
  const d = DIGRAPHS.find((g) => w.startsWith(g));
  return d ?? w.slice(0, 1);
}

function lowerFirst(s: string): string {
  return s.charAt(0).toLowerCase() + s.slice(1);
}

/** "Start with /m/: press your lips together..." from the phonics table of the language. */
export function phonicsHintFor(word: string, lang: string = 'en'): string | undefined {
  const g = initialGrapheme(word);
  const text = getLang(lang).phonicsHints[g];
  return text ? `Start with /${g}/: ${lowerFirst(text)}` : undefined;
}

/** Minimal-pair advice ("We heard 'tree' for 'three': ...") if the two words form a known contrast. */
export function minimalPairHint(target: string, heard: string, lang: string = 'en'): string | undefined {
  const t = target.toLowerCase();
  const h = heard.toLowerCase();
  for (const p of getLang(lang).minimalPairs) {
    const [a, b] = p.words;
    if (t === a && h === b) return `We heard '${h}' for '${t}': ${p.hint[0]}`;
    if (t === b && h === a) return `We heard '${h}' for '${t}': ${p.hint[1]}`;
  }
  return undefined;
}

/** True when two words are a listed minimal pair (they must NOT be treated as sounding alike). */
export function isMinimalPair(a: string, b: string, lang: string = 'en'): boolean {
  const x = a.toLowerCase();
  const y = b.toLowerCase();
  return getLang(lang).minimalPairs.some(({ words: [p, q] }) => (x === p && y === q) || (x === q && y === p));
}

/** Contrast advice by spelling pattern when the exact pair is not listed (th/t, v/w, r/l ...). */
function patternHint(target: string, heard: string): string | undefined {
  const t = target.toLowerCase();
  const h = heard.toLowerCase();
  if (t.startsWith('th') && /^[tdfs]/.test(h) && !h.startsWith('th')) return `We heard '${h}' for '${t}': put your tongue between your teeth for "th".`;
  if (t.startsWith('v') && /^[wb]/.test(h)) return `We heard '${h}' for '${t}': put your top teeth on your lower lip for "v".`;
  if (t.startsWith('w') && h.startsWith('v')) return `We heard '${h}' for '${t}': round your lips for "w".`;
  if (t.startsWith('r') && h.startsWith('l')) return `We heard '${h}' for '${t}': curl your tongue back for "r".`;
  if (t.startsWith('l') && h.startsWith('r')) return `We heard '${h}' for '${t}': touch your tongue behind your top teeth for "l".`;
  return undefined;
}

/** Words that sound like "eye" and must never get a letter-sound hint for their first letter. */
const LETTER_NAME_WORDS = new Set(['i']);

/**
 * One short, kind hint for the first word that was heard wrongly (missed or only close).
 * - Nothing heard at all (or the word was simply not said): no hint; the UI shows "we did not hear anything".
 * - Minimal-pair / pattern advice applies to every track.
 * - Letter-sound (phonics) hints are only for a single-word target (the word the learner is practising),
 *   never for sentences, and never for the pronoun "I" (/aɪ/).
 */
export function pronunciationHint(words: readonly ScoredWord[], opts: { lang?: string; track?: AgeTrack } = {}): string | undefined {
  const lang = opts.lang ?? 'en';
  const track = opts.track ?? 'adult';
  const heardWrong = words.find((x) => (x.status === 'missed' || x.status === 'close') && x.target !== '' && !!x.heard);
  if (!heardWrong || !heardWrong.heard) return undefined;
  const w = heardWrong;
  const pair = minimalPairHint(w.target, w.heard!, lang) ?? patternHint(w.target, w.heard!);
  if (pair) return pair;
  const targets = words.filter((x) => x.status !== 'extra' && x.target !== '');
  const single = targets.length === 1;
  const lower = w.target.toLowerCase();
  if (lower === 'i') return track === 'kids' ? 'Nearly! The word "I" sounds like "eye".' : 'The word "I" sounds like "eye".';
  if (single && !LETTER_NAME_WORDS.has(lower)) {
    const phonics = phonicsHintFor(w.target, lang);
    if (phonics) return track === 'kids' ? `Nearly! ${phonics}` : phonics;
  }
  return track === 'kids' ? `Nearly! Listen again and say "${w.target}".` : `Listen again and say "${w.target}" slowly.`;
}
