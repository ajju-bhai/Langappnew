import type { ExerciseDraft, Level } from '../../types';
import { buildLevel, ex, lesson, place, unit, type LessonDraft, type UnitDraft } from '../en/builders';
import { take, withImage } from '../en/kids/helpers';
import { CONSONANTS, LETTERS, SOUNDS, VOWELS, type TaLetter, type TaSound } from './data';

/**
 * Foundations: every Tamil learner starts here, adults included. The 12 vowels (உயிர் எழுத்து), the 18 consonants
 * (மெய் எழுத்து), the vowel signs that make the joined letters (உயிர்மெய்), the pulli dot, and the sounds English does
 * not have (ழ, the curled ட ண ள, and the three l, n and r sounds).
 * Kids get picture and listening games; teens and adults get short explanations and listening drills.
 */

const L = Object.fromEntries(LETTERS.map((l) => [l.letter, l])) as Record<string, TaLetter>;
const S = Object.fromEntries(SOUNDS.map((s) => [s.grapheme, s])) as Record<string, TaSound>;
const LETTER_IMAGES = Array.from(new Set(LETTERS.map((l) => l.imageId)));
const SOUND_IMAGES = SOUNDS.map((s) => s.imageId);

function picDistractors(own: string, pool: readonly string[], n: number, seed: number): string[] {
  return take(pool, n, seed, [own]);
}

/**
 * Letters that are easy to confuse by ear. Never two letters most learners hear as the same sound (ண, ந and ன are
 * all "n"; ல and ள are both "l"; ர and ற are both "r"): those are taught side by side in "Reading words" instead.
 */
const CONFUSABLE: Record<string, [string, string]> = {
  அ: ['ஆ', 'ஐ'], ஆ: ['அ', 'ஓ'], இ: ['ஈ', 'எ'], ஈ: ['இ', 'ஏ'], உ: ['ஊ', 'ஒ'], ஊ: ['உ', 'ஓ'], எ: ['ஏ', 'இ'], ஏ: ['எ', 'ஈ'], ஐ: ['அ', 'ஏ'], ஒ: ['ஓ', 'உ'], ஓ: ['ஒ', 'ஊ'], ஔ: ['ஓ', 'அ'],
  க: ['ங', 'ச'], ங: ['ஞ', 'ம'], ச: ['ஞ', 'ய'], ஞ: ['ங', 'ய'], ட: ['த', 'ண'], ண: ['ம', 'ல'], த: ['ட', 'ப'], ந: ['ம', 'ல'], ப: ['வ', 'ம'], ம: ['ந', 'ப'],
  ய: ['வ', 'ச'], ர: ['ல', 'ழ'], ல: ['ழ', 'வ'], வ: ['ப', 'ய'], ழ: ['ல', 'ர'], ள: ['ழ', 'ர'], ற: ['ட', 'த'], ன: ['ம', 'ல'],
};

const wordFace = (l: TaLetter) => `${l.letter}  ${l.word}`;

/** Two confusable letters for `letter` that do not appear in `word`, so a "which letter" question has one answer. */
function lettersNotIn(letter: string, word: string, seed: number): string[] {
  const own = CONFUSABLE[letter]!.filter((c) => !word.includes(c));
  if (own.length >= 2) return own;
  const pool = LETTERS.map((l) => l.letter).filter((c) => c !== letter && !own.includes(c) && !word.includes(c) && L[c]!.roman !== L[letter]!.roman);
  return [...own, ...take(pool, 2 - own.length, seed)];
}

// ------------------------------------------------------------------ kids: letters (K1)

