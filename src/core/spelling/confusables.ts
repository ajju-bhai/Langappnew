import { baseLetter, scriptOf, spellingLetters, type Script } from './letters';

/** Small deterministic random generator so a session looks the same on every render. */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashText(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function groups(list: string[][]): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const g of list) for (const x of g) out[x] = Array.from(new Set([...(out[x] ?? []), ...g.filter((y) => y !== x)]));
  return out;
}

/** Latin letters learners mix up (by sound or by shape), accents included. */
const LATIN = groups([
  ['a', 'e'], ['e', 'i'], ['i', 'y'], ['o', 'u'], ['u', 'a'],
  ['b', 'd'], ['b', 'p'], ['d', 't'], ['m', 'n'], ['c', 'k'], ['c', 's'], ['s', 'z'], ['v', 'w'], ['f', 'v'], ['g', 'j'], ['r', 'l'], ['h', 'n'],
  ['e', 'é', 'è', 'ê'], ['a', 'à', 'â'], ['c', 'ç'], ['u', 'ù', 'û'], ['i', 'î', 'ï'], ['o', 'ô'],
]);

/** Devanagari consonants that sound alike or look alike. */
const DEVA_BASE = groups([
  ['स', 'श', 'ष'], ['ब', 'व'], ['द', 'ध'], ['त', 'थ'], ['ट', 'त'], ['ड', 'द'], ['क', 'ख'], ['ग', 'घ'], ['ज', 'झ'], ['प', 'फ'], ['न', 'ण'], ['च', 'छ'], ['र', 'ड़'], ['म', 'न'],
  ['अ', 'आ'], ['इ', 'ई'], ['उ', 'ऊ'], ['ए', 'ऐ'], ['ओ', 'औ'],
]);
/** Devanagari vowel signs that are mixed up: short and long, and the two nasal marks. '' is the inherent a. */
const DEVA_SIGN = groups([['', 'ा'], ['ि', 'ी'], ['ु', 'ू'], ['े', 'ै'], ['ो', 'ौ'], ['ं', 'ँ']]);

/** Tamil letters that sound alike: the three l's, the three n's, the two r's, and short against long vowels. */
const TAMIL_BASE = groups([['ல', 'ள', 'ழ'], ['ன', 'ண', 'ந'], ['ர', 'ற'], ['த', 'ட'], ['ச', 'ஜ'], ['அ', 'ஆ'], ['இ', 'ஈ'], ['உ', 'ஊ'], ['எ', 'ஏ'], ['ஒ', 'ஓ'], ['ஐ', 'அ']]);
/** Tamil vowel signs, short against long, and a consonant with or without its pulli. '' is the inherent a. */
const TAMIL_SIGN = groups([['', 'ா'], ['ி', 'ீ'], ['ு', 'ூ'], ['ெ', 'ே'], ['ொ', 'ோ'], ['', '்'], ['ெ', 'ை']]);

/**
 * Kana that are mixed up: with and without the two dots or the circle, big and small, and the famous look-alikes
 * (ぬ め, ね れ わ, る ろ, シ ツ, ソ ン). Hiragana are listed; katakana use the same groups shifted.
 */
const KANA_PAIRS: string[][] = [
  ['か', 'が'], ['き', 'ぎ'], ['く', 'ぐ'], ['け', 'げ'], ['こ', 'ご'], ['さ', 'ざ'], ['し', 'じ'], ['す', 'ず'], ['せ', 'ぜ'], ['そ', 'ぞ'],
  ['た', 'だ'], ['ち', 'ぢ'], ['つ', 'づ', 'っ'], ['て', 'で'], ['と', 'ど'], ['は', 'ば', 'ぱ'], ['ひ', 'び', 'ぴ'], ['ふ', 'ぶ', 'ぷ'], ['へ', 'べ', 'ぺ'], ['ほ', 'ぼ', 'ぽ'],
  ['ぬ', 'め'], ['ね', 'れ', 'わ'], ['る', 'ろ'], ['さ', 'ち'], ['き', 'さ'], ['は', 'ほ'], ['あ', 'お'], ['い', 'り'], ['う', 'ら'], ['こ', 'に'],
  ['ま', 'も', 'ほ'], ['な', 'た'], ['み', 'る'], ['の', 'め'], ['す', 'む', 'お'], ['て', 'そ'], ['ん', 'そ'], ['け', 'は'], ['ゆ', 'よ'], ['や', 'か'], ['え', 'ん'], ['ち', 'ら'], ['く', 'へ'], ['ひ', 'く'], ['し', 'つ'], ['と', 'て'],
  ['しゃ', 'しゅ', 'しょ'], ['ちゃ', 'ちゅ', 'ちょ'], ['きゃ', 'きゅ', 'きょ'], ['じゃ', 'じゅ', 'じょ'], ['にゃ', 'にゅ', 'にょ'], ['ぎゃ', 'ぎゅ', 'ぎょ'], ['りゃ', 'りゅ', 'りょ'],
];
const toKata = (s: string) => s.replace(/[\u3041-\u3096]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60));
const HIRA = groups(KANA_PAIRS);
const KATA = groups([...KANA_PAIRS.map((g) => g.map(toKata)), ['シ', 'ツ'], ['ソ', 'ン'], ['ク', 'タ'], ['ウ', 'ワ'], ['コ', 'ユ'], ['ー', 'イ']]);

