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

/**
 * One short, kind hint for the first word that was missed or only close.
 * Kids get a phonics/mouth hint; teens and adults get minimal-pair advice when it applies.
 */
export function pronunciationHint(words: readonly ScoredWord[], opts: { lang?: string; track?: AgeTrack } = {}): string | undefined {
  const lang = opts.lang ?? 'en';
  const track = opts.track ?? 'adult';
  const w = words.find((x) => (x.status === 'missed' || x.status === 'close') && x.target !== '');
  if (!w) return undefined;
  if (track !== 'kids' && w.heard) {
    const pair = minimalPairHint(w.target, w.heard, lang) ?? patternHint(w.target, w.heard);
    if (pair) return pair;
  }
  const phonics = phonicsHintFor(w.target, lang);
  if (track === 'kids') return phonics ? `Nearly! ${phonics}` : `Nearly! Listen again and say "${w.target}".`;
  return phonics ?? `Listen again and say "${w.target}" slowly.`;
}