const KIDS_LETTER_UNITS: Array<{ title: string; description: string; imageId: string; groups: string[][] }> = [
  { title: 'உயிர்: the vowels', description: 'Meet அ, ஆ, இ, ஈ and the other vowels. Hear each one and find its picture.', imageId: 'mum', groups: [['அ', 'ஆ'], ['இ', 'ஈ'], ['உ', 'ஊ'], ['எ', 'ஏ', 'ஐ'], ['ஒ', 'ஓ', 'ஔ']] },
  { title: 'க to ண', description: 'The first consonants: க, ங, ச, ஞ, ட and ண.', imageId: 'ship', groups: [['க', 'ங'], ['ச', 'ஞ'], ['ட', 'ண']] },
  { title: 'த to ர', description: 'த, ந, ப, ம, ய and ர.', imageId: 'elephant', groups: [['த', 'ந'], ['ப', 'ம'], ['ய', 'ர']] },
  { title: 'ல to ன', description: 'The last consonants: ல, வ, ழ, ள, ற and ன.', imageId: 'rain', groups: [['ல', 'வ'], ['ழ', 'ள'], ['ற', 'ன']] },
];

function kidsLetterLesson(group: string[], n: number, taught: string[]): LessonDraft {
  const letters = group.map((g) => L[g]!);
  const exs: ExerciseDraft[] = [];
  letters.forEach((l, i) => {
    exs.push(ex.phonicsLearn(l.letter));
    if ((n + i) % 2 === 0) exs.push(ex.pictureMatch(l.word, l.imageId, picDistractors(l.imageId, LETTER_IMAGES, 2, n * 3 + i), (n + i) % 3));
    else exs.push(ex.listenTap(l.word, l.imageId, picDistractors(l.imageId, LETTER_IMAGES, 2, n * 3 + i + 5), (n + i) % 3));
  });
  // Pick the letter you hear: once against its partner (the hard one), once against letters from earlier lessons.
  letters.slice(0, 2).forEach((l, i) => {
    const same = (x: string) => L[x]!.roman === l.roman;
    const pool = (i === 0 ? group.filter((g) => g !== l.letter) : taught.filter((t) => !group.includes(t))).filter((x) => !same(x));
    const extra = CONFUSABLE[l.letter]!.filter((c) => !pool.includes(c) && !same(c));
    const others = take(pool.length >= 2 ? pool : [...pool, ...extra], 2, n + i, [l.letter]);
    exs.push({ ...ex.phonicsPick(l.letter, place(l.letter, others, (n + i) % 3).list), explanation: `That is ${l.letter} (${l.roman}), as in ${l.word}.` });
  });
  const say = letters[n % letters.length]!;
  exs.push(ex.speakWord(say.word, { display: wordFace(say), imageId: say.imageId, acceptAlso: [say.wordRoman] }));
  return lesson({ title: group.join(' and '), objectives: [`Hear and say ${group.join(', ')}`, 'Match each letter to a picture word'], skill: 'phonics', words: letters.map((l) => l.word) }, exs);
}

function kidsLetterReview(letters: string[], n: number): LessonDraft {
  const exs: ExerciseDraft[] = [];
  letters.slice(0, 4).forEach((g, i) => exs.push(ex.phonicsPick(g, place(g, take(letters, 2, i + 1, [g, ...letters.filter((x) => L[x]!.roman === L[g]!.roman)]), (i + n) % 3).list)));
  letters.slice(-4).forEach((g, i) => {
    const l = L[g]!;
    const pool = letters.map((x) => L[x]!.imageId);
    exs.push(ex.listenTap(l.word, l.imageId, picDistractors(l.imageId, pool, 2, i + n), (i + n) % 3));
  });
  const s = L[letters[n % letters.length]!]!;
  exs.push(ex.speakWord(s.word, { display: wordFace(s), imageId: s.imageId, acceptAlso: [s.wordRoman] }));
  return lesson({ title: 'Letter party', objectives: ['Hear a letter and find it', 'Hear a word and find its picture'], skill: 'listening' }, exs);
}