/** Plain letters used to fill a tile board. */
export const SCRIPT_LETTERS: Record<Exclude<Script, 'other'>, string[]> = {
  latin: 'abcdefghijklmnoprstuvwy'.split(''),
  devanagari: ['क', 'ग', 'च', 'ज', 'त', 'द', 'न', 'प', 'ब', 'म', 'य', 'र', 'ल', 'व', 'स', 'ह', 'का', 'की', 'नी', 'मा', 'रा', 'ला', 'से', 'तो'],
  tamil: ['க', 'ச', 'ட', 'த', 'ப', 'ம', 'ய', 'ர', 'ல', 'வ', 'ன', 'ள', 'கா', 'மா', 'லை', 'டு', 'ரி', 'பு', 'ம்', 'ன்', 'ல்', 'ட்'],
  hiragana: Array.from('あいうえおかきくけこさしすたちつてとなにのはひまみもやよらりるわん'),
  katakana: Array.from('アイウエオカキクケコサシスタチツテトナニノハヒマミモヤヨラリルワンー'),
};

function splitUnit(unit: string): { base: string; sign: string } {
  const chars = Array.from(unit);
  return { base: chars[0] ?? '', sign: chars.slice(1).join('') };
}

/** Letters a learner might write instead of this one (same script), most likely first. */
export function letterLookalikes(unit: string, script: Script = scriptOf(unit)): string[] {
  if (script === 'latin') {
    const lower = unit.toLowerCase();
    const out = new Set<string>(LATIN[lower] ?? LATIN[baseLetter(lower)] ?? []);
    out.delete(lower);
    return Array.from(out);
  }
  if (script === 'hiragana' || script === 'katakana') {
    const map = script === 'hiragana' ? HIRA : KATA;
    return (map[unit] ?? []).filter((x) => x !== unit);
  }
  if (script !== 'devanagari' && script !== 'tamil') return [];
  const baseMap = script === 'tamil' ? TAMIL_BASE : DEVA_BASE;
  const signMap = script === 'tamil' ? TAMIL_SIGN : DEVA_SIGN;
  const { base, sign } = splitUnit(unit);
  const out: string[] = [];
  // Vowel signs only change on a consonant (independent vowels have their own map entries).
  const isVowel = (b: string) => /[अ-औஅ-ஔ]/.test(b);
  if (!isVowel(base) && Array.from(sign).length <= 1) for (const s of signMap[sign] ?? []) out.push(base + s);
  for (const b of baseMap[base] ?? []) out.push(b + sign);
  return Array.from(new Set(out)).filter((x) => x !== unit);
}

/**
 * Extra tiles for a letter board: look-alikes of the word's own letters first (so the board teaches the hard
 * choice), then plain letters of the same script. Never a letter that is already in the word.
 */
