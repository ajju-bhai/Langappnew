import type { PhonemeInfo } from '../../../types';

/**
 * Phonics table for en-kids: the 26 letters (sound, name, anchor word) and the digraphs sh, ch, th, ck.
 * `ipa` is the first sound of the anchor word (for x, the end sound of "fox"); `ttsSound` is what the device voice
 * is asked to say for the sound; `acceptAlso` lists what a speech recogniser may return for a child saying this
 * letter (the letter, its name, the sound spelled out, the anchor word).
 */
type Row = [
  grapheme: string,
  ipa: string,
  ttsSound: string,
  letterName: string,
  anchor: string,
  anchorImage: string,
  mouthHint: string,
  alsoHeard: string[],
];

const ROWS: Row[] = [
  ['s', 's', 'sss', 'ess', 'sun', 'sun', 'Teeth close together, push the air out: sss like a snake.', ['s', 'ess', 'sss', 'sun']],
  ['a', 'æ', 'aah', 'ay', 'apple', 'apple', 'Open your mouth wide: a, a, apple.', ['a', 'ay', 'aah', 'apple']],
  ['t', 't', 'tuh', 'tee', 'tiger', 'tiger', 'Tap the tip of your tongue behind your top teeth: t, t, t.', ['t', 'tee', 'tuh', 'tiger']],
  ['p', 'p', 'puh', 'pee', 'pig', 'pig', 'Press your lips together, then pop them open: p, p, p.', ['p', 'pee', 'puh', 'pig']],
  ['i', 'ɪ', 'ih', 'eye', 'insect', 'insect', 'Smile a little and say a short i: i, i, insect.', ['i', 'eye', 'ih', 'insect']],
  ['n', 'n', 'nnn', 'en', 'nest', 'nest', 'Tongue behind your top teeth, hum through your nose: nnn.', ['n', 'en', 'nnn', 'nest']],
  ['m', 'm', 'mmm', 'em', 'moon', 'moon', 'Lips together and hum: mmm like yummy food.', ['m', 'em', 'mmm', 'moon', 'mm']],
  ['d', 'd', 'duh', 'dee', 'dog', 'dog', 'Tap your tongue behind your top teeth and let your voice go: d, d, d.', ['d', 'dee', 'duh', 'dog']],
  ['g', 'ɡ', 'guh', 'gee', 'goat', 'goat', 'Say it from the back of your throat with your voice on: g, g, g.', ['g', 'gee', 'guh', 'goat']],
  ['o', 'ɒ', 'aw', 'oh', 'octopus', 'octopus', 'Make your mouth round like a hole: o, o, octopus.', ['o', 'oh', 'aw', 'octopus']],
  ['c', 'k', 'kuh', 'see', 'cat', 'cat', 'Back of your tongue goes up, then a quick puff: c says k, k, k.', ['c', 'see', 'k', 'kuh', 'cat']],
  ['k', 'k', 'kuh', 'kay', 'key', 'key', 'Back of your tongue goes up, then a quick puff: k, k, k.', ['k', 'kay', 'kuh', 'key']],
  ['e', 'ɛ', 'eh', 'ee', 'egg', 'egg', 'Open your mouth a little and smile: e, e, egg.', ['e', 'eh', 'egg']],
  ['u', 'ʌ', 'uh', 'you', 'umbrella', 'umbrella', 'Relax your mouth and say: u, u, umbrella.', ['u', 'you', 'uh', 'umbrella']],
  ['r', 'r', 'rrr', 'are', 'rabbit', 'rabbit', 'Curl your tongue back and growl: rrr like a lion.', ['r', 'are', 'rrr', 'rabbit']],
  ['h', 'h', 'huh', 'aitch', 'hat', 'hat', 'Breathe out softly like fogging a mirror: h, h, h.', ['h', 'aitch', 'huh', 'hat']],
  ['b', 'b', 'buh', 'bee', 'ball', 'ball', 'Press your lips together and pop them open with your voice: b, b, b.', ['b', 'bee', 'be', 'buh', 'ball']],
  ['f', 'f', 'fff', 'eff', 'fish', 'fish', 'Top teeth on your bottom lip and blow: fff.', ['f', 'eff', 'fff', 'fish']],
  ['l', 'l', 'lll', 'el', 'lion', 'lion', 'Tongue touches behind your top teeth: lll, lll, lion.', ['l', 'el', 'lll', 'lion']],
  ['j', 'dʒ', 'juh', 'jay', 'jam', 'jam', 'Tongue up, then let it go with your voice: j, j, jam.', ['j', 'jay', 'juh', 'jam']],
  ['v', 'v', 'vvv', 'vee', 'van', 'van', 'Top teeth on your bottom lip and buzz: vvv like a van engine.', ['v', 'vee', 'vvv', 'van']],
  ['w', 'w', 'wuh', 'double you', 'web', 'web', 'Make your lips small and round: w, w, web.', ['w', 'double you', 'double u', 'wuh', 'web']],
  ['x', 'ks', 'ks', 'ex', 'fox', 'fox', 'It says ks at the end of a word: ks, ks, fox.', ['x', 'ex', 'ks', 'ax', 'fox']],
  ['y', 'j', 'yuh', 'why', 'yarn', 'yarn', 'Smile and let your tongue slide up: y, y, yarn.', ['y', 'why', 'yuh', 'yarn']],
  ['z', 'z', 'zzz', 'zed', 'zebra', 'zebra', 'Teeth together and buzz like a bee: zzz.', ['z', 'zed', 'zee', 'zzz', 'zebra']],
  ['q', 'kw', 'kwuh', 'cue', 'queen', 'queen', 'Q always has u after it and says kw: kw, kw, queen.', ['q', 'cue', 'queue', 'kw', 'queen']],
  // Digraphs: two letters, one sound.
  ['sh', 'ʃ', 'shh', 'ess aitch', 'ship', 'ship', 'Round your lips and say shh, like "be quiet".', ['sh', 'shh', 'she', 'ship']],
  ['ch', 'tʃ', 'chuh', 'see aitch', 'chip', 'chip', 'Start with a tiny stop, then let the air out: ch, ch, chip.', ['ch', 'chuh', 'chip', 'check']],
  ['th', 'θ', 'thh', 'tee aitch', 'thumb', 'thumb', 'Put your tongue tip between your teeth and blow: th.', ['th', 'thh', 'thumb', 'think']],
  ['ck', 'k', 'kuh', 'see kay', 'duck', 'duck', 'Two letters, one sound at the end of a word: ck, ck, duck.', ['ck', 'kuh', 'duck', 'k']],
];

export const phonics: PhonemeInfo[] = ROWS.map(([grapheme, ipa, ttsSound, letterName, anchor, anchorImage, mouthHint, alsoHeard]) => ({
  grapheme,
  ipa,
  ttsSound,
  letterName,
  anchor,
  anchorImage,
  mouthHint,
  acceptAlso: Array.from(new Set([grapheme, ...alsoHeard])),
}));

/** The phonics rows by grapheme (used by the lesson generators). */
export const PHONICS_BY_GRAPHEME: Readonly<Record<string, PhonemeInfo>> = Object.fromEntries(phonics.map((p) => [p.grapheme, p]));