export function kidsLettersLevel(courseId: string): Level {
  const taught: string[] = [];
  let n = 0;
  const units: UnitDraft[] = KIDS_LETTER_UNITS.map((u) => {
    const lessons = u.groups.map((g) => {
      taught.push(...g);
      return kidsLetterLesson(g, n++, [...taught]);
    });
    lessons.push(kidsLetterReview(u.groups.flat(), n++));
    return unit({ title: u.title, description: u.description, objectives: [`Hear and say ${u.groups.flat().join(', ')}`, 'Match each letter to a picture word'], skills: ['phonics', 'listening', 'speaking'], imageId: u.imageId }, lessons);
  });
  return buildLevel(courseId, { code: 'K1', cefr: 'PRE_A1', title: 'எழுத்துகள்', description: 'The Tamil letters from அ to ன: 12 vowels, 18 consonants and first picture words.', canDo: ['I can say the Tamil vowels', 'I can say the Tamil consonants', 'I can match a letter to a picture word'] }, units);
}

// ------------------------------------------------------------------ kids: vowel signs (K2)

const KIDS_SIGN_GROUPS: Array<{ unit: number; title: string; graphemes: string[] }> = [
  { unit: 0, title: 'கா, கி, கீ', graphemes: ['கா', 'கி', 'கீ'] },
  { unit: 0, title: 'கு, கூ, கெ', graphemes: ['கு', 'கூ', 'கெ'] },
  { unit: 1, title: 'கே, கை, கொ', graphemes: ['கே', 'கை', 'கொ'] },
  { unit: 1, title: 'கோ, கௌ, க்', graphemes: ['கோ', 'கௌ', 'க்'] },
];

function kidsSignLesson(gs: string[], title: string, n: number): LessonDraft {
  const [a, b, c] = gs.map((g) => S[g]!);
  const all = SOUNDS.map((s) => s.grapheme);
  const pickA = place(a!.grapheme, take(all, 2, n * 3 + 1, gs), n % 3);
  const pickC = place(c!.grapheme, take(gs, 2, 0, [c!.grapheme]), (n + 1) % 3);
  return lesson({ title, objectives: [`Hear and say ${gs.join(', ')}`, 'Find each sign in a picture word'], skill: 'phonics', words: [a!.word, b!.word, c!.word] }, [
    ex.phonicsLearn(a!.grapheme),
    ex.listenTap(a!.word, a!.imageId, picDistractors(a!.imageId, SOUND_IMAGES, 2, n), n % 3),
    ex.phonicsLearn(b!.grapheme),
    ex.pictureMatch(b!.word, b!.imageId, picDistractors(b!.imageId, SOUND_IMAGES, 2, n + 4), (n + 1) % 3),
    ex.phonicsLearn(c!.grapheme),
    ex.listenTap(c!.word, c!.imageId, picDistractors(c!.imageId, SOUND_IMAGES, 2, n + 7), (n + 2) % 3),
    { ...ex.phonicsPick(a!.grapheme, pickA.list), explanation: `${a!.grapheme} as in ${a!.word}.` },
    { ...ex.phonicsPick(c!.grapheme, pickC.list), explanation: `${c!.grapheme} as in ${c!.word}.` },
    ex.speakWord(a!.word, { display: `${a!.grapheme}  ${a!.word}`, imageId: a!.imageId, acceptAlso: [a!.wordRoman] }),
    ex.speakWord(c!.word, { display: `${c!.grapheme}  ${c!.word}`, imageId: c!.imageId, acceptAlso: [c!.wordRoman] }),
  ]);
}

/** Little words a child can now read: letters plus signs and the pulli. */
const LITTLE_WORDS: Array<[string, string, string]> = [
  ['பால்', 'milk', 'paal'], ['மீன்', 'fish', 'meen'], ['கை', 'hand', 'kai'], ['பூ', 'flower', 'poo'], ['நாய்', 'dog', 'naay'], ['மரம்', 'tree', 'maram'],
];