export function distractorLetters(word: string, count: number, seed = hashText(word), lang?: string): string[] {
  if (count <= 0) return [];
  const script = scriptOf(word);
  const units = spellingLetters(word).map((u) => (script === 'latin' ? u.toLowerCase() : u));
  const inWord = new Set(units);
  const rnd = seededRandom(seed);
  const pool: string[] = [];
  const order = units.map((u) => ({ u, r: rnd() })).sort((a, b) => a.r - b.r).map((x) => x.u);
  const fits = plainFilter(lang);
  for (const u of order) for (const l of letterLookalikes(u, script)) if (fits(l) && !inWord.has(l) && !pool.includes(l)) pool.push(l);
  const out = pool.slice(0, Math.ceil(count / 2) + (count === 1 ? 0 : 1)).slice(0, count);
  const plain = script === 'other' ? [] : SCRIPT_LETTERS[script].filter((l) => !inWord.has(l) && !out.includes(l));
  while (out.length < count && plain.length > 0) out.push(plain.splice(Math.floor(rnd() * plain.length), 1)[0]);
  while (out.length < count && pool.length > out.length) {
    const next = pool.find((p) => !out.includes(p));
    if (!next) break;
    out.push(next);
  }
  return out;
}

/** English has no accents, so accented look-alikes are left out of English boards and options. */
function plainFilter(lang?: string): (s: string) => boolean {
  return lang === 'en' ? (s) => /^[\x00-\x7f]*$/.test(s) : () => true;
}

const DOUBLE_OK = /[bcdfglmnprstz]/;

/** English-only near misses: doubled or single letters, ie/ei, a dropped silent letter. */
function englishNearMisses(word: string): string[] {
  const w = word.toLowerCase();
  const out: string[] = [];
  for (let i = 1; i < w.length; i++) {
    if (w[i] === w[i - 1] && DOUBLE_OK.test(w[i])) out.push(w.slice(0, i) + w.slice(i + 1));
  }
  for (let i = 1; i < w.length - 1; i++) {
    if (DOUBLE_OK.test(w[i]) && w[i] !== w[i - 1] && w[i] !== w[i + 1] && /[aeiou]/.test(w[i - 1])) out.push(w.slice(0, i + 1) + w[i] + w.slice(i + 1));
  }
  if (w.includes('ie')) out.push(w.replace('ie', 'ei'));
  if (w.includes('ei')) out.push(w.replace('ei', 'ie'));
  if (/^(kn|wr|gn)/.test(w)) out.push(w.slice(1));
  if (w.includes('mb')) out.push(w.replace('mb', 'm'));
  if (w.endsWith('ful')) out.push(`${w}l`);
  if (w.endsWith('tion')) out.push(w.replace(/tion$/, 'sion'));
  if (w.endsWith('able')) out.push(w.replace(/able$/, 'ible'));
  if (w.endsWith('ible')) out.push(w.replace(/ible$/, 'able'));
  if (w.endsWith('ence')) out.push(w.replace(/ence$/, 'ance'));
  if (w.endsWith('ance')) out.push(w.replace(/ance$/, 'ence'));
  return out;
}

/**
 * Wrong spellings to show next to the right one in "pick the right spelling". `known` are real mistakes
 * people make (they come first); the rest swap one letter for a look-alike.
 */
export function wrongSpellings(word: string, count: number, known: readonly string[] = [], seed = hashText(word), lang?: string): string[] {
  const script = scriptOf(word);
  const rnd = seededRandom(seed);
  const target = word.normalize('NFC');
  const keep = (s: string) => s !== target && s.toLowerCase() !== target.toLowerCase();
  const out: string[] = [];
  const add = (s: string) => {
    const n = s.normalize('NFC');
    if (keep(n) && !out.includes(n)) out.push(n);
  };
  for (const k of known) add(k);
  const fits = plainFilter(lang);
  const shuffle = (xs: string[]) => xs.map((c) => ({ c, r: rnd() })).sort((a, b) => a.r - b.r).map((x) => x.c);
  // Rule-based English near misses read like real mistakes, so they come before single-letter swaps.
  const near = script === 'latin' && /^[a-z' -]+$/i.test(word) ? shuffle(englishNearMisses(word)) : [];
  const swaps: string[] = [];
  const units = spellingLetters(word);
  units.forEach((u, i) => {
    // Swapping the first letter makes an option that is easy to rule out, so later letters are used.
    if (i === 0 && units.length > 2) return;
    for (const l of letterLookalikes(u, script)) {
      const copy = [...units];
      copy[i] = l;
      swaps.push(copy.join(''));
    }
  });
  // Keep the case of the first letter (Wednesday stays capitalised in every option).
  const firstUpper = script === 'latin' && word[0] !== word[0].toLowerCase();
  for (const c of [...near, ...shuffle(swaps)]) if (fits(c)) add(firstUpper ? c[0].toUpperCase() + c.slice(1) : c);
  return out.slice(0, count);
}
