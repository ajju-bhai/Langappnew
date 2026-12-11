/**
 * Approximate syllable splitting for the "ba·na·na" help shown after a failed speaking attempt.
 * Heuristic and for display only: it is right for most everyday words, not all.
 */
const VOWELS = 'aeiou';
// 'ng' is deliberately not here: it never starts a syllable (en·gi·neer, sin·ger).
const DIGRAPHS = ['sh', 'ch', 'th', 'ph', 'wh', 'ck', 'qu'];
const ONSETS = new Set(['bl', 'br', 'cl', 'cr', 'dr', 'fl', 'fr', 'gl', 'gr', 'pl', 'pr', 'sc', 'sk', 'sl', 'sm', 'sn', 'sp', 'st', 'sw', 'tr', 'tw']);

function silentFinalE(w: string): boolean {
  if (w.length < 3 || !w.endsWith('e')) return false;
  const before = w[w.length - 2]!;
  if (VOWELS.includes(before) || before === 'y') return false;
  // "table", "apple": consonant + le keeps its own syllable.
  if (before === 'l' && w.length > 3 && !VOWELS.includes(w[w.length - 3]!)) return false;
  return true;
}

function vowelMask(w: string): boolean[] {
  const silentE = silentFinalE(w);
  return Array.from(w).map((c, i) => {
    if (silentE && i === w.length - 1) return false;
    if (c === 'u' && i > 0 && w[i - 1] === 'q') return false;
    if (VOWELS.includes(c)) return true;
    return c === 'y' && i > 0;
  });
}

/** Consonant units of a region: digraphs count as one. */
function consonantUnits(region: string): string[] {
  const units: string[] = [];
  for (let i = 0; i < region.length; ) {
    const two = region.slice(i, i + 2);
    if (DIGRAPHS.includes(two)) {
      units.push(two);
      i += 2;
    } else {
      units.push(region[i]!);
      i += 1;
    }
  }
  return units;
}

/** Split one word into syllables (original letter case is kept). Non-alphabetic input is returned unsplit. */
export function syllabify(word: string): string[] {
  const w = word.toLowerCase();
  if (w.length <= 3 || !/^[a-z]+$/.test(w)) return [word];
  const mask = vowelMask(w);
  const groups: Array<[number, number]> = [];
  for (let i = 0; i < w.length; ) {
    if (!mask[i]) {
      i++;
      continue;
    }
    let j = i;
    while (j < w.length && mask[j]) j++;
    groups.push([i, j]);
    i = j;
  }
  if (groups.length <= 1) return [word];
  const cuts: number[] = [];
  for (let g = 0; g < groups.length - 1; g++) {
    const from = groups[g]![1];
    const to = groups[g + 1]![0];
    const units = consonantUnits(w.slice(from, to));
    let cut: number;
    if (units.length <= 1) {
      cut = units[0] === 'ck' ? from + 2 : from;
    } else {
      const last = units[units.length - 1]!;
      const pair = units.length >= 2 ? units[units.length - 2]! + last : '';
      const lastIsDigraph = last.length === 2;
      if (last === 'ck') cut = to; // rock·et: "ck" closes the syllable before it
      else if (lastIsDigraph) cut = to - last.length;
      else if (ONSETS.has(pair) && units[units.length - 2]!.length === 1) cut = to - 2;
      else cut = from + units[0]!.length;
    }
    cuts.push(cut);
  }
  const out: string[] = [];
  let prev = 0;
  for (const c of cuts) {
    out.push(word.slice(prev, c));
    prev = c;
  }
  out.push(word.slice(prev));
  return out.filter((s) => s !== '');
}

/** "banana" -> "ba·na·na". Several words stay separated by spaces. */
export function syllableText(text: string, sep = '·'): string {
  return text
    .trim()
    .split(/\s+/)
    .map((w) => {
      const m = /^([^A-Za-z]*)([A-Za-z]+)([^A-Za-z]*)$/.exec(w);
      return m ? `${m[1]}${syllabify(m[2]!).join(sep)}${m[3]}` : w;
    })
    .join(' ');
}

/**
 * Syllable help for only the words the learner missed, e.g. "en·gi·neer". Words of one syllable are left out,
 * so a whole-sentence target never produces a noisy line. Returns '' when nothing needs splitting.
 */
export function missedSyllableText(words: ReadonlyArray<{ target: string; status: string }>, sep = '·'): string {
  const out: string[] = [];
  for (const w of words) {
    if ((w.status !== 'missed' && w.status !== 'close') || w.target === '') continue;
    const parts = syllabify(w.target);
    if (parts.length > 1) out.push(parts.join(sep));
  }
  return out.join('  ');
}