function kidsLittleWords(): LessonDraft {
  const ids = LITTLE_WORDS.map(([, img]) => img);
  return lesson({ title: 'I can read!', objectives: ['Read little words with vowel signs', 'Hear a word and find its picture'], skill: 'reading', words: LITTLE_WORDS.map(([w]) => w) }, [
    withImage(ex.grammarNote('Letters and signs together', 'Put a letter and a sign together and you can read words!\n\n- **பா + ல் = பால்** (milk)\n- **மீ + ன் = மீன்** (fish)\n- **ம + ர + ம் = மரம்** (tree)\n\nThe dot on top (**்**) means: no "a" here.'), 'milk'),
    ...LITTLE_WORDS.map(([word, img], i) => ex.pictureMatch(word, img, take(ids, 2, i + 1, [img]), i % 3)),
    ex.speakWord('பால்', { display: 'பால்', imageId: 'milk', acceptAlso: ['paal'] }),
    ex.speakWord('மரம்', { display: 'மரம்', imageId: 'tree', acceptAlso: ['maram'] }),
  ]);
}

function kidsSignsReview(): LessonDraft {
  const gs = ['கா', 'கீ', 'கூ', 'கே', 'கோ', 'க்'];
  return lesson({ title: 'Sign party', objectives: ['Hear a sign and find it', 'Say six picture words'], skill: 'listening' }, [
    ...gs.slice(0, 4).map((g, i) => ex.phonicsPick(g, place(g, take(gs, 2, i + 1, [g]), i % 3).list)),
    ...gs.slice(2).map((g, i) => {
      const s = S[g]!;
      return ex.listenTap(s.word, s.imageId, picDistractors(s.imageId, SOUND_IMAGES, 2, i + 2), (i + 1) % 3);
    }),
    ex.speakWord(S['கோ']!.word, { display: `கோ  ${S['கோ']!.word}`, imageId: S['கோ']!.imageId, acceptAlso: [S['கோ']!.wordRoman] }),
  ]);
}

export function kidsSignsLevel(courseId: string): Level {
  const lessonsByUnit: LessonDraft[][] = [[], []];
  KIDS_SIGN_GROUPS.forEach((g, i) => lessonsByUnit[g.unit]!.push(kidsSignLesson(g.graphemes, g.title, i)));
  lessonsByUnit[0]!.push(kidsLittleWords());
  lessonsByUnit[1]!.push(kidsSignsReview());
  return buildLevel(courseId, { code: 'K2', cefr: 'PRE_A1', title: 'உயிர்மெய்', description: 'Vowel signs: the little marks that turn க into கா, கி, கீ, கு and more, and the dot that takes the a away.', canDo: ['I can hear கா, கி and கீ', 'I can read கே, கை and கோ', 'I can read little words like பால் and மீன்'] }, [
    unit({ title: 'First vowel signs', description: 'கா, கி, கீ, கு, கூ and கெ, and your first little words.', objectives: ['Hear vowel signs', 'Read little words'], skills: ['phonics', 'listening', 'speaking'], imageId: 'milk' }, lessonsByUnit[0]!),
    unit({ title: 'More signs', description: 'கே, கை, கொ, கோ, கௌ and the pulli dot.', objectives: ['Read more vowel signs', 'Read the dot'], skills: ['phonics', 'listening', 'speaking'], imageId: 'hen' }, lessonsByUnit[1]!),
  ]);
}

// ------------------------------------------------------------------ teens and adults: script and sounds

const PRO_LETTER_GROUPS: Array<{ title: string; letters: string[]; note: string }> = [
  { title: 'Vowels அ to ஈ', letters: ['அ', 'ஆ', 'இ', 'ஈ'], note: 'Tamil vowels come in short and long pairs. The long one is held about twice as long, and it changes the word: பல் (pal) is a tooth, பால் (paal) is milk.' },
  { title: 'Vowels உ to ஏ', letters: ['உ', 'ஊ', 'எ', 'ஏ'], note: 'Unlike Hindi, Tamil has a short and a long e (எ, ஏ) and a short and a long o (ஒ, ஓ). These vowel letters are used at the start of a word; after a consonant a vowel is written as a sign instead.' },
  { title: 'Vowels ஐ to ஔ', letters: ['ஐ', 'ஒ', 'ஓ', 'ஔ'], note: 'ஐ (ai) and ஔ (au) are the two double vowels. There is also one special letter, ஃ (aaytham), found in a handful of words like எஃகு (steel).' },
  { title: 'Hard letters: க ச ட த ப ற', letters: ['க', 'ச', 'ட', 'த', 'ப', 'ற'], note: 'These six are the hard letters (வல்லினம்). Tamil has no separate letters for g, j, d or b: the same letter is said hard at the start of a word or when doubled (கப்பல், kappal) and softer between vowels or after n or m (மகன் magan, பந்து pandhu).' },
  { title: 'Soft letters: ங ஞ ண ந ம ன', letters: ['ங', 'ஞ', 'ண', 'ந', 'ம', 'ன'], note: 'These six are the nasal letters (மெல்லினம்), one partner for each hard letter: ங with க, ஞ with ச, ண with ட, ந with த, ம with ப and ன with ற. That is why you see pairs like சங்கு, மஞ்சள், கண்டு, பந்து, கம்பு.' },
  { title: 'Middle letters: ய ர ல வ ழ ள', letters: ['ய', 'ர', 'ல', 'வ', 'ழ', 'ள'], note: 'The last six are the middle letters (இடையினம்). ழ is the famous Tamil sound: curl your tongue far back and say an r without touching the roof of your mouth, as in தமிழ் (Tamizh).' },
];

function letterNote(title: string, letters: string[], note: string, adult: boolean): ExerciseDraft {
  const lines = letters.map((g) => `- **${g}** (${L[g]!.roman}): ${L[g]!.hint} *${L[g]!.word}* (${L[g]!.wordRoman}) means ${L[g]!.meaning}.`);
  const intro = adult
    ? 'Tamil script is written left to right. It has 12 vowels and 18 consonants, and each consonant joins with each vowel to make 216 joined letters. You do not need to memorise them all: the vowel signs follow a pattern.'
    : 'Tamil has 12 vowels and 18 consonants. Learn them and the vowel signs, and you can read any word.';
  return ex.grammarNote(title, `${intro}\n\n${note}\n\n${lines.join('\n')}`);
}

function proLetterLesson(group: { title: string; letters: string[]; note: string }, n: number, adult: boolean): LessonDraft {
  const letters = group.letters;
  const exercises: ExerciseDraft[] = [letterNote(group.title, letters, group.note, adult)];
  letters.forEach((g, i) => {
    exercises.push(ex.phonicsLearn(g));
    if (i % 2 === 0 || i === letters.length - 1) {
      exercises.push({ ...ex.soundPick(g, place(g, CONFUSABLE[g]!, (i + n) % 3).list, 'Which letter do you hear?'), explanation: `That is ${g} (${L[g]!.roman}), as in ${L[g]!.word}.` });
    }
  });
  const named = L[letters[(n + 1) % letters.length]!]!;
  const starts = named.word.startsWith(named.letter);
  exercises.push(ex.mcAnswer(`Which letter ${starts ? 'starts' : 'do you see in'} "${named.word}" (${named.wordRoman}, ${named.meaning})?`, named.letter, lettersNotIn(named.letter, named.word, n), n % 3));
  const spoken = L[letters[(n + 2) % letters.length]!]!;
  exercises.push(ex.speakWord(spoken.word, { display: spoken.word, imageId: spoken.imageId, translation: spoken.meaning, acceptAlso: [spoken.wordRoman] }));
  const dict = L[letters[(n + 3) % letters.length]!]!;
  exercises.push(ex.dictation(dict.word, [dict.word, dict.wordRoman]));
  return lesson({ title: group.title, objectives: [`Read and say ${letters.join(', ')}`, 'Recognise each letter by ear'], skill: 'phonics', words: letters.map((g) => L[g]!.word) }, exercises);
}

function proSignLesson(title: string, gs: string[], drills: Array<[string, string[]]>, n: number): LessonDraft {
  const sounds = gs.map((g) => S[g]!);
  const note = sounds.map((s) => `- **${s.grapheme}** (${s.roman}): ${s.hint}`).join('\n');
  const exercises: ExerciseDraft[] = [ex.grammarNote(title, `After a consonant, a vowel is written as a sign on the letter. The joined letter is called உயிர்மெய் (vowel and consonant). Here each sign is shown on க.\n\n${note}`)];
  sounds.forEach((s) => exercises.push(ex.phonicsLearn(s.grapheme)));
  drills.forEach(([word, options], i) => exercises.push(ex.soundPick(word, place(word, options, (i + n) % 3).list, 'Which do you hear?')));
  const first = sounds[0]!;
  exercises.push({ ...ex.phonicsPick(first.grapheme, place(first.grapheme, gs.filter((g) => g !== first.grapheme).slice(0, 2), n % 2).list), explanation: `${first.grapheme} as in ${first.word}.` });
  const ask = sounds[1 % sounds.length]!;
  const answer = ask.examples[0]!;
  const pool = SOUNDS.filter((s) => !gs.includes(s.grapheme)).map((s) => s.examples[0]!).filter((x) => x !== answer && !x.includes(ask.sign));
  exercises.push(ex.mcAnswer(`Which word has the same sign as "${ask.word}" (${ask.wordRoman})?`, answer, take(pool, 2, n * 2), (n + 1) % 3));
  const last = sounds[sounds.length - 1]!;
  exercises.push(ex.dictation(last.word, [last.word, last.wordRoman]));
  exercises.push(ex.speakWord(first.word, { display: first.word, imageId: first.imageId, translation: first.meaning, acceptAlso: [first.wordRoman] }));
  return lesson({ title, objectives: [`Read and say ${gs.join(', ')}`, 'Hear them in words'], skill: 'phonics', words: sounds.map((s) => s.word) }, exercises);
}

function proPulliLesson(adult: boolean): LessonDraft {
  return lesson({ title: 'The dot and double letters', objectives: ['Read the pulli', 'Hear how hard letters soften'], skill: 'phonics', words: ['கப்பல்', 'மகன்', 'படம்'] }, [
    ex.grammarNote('The pulli and the soft sounds', `- Every consonant carries a short **a**: **க** is *ka*. The dot on top, the **pulli** (**்**), takes it away: **க்** is just *k*. Words that end in a consonant always show it: **மரம்** (maram, tree).\n- Two consonants with no vowel between them are written with a pulli on the first: **கப்பல்** (kappal, ship). Double letters are held a little longer.\n- The hard letters soften inside a word. **க** between vowels sounds like g or h (**மகன்**, magan, son); **ட** like d (**படம்**, padam, picture); **த** like the th in "this" (**இதயம்**, idhayam); **ப** like b after ம (**கம்பு**).${adult ? '\n\nThis is why one Tamil word can be spelled several ways in English letters. Read the Tamil and you will always know.' : ''}`),
    ex.mcAnswer('How do you read "மரம்" (tree)?', 'maram', ['marama', 'mram'], 0, 'The dot on the last ம means no vowel after it.'),
    ex.mcAnswer('What does the dot on top of க் mean?', 'no vowel after the letter', ['a long vowel', 'a nasal sound'], 1),
    ex.mcAnswer('How do you read "மகன்" (son)?', 'magan', ['makkan', 'maakan'], 2, 'க between two vowels softens to g.'),
    ex.mcAnswer('In "கப்பல்" (ship), the ப is...', 'doubled, so said hard and a little longer', ['silent', 'said like b'], 0),
    ex.soundPick('படம்', ['படம்', 'பட்டம்', 'பதம்'], 'Which do you hear?'),
    ex.soundPick('கப்பல்', ['கபல்', 'கப்பல்', 'கம்பல்'], 'Which do you hear?'),
    ex.typeAnswer('Write "tree" in Tamil (or in English letters).', ['மரம்', 'maram']),
    ex.dictation('கப்பல்', ['கப்பல்', 'kappal']),
    ex.speakWord('மகன்', { display: 'மகன்', translation: 'son', acceptAlso: ['magan', 'makan'] }),
  ]);
}

function proThreeSoundsLesson(adult: boolean): LessonDraft {
  return lesson({ title: 'Three l, three n, two r', objectives: ['Hear ல, ள and ழ', 'Know the three n letters and the two r letters'], skill: 'phonics', words: ['வலி', 'வழி', 'கறி'] }, [
    ex.grammarNote('Sounds that look alike in English letters', `Tamil splits sounds that English keeps together, and they make different words:\n\n- **ல** (tongue behind the teeth), **ள** (tongue curled back) and **ழ** (tongue curled far back, not touching): **வலி** (vali, pain), **வளி** (vali, air), **வழி** (vazhi, way).\n- **ந**, **ன** and **ண** are all "n". **ந** mostly starts words, **ன** ends them, **ண** is curled back: **மனம்** (manam, mind), **மணம்** (manam, fragrance).\n- **ர** is a light tap, **ற** a strong trill: **கரி** (kari, charcoal), **கறி** (kari, curry).${adult ? '\n\nMany Tamil speakers blur ல, ள and ழ in fast speech, but the spelling never changes.' : '\n\nIt feels odd at first. Exaggerate the curl.'}`),
    ex.soundPick('வழி', ['வலி', 'வழி', 'வளி'], 'Which do you hear? Listen for the curled zh.'),
    ex.soundPick('தமிழ்', ['தமிழ்', 'தமில்', 'தமிள்'], 'Which do you hear?'),
    ex.soundPick('கறி', ['கறி', 'கரி', 'கடி'], 'Which do you hear?'),
    ex.mcAnswer('Which letter is the famous "zh" sound?', 'ழ', ['ள', 'ல'], 1),
    ex.mcAnswer('Which "n" usually ends a word?', 'ன', ['ந', 'ம'], 0),
    ex.mcAnswer('"மழை" (rain) has which l sound?', 'ழ, tongue curled far back', ['ல, tongue behind the teeth', 'ள, tongue curled back and touching'], 2),
    ex.typeAnswer('Write "Tamil" in Tamil (or in English letters).', ['தமிழ்', 'tamizh', 'tamil', 'thamizh']),
    ex.dictation('வழி', ['வழி', 'vazhi', 'vali']),
    ex.speakWord('தமிழ்', { display: 'தமிழ்', translation: 'Tamil', acceptAlso: ['tamizh', 'tamil', 'thamizh'] }),
    ex.speakWord('மழை', { display: 'மழை', translation: 'rain', imageId: 'rain', acceptAlso: ['mazhai', 'malai'] }),
  ]);
}

function proGranthaLesson(adult: boolean): LessonDraft {
  return lesson({ title: 'Borrowed letters: ஜ ஷ ஸ ஹ', objectives: ['Read the four borrowed letters', 'Read borrowed words'], skill: 'reading', words: ['ரோஜா', 'ஜன்னல்', 'ஹோட்டல்'] }, [
    ex.grammarNote('Grantha letters', `A few extra letters, the **grantha** letters, are used for words borrowed from Sanskrit, English and other languages:\n\n- **ஜ** (ja): **ரோஜா** (rojaa, rose), **ஜன்னல்** (jannal, window)\n- **ஷ** (sha): **ஷர்ட்** (shart, shirt)\n- **ஸ** (sa): **ஸ்கூல்** (skool, school)\n- **ஹ** (ha): **ஹோட்டல்** (hottal, hotel)\n\nThey take the same vowel signs as the other letters.${adult ? ' You will see them on signs, menus and in names.' : ''}`),
    ex.mcAnswer('Which letter says "ja"?', 'ஜ', ['ஷ', 'ஹ'], 0),
    ex.mcAnswer('How do you read "ரோஜா" (rose)?', 'rojaa', ['rosa', 'raja'], 1),
    ex.mcAnswer('"ஹோட்டல்" means...', 'hotel', ['hospital', 'shirt'], 2),
    ex.mcAnswer('Which word is borrowed from English?', 'ஸ்கூல்', ['பள்ளி', 'மரம்'], 0, 'ஸ்கூல் is the English "school"; பள்ளி is the Tamil word.'),
    ex.soundPick('ஜன்னல்', ['ஜன்னல்', 'சன்னல்', 'ஷன்னல்'], 'Which do you hear?'),
    ex.typeAnswer('Write "rose" in Tamil (or in English letters).', ['ரோஜா', 'roja', 'rojaa']),
    ex.dictation('ஹோட்டல்', ['ஹோட்டல்', 'hotel', 'hottal', 'hottel']),
    ex.speakWord('ரோஜா', { display: 'ரோஜா', translation: 'rose', imageId: 'flower', acceptAlso: ['roja', 'rojaa'] }),
  ]);
}

/** Teen (T1) or adult (H1) foundations level. */
export function proScriptLevel(courseId: string, code: string, adult: boolean): Level {
  const lessons = PRO_LETTER_GROUPS.map((g, i) => proLetterLesson(g, i, adult));
  const signs = [
    proSignLesson('Vowel signs: கா, கி, கீ, கு, கூ', ['கா', 'கி', 'கீ', 'கு', 'கூ'], [['கீ', ['கி', 'கா']], ['கூ', ['கு', 'கோ']], ['பால்', ['பல்', 'பாலை']], ['மீன்', ['மின்', 'மான்']]], 0),
    proSignLesson('Vowel signs: கெ, கே, கை', ['கெ', 'கே', 'கை'], [['கே', ['கெ', 'கை']], ['பெண்', ['பேன்', 'பண்']], ['கை', ['கே', 'கா']]], 1),
    proSignLesson('Vowel signs: கொ, கோ, கௌ and the dot', ['கொ', 'கோ', 'கௌ', 'க்'], [['கோ', ['கொ', 'கூ']], ['கொடி', ['கோடி', 'கடி']], ['போ', ['பொ', 'பூ']]], 2),
  ];
  return buildLevel(courseId, { code, cefr: 'PRE_A1', title: adult ? 'Script and sounds' : 'Letters and sounds', description: 'Start at the very beginning: the Tamil vowels and consonants, the vowel signs, the pulli dot, and the sounds English does not have.', canDo: ['I can read and say every Tamil letter', 'I can read vowel signs on any letter', 'I can hear ல, ள and ழ'] }, [
    unit({ title: 'உயிர்: vowels', description: 'The 12 vowel letters, short and long.', objectives: ['Say every vowel', 'Hear short and long vowels'], skills: ['phonics', 'listening'], imageId: 'mum' }, lessons.slice(0, 3)),
    unit({ title: 'மெய்: consonants', description: 'The 18 consonants: hard, soft and middle letters.', objectives: ['Say every consonant', 'Recognise them by ear'], skills: ['phonics', 'listening'], imageId: 'ship' }, lessons.slice(3)),
    unit({ title: 'உயிர்மெய்: vowel signs', description: 'How vowels are written after a consonant, and the pulli dot.', objectives: ['Read every vowel sign', 'Hear short and long signs'], skills: ['phonics', 'listening', 'speaking'], imageId: 'hand' }, signs),
    unit({ title: 'Reading words', description: 'Double letters and soft sounds, the three l sounds, and borrowed letters.', objectives: ['Read words aloud', 'Hear the sounds English does not have'], skills: ['phonics', 'speaking'], imageId: 'book' }, [proPulliLesson(adult), proThreeSoundsLesson(adult), proGranthaLesson(adult)]),
  ]);
}

export { VOWELS, CONSONANTS };
