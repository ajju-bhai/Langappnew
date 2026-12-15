import type { ExerciseDraft, Level } from '../../types';
import { buildLevel, ex, lesson, place, unit, type LessonDraft, type UnitDraft } from '../en/builders';
import { take, withImage } from '../en/kids/helpers';
import { CONSONANTS, LETTERS, SOUNDS, VOWELS, type HiLetter, type HiSound } from './data';

/**
 * Foundations: every Hindi learner starts here, adults included. The Devanagari vowels (स्वर) and consonants
 * (व्यंजन), the vowel signs (मात्रा), the hidden "a", joined letters and the sounds English does not have
 * (breathy letters and letters said with the tongue curled back).
 * Kids get picture and listening games; teens and adults get short explanations and listening drills.
 */

const L = Object.fromEntries(LETTERS.map((l) => [l.letter, l])) as Record<string, HiLetter>;
const S = Object.fromEntries(SOUNDS.map((s) => [s.grapheme, s])) as Record<string, HiSound>;
const LETTER_IMAGES = Array.from(new Set(LETTERS.map((l) => l.imageId)));
const SOUND_IMAGES = SOUNDS.map((s) => s.imageId);

function picDistractors(own: string, pool: readonly string[], n: number, seed: number): string[] {
  return take(pool, n, seed, [own]);
}

/** Letters that are easy to confuse by ear (never two letters that sound the same, like श and ष). */
const CONFUSABLE: Record<string, [string, string]> = {
  अ: ['आ', 'ओ'], आ: ['अ', 'औ'], इ: ['ई', 'ए'], ई: ['इ', 'ऐ'], उ: ['ऊ', 'ओ'], ऊ: ['उ', 'औ'], ऋ: ['र', 'इ'], ए: ['ऐ', 'इ'], ऐ: ['ए', 'अ'], ओ: ['औ', 'उ'], औ: ['ओ', 'आ'], अं: ['अ', 'आ'],
  क: ['ख', 'ग'], ख: ['क', 'घ'], ग: ['घ', 'क'], घ: ['ग', 'ख'], ङ: ['न', 'ग'], च: ['छ', 'ज'], छ: ['च', 'झ'], ज: ['झ', 'च'], झ: ['ज', 'छ'], ञ: ['न', 'य'],
  ट: ['त', 'ठ'], ठ: ['थ', 'ट'], ड: ['द', 'ढ'], ढ: ['ध', 'ड'], ण: ['ड', 'म'], त: ['ट', 'थ'], थ: ['ठ', 'त'], द: ['ड', 'ध'], ध: ['ढ', 'द'], न: ['म', 'ल'],
  प: ['फ', 'ब'], फ: ['प', 'भ'], ब: ['भ', 'व'], भ: ['ब', 'फ'], म: ['न', 'ब'], य: ['ज', 'व'], र: ['ल', 'ड'], ल: ['र', 'न'], व: ['ब', 'य'],
  श: ['स', 'ह'], ष: ['स', 'छ'], स: ['श', 'ह'], ह: ['अ', 'ख'], क्ष: ['छ', 'ख'], त्र: ['ट', 'र'], ज्ञ: ['ज', 'ग'],
};

const wordFace = (l: HiLetter) => `${l.letter}  ${l.word}`;

// ------------------------------------------------------------------ kids: letters (K1)

const KIDS_LETTER_UNITS: Array<{ title: string; description: string; imageId: string; groups: string[][] }> = [
  { title: 'स्वर: the vowels', description: 'Meet अ, आ, इ, ई and the other vowels. Hear each one and find its picture.', imageId: 'mango', groups: [['अ', 'आ'], ['इ', 'ई'], ['उ', 'ऊ'], ['ए', 'ऐ'], ['ओ', 'औ'], ['ऋ', 'अं']] },
  { title: 'क to ञ', description: 'The first consonants: क, ख, ग, घ, ङ, च, छ, ज, झ and ञ.', imageId: 'turtle', groups: [['क', 'ख'], ['ग', 'घ'], ['च', 'छ'], ['ज', 'झ'], ['ङ', 'ञ']] },
  { title: 'ट to न', description: 'ट, ठ, ड, ढ, ण and त, थ, द, ध, न.', imageId: 'tomato', groups: [['ट', 'ठ'], ['ड', 'ढ'], ['त', 'थ'], ['द', 'ध'], ['ण', 'न']] },
  { title: 'प to व', description: 'प, फ, ब, भ, म and य, र, ल, व.', imageId: 'flower', groups: [['प', 'फ'], ['ब', 'भ'], ['म', 'य'], ['र', 'ल', 'व']] },
  { title: 'श to ज्ञ', description: 'The last letters: श, ष, स, ह and the joined letters क्ष, त्र and ज्ञ.', imageId: 'lion', groups: [['श', 'ष'], ['स', 'ह'], ['क्ष', 'त्र', 'ज्ञ']] },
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
    const pool = i === 0 ? group.filter((g) => g !== l.letter && L[g]!.roman !== l.roman) : taught.filter((t) => !group.includes(t));
    const others = take(pool.length >= 2 ? pool : [...pool, ...CONFUSABLE[l.letter]!.filter((c) => !pool.includes(c))], 2, n + i, [l.letter]);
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
  return buildLevel(courseId, { code: 'K1', cefr: 'PRE_A1', title: 'अक्षर', description: 'The Hindi letters from अ to ज्ञ: vowels, consonants and first picture words.', canDo: ['I can say the Hindi vowels', 'I can say the Hindi consonants', 'I can match a letter to a picture word'] }, units);
}

// ------------------------------------------------------------------ kids: vowel signs (K2)

const KIDS_SIGN_GROUPS: Array<{ unit: number; title: string; graphemes: string[] }> = [
  { unit: 0, title: 'का, कि, की', graphemes: ['का', 'कि', 'की'] },
  { unit: 0, title: 'कु, कू, के', graphemes: ['कु', 'कू', 'के'] },
  { unit: 1, title: 'कै, को, कौ', graphemes: ['कै', 'को', 'कौ'] },
  { unit: 1, title: 'कं, कँ, ड़', graphemes: ['कं', 'कँ', 'ड़'] },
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

/** Little words a child can now read: letters plus signs. */
const LITTLE_WORDS: Array<[string, string, string]> = [
  ['घर', 'house', 'ghar'], ['आम', 'mango', 'aam'], ['नाव', 'boat', 'naav'], ['केला', 'banana', 'kela'], ['मोर', 'peacock', 'mor'], ['जूता', 'shoe', 'joota'],
];

function kidsLittleWords(): LessonDraft {
  const ids = LITTLE_WORDS.map(([, img]) => img);
  return lesson({ title: 'I can read!', objectives: ['Read little words with vowel signs', 'Hear a word and find its picture'], skill: 'reading', words: LITTLE_WORDS.map(([w]) => w) }, [
    withImage(ex.grammarNote('Letters and signs together', 'Put a letter and a sign together and you can read words!\n\n- **घ + र = घर** (house)\n- **आ + म = आम** (mango)\n- **क + े + ल + ा = केला** (banana)'), 'house'),
    ...LITTLE_WORDS.map(([word, img], i) => ex.pictureMatch(word, img, take(ids, 2, i + 1, [img]), i % 3)),
    ex.speakWord('घर', { display: 'घर', imageId: 'house', acceptAlso: ['ghar'] }),
    ex.speakWord('केला', { display: 'केला', imageId: 'banana', acceptAlso: ['kela'] }),
  ]);
}

function kidsSignsReview(): LessonDraft {
  const gs = ['का', 'की', 'कू', 'के', 'को', 'कं'];
  return lesson({ title: 'Sign party', objectives: ['Hear a sign and find it', 'Say six picture words'], skill: 'listening' }, [
    ...gs.slice(0, 4).map((g, i) => ex.phonicsPick(g, place(g, take(gs, 2, i + 1, [g]), i % 3).list)),
    ...gs.slice(2).map((g, i) => {
      const s = S[g]!;
      return ex.listenTap(s.word, s.imageId, picDistractors(s.imageId, SOUND_IMAGES, 2, i + 2), (i + 1) % 3);
    }),
    ex.speakWord(S['को']!.word, { display: `को  ${S['को']!.word}`, imageId: S['को']!.imageId, acceptAlso: [S['को']!.wordRoman] }),
  ]);
}

export function kidsSignsLevel(courseId: string): Level {
  const lessonsByUnit: LessonDraft[][] = [[], []];
  KIDS_SIGN_GROUPS.forEach((g, i) => lessonsByUnit[g.unit]!.push(kidsSignLesson(g.graphemes, g.title, i)));
  lessonsByUnit[0]!.push(kidsLittleWords());
  lessonsByUnit[1]!.push(kidsSignsReview());
  return buildLevel(courseId, { code: 'K2', cefr: 'PRE_A1', title: 'मात्राएँ', description: 'Vowel signs: the little marks that turn क into का, कि, की, कु and more.', canDo: ['I can hear का, कि and की', 'I can read के, को and कौ', 'I can read little words like घर and केला'] }, [
    unit({ title: 'First vowel signs', description: 'का, कि, की, कु, कू and के, and your first little words.', objectives: ['Hear vowel signs', 'Read little words'], skills: ['phonics', 'listening', 'speaking'], imageId: 'banana' }, lessonsByUnit[0]!),
    unit({ title: 'More signs', description: 'कै, को, कौ, the dot, the moon and dot, and ड़.', objectives: ['Read more vowel signs', 'Say nose sounds'], skills: ['phonics', 'listening', 'speaking'], imageId: 'peacock' }, lessonsByUnit[1]!),
  ]);
}

// ------------------------------------------------------------------ teens and adults: script and sounds

const PRO_LETTER_GROUPS: Array<{ title: string; letters: string[]; note: string }> = [
  { title: 'Vowels अ to ई', letters: ['अ', 'आ', 'इ', 'ई'], note: 'Hindi vowels come in short and long pairs. The long one is held about twice as long, and it can change the word.' },
  { title: 'Vowels उ to ए', letters: ['उ', 'ऊ', 'ऋ', 'ए'], note: 'These vowel letters are used at the start of a word or after another vowel. After a consonant, a vowel is written as a sign (matra) instead.' },
  { title: 'Vowels ऐ to अं', letters: ['ऐ', 'ओ', 'औ', 'अं'], note: 'Hindi ए and ओ are pure sounds with no glide at the end, unlike English "day" and "go".' },
  { title: 'क ख ग घ ङ', letters: ['क', 'ख', 'ग', 'घ', 'ङ'], note: 'Consonants are grouped by where your mouth makes them. This row comes from the back of the mouth. Each row runs: plain, breathy, voiced, voiced and breathy, nasal.' },
  { title: 'च छ ज झ ञ', letters: ['च', 'छ', 'ज', 'झ', 'ञ'], note: 'This row is made with the middle of the tongue against the roof of the mouth.' },
  { title: 'ट ठ ड ढ ण', letters: ['ट', 'ठ', 'ड', 'ढ', 'ण'], note: 'This row is said with the tongue curled back (retroflex). English t and d are close, but curl further back.' },
  { title: 'त थ द ध न', letters: ['त', 'थ', 'द', 'ध', 'न'], note: 'This row is said with the tongue on the back of the top teeth (dental). त and ट are different letters and make different words.' },
  { title: 'प फ ब भ म', letters: ['प', 'फ', 'ब', 'भ', 'म'], note: 'This row is made with the lips.' },
  { title: 'य र ल व', letters: ['य', 'र', 'ल', 'व'], note: 'Four smooth sounds. र is a quick tap, never the English r.' },
  { title: 'श ष स ह and joined letters', letters: ['श', 'ष', 'स', 'ह', 'क्ष', 'त्र', 'ज्ञ'], note: 'श and ष are both said "sh" by most people. क्ष, त्र and ज्ञ are joined letters that get their own place at the end of the alphabet.' },
];

function letterNote(title: string, letters: string[], note: string, adult: boolean): ExerciseDraft {
  const lines = letters.map((g) => `- **${g}** (${L[g]!.roman}): ${L[g]!.hint} *${L[g]!.word}* (${L[g]!.wordRoman}) means ${L[g]!.meaning}.`);
  const intro = adult ? 'Devanagari is written left to right and hangs from a line on top (the shirorekha). Each letter is one sound, so once you know the letters you can read any word aloud.' : 'Devanagari hangs from a line on top. Each letter is one sound, so once you know them you can read any word.';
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
  exercises.push(ex.mcAnswer(`Which letter starts "${named.word}" (${named.wordRoman}, ${named.meaning})?`, named.letter, CONFUSABLE[named.letter]!, n % 3));
  const spoken = L[letters[(n + 2) % letters.length]!]!;
  exercises.push(ex.speakWord(spoken.word, { display: spoken.word, imageId: spoken.imageId, translation: spoken.meaning, acceptAlso: [spoken.wordRoman] }));
  const dict = L[letters[(n + 3) % letters.length]!]!;
  exercises.push(ex.dictation(dict.word, [dict.word, dict.wordRoman]));
  return lesson({ title: group.title, objectives: [`Read and say ${letters.join(', ')}`, 'Recognise each letter by ear'], skill: 'phonics', words: letters.map((g) => L[g]!.word) }, exercises);
}

function proSignLesson(title: string, gs: string[], drills: Array<[string, string[]]>, n: number): LessonDraft {
  const sounds = gs.map((g) => S[g]!);
  const note = sounds.map((s) => `- **${s.grapheme}** (${s.roman}): ${s.hint}`).join('\n');
  const exercises: ExerciseDraft[] = [ex.grammarNote(title, `After a consonant, a vowel is written as a sign (matra) around the letter. Here each sign is shown on क.\n\n${note}`)];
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

function proHiddenALesson(adult: boolean): LessonDraft {
  return lesson({ title: 'The hidden a', objectives: ['Know the "a" inside every consonant', 'Know when it is not said'], skill: 'phonics', words: ['कमल', 'घर', 'नमक'] }, [
    ex.grammarNote('The hidden a', `Every consonant carries a short **a**: **क** is *ka*, **म** is *ma*.\n\n- A matra replaces it: **कि** is *ki*, not *kai*.\n- At the **end** of a word it is not said: **घर** is *ghar*, **कमल** is *kamal*.\n- In longer words the middle a often drops too: **समझना** is *samajhna*.\n- To show a letter with no vowel at all, add a small slash below (halant): **क्**.${adult ? '\n\nThis is the biggest reading trap for beginners: read the last letter without its a.' : ''}`),
    ex.mcAnswer('How do you read "घर" (house)?', 'ghar', ['ghara', 'gher'], 0, 'The final a is not said.'),
    ex.mcAnswer('How do you read "कमल" (lotus)?', 'kamal', ['kamala', 'kml'], 1),
    ex.mcAnswer('How do you read "नमक" (salt)?', 'namak', ['namaka', 'nmak'], 2),
    ex.mcAnswer('What does the small slash under क् mean?', 'no vowel after the letter', ['a long vowel', 'a nasal sound'], 0),
    ex.soundPick('घर', ['घर', 'घार', 'घेर'], 'Which do you hear?'),
    ex.soundPick('कमल', ['कमाल', 'कमल', 'कोमल'], 'Which do you hear?'),
    ex.typeAnswer('Write "house" in Hindi (or in English letters).', ['घर', 'ghar']),
    ex.dictation('नमक', ['नमक', 'namak']),
    ex.speakWord('कमल', { display: 'कमल', translation: 'lotus', acceptAlso: ['kamal'] }),
  ]);
}

function proJoinedLesson(adult: boolean): LessonDraft {
  return lesson({ title: 'Joined letters', objectives: ['Read half letters', 'Read common joined letters'], skill: 'phonics', words: ['स्कूल', 'प्यार', 'क्या'] }, [
    ex.grammarNote('Joined letters (संयुक्त अक्षर)', `When two consonants meet with no vowel between them, the first one is written as a **half letter** and joined to the next.\n\n- **स् + क = स्क**: **स्कूल** (school)\n- **प् + य = प्य**: **प्यार** (love)\n- **क् + य = क्य**: **क्या** (what)\n- **र** joins in a special way: on top as a hook (**धर्म**, dharma) or below as a slant (**प्रेम**, prem).${adult ? '\n\nYou already know three joined letters from the alphabet: क्ष, त्र and ज्ञ.' : ''}`),
    ex.mcAnswer('Which word means "school"?', 'स्कूल', ['सकूल', 'सूकल'], 0),
    ex.mcAnswer('How do you read "क्या" (what)?', 'kyaa', ['kayaa', 'kiyaa'], 2),
    ex.mcAnswer('How do you read "प्यार" (love)?', 'pyaar', ['payaar', 'pyar-a'], 1),
    ex.mcAnswer('In "प्रेम", the slant under प is...', 'र', ['ल', 'व'], 0, 'र under a letter is written as a little slant: प्र is pra.'),
    ex.soundPick('प्यार', ['पयार', 'प्यार', 'पार'], 'Which do you hear?'),
    ex.soundPick('स्कूल', ['स्कूल', 'सकूल', 'कूल'], 'Which do you hear?'),
    ex.typeAnswer('Write "what" in Hindi (or in English letters).', ['क्या', 'kya', 'kyaa']),
    ex.dictation('प्रेम', ['प्रेम', 'prem']),
    ex.speakWord('क्या', { display: 'क्या', translation: 'what', acceptAlso: ['kya', 'kyaa'] }),
  ]);
}

function proBreathLesson(adult: boolean): LessonDraft {
  return lesson({ title: 'Breath and tongue', objectives: ['Hear breathy and plain letters', 'Hear curled ट and dental त'], skill: 'phonics', words: ['काल', 'खाल', 'टाल', 'ताल'] }, [
    ex.grammarNote('Two sounds English does not split', `- **Breathy or plain**: क (ka) and ख (kha) are different letters. Hold a paper in front of your mouth: it moves for ख, not for क. Same for ग/घ, च/छ, ज/झ, प/फ, ब/भ.\n- **Curled or dental**: ट and ड are said with the tongue curled back; त and द with the tongue on the teeth.\n\nThey make different words: **काल** (time) and **खाल** (skin); **टाल** (postpone) and **ताल** (rhythm).${adult ? '' : '\n\nIt feels odd at first. Exaggerate it.'}`),
    ex.soundPick('खाल', ['काल', 'खाल', 'गाल'], 'Which do you hear?'),
    ex.soundPick('ताल', ['टाल', 'ताल', 'थाल'], 'Which do you hear?'),
    ex.soundPick('भालू', ['बालू', 'भालू', 'पालू'], 'Which do you hear?'),
    ex.soundPick('डाल', ['डाल', 'दाल', 'ढाल'], 'Which do you hear?'),
    ex.mcAnswer('Which letter has a puff of air?', 'ख', ['क', 'ग'], 1),
    ex.mcAnswer('Which letter is said with the tongue curled back?', 'ट', ['त', 'थ'], 0),
    ex.mcAnswer('"दाल" (lentils) starts with...', 'द, tongue on the teeth', ['ड, tongue curled back', 'ध, breathy'], 2),
    ex.dictation('दाल', ['दाल', 'daal', 'dal']),
    ex.speakWord('भालू', { display: 'भालू', translation: 'bear', imageId: 'bear', acceptAlso: ['bhaalu', 'bhalu'] }),
    ex.speakWord('टमाटर', { display: 'टमाटर', translation: 'tomato', imageId: 'tomato', acceptAlso: ['tamatar', 'tamaatar'] }),
  ]);
}

/** Teen (T1) or adult (H1) foundations level. */
export function proScriptLevel(courseId: string, code: string, adult: boolean): Level {
  const lessons = PRO_LETTER_GROUPS.map((g, i) => proLetterLesson(g, i, adult));
  const signs = [
    proSignLesson('Vowel signs: का, कि, की, कु, कू', ['का', 'कि', 'की', 'कु', 'कू'], [['की', ['कि', 'का']], ['कू', ['कु', 'को']], ['दिन', ['दीन', 'दान']], ['सुना', ['सूना', 'सोना']]], 0),
    proSignLesson('Vowel signs: के, कै, को, कौ', ['के', 'कै', 'को', 'कौ'], [['कै', ['के', 'की']], ['कौ', ['को', 'कू']], ['मेल', ['मैल', 'माल']], ['बोल', ['बाल', 'बेल']]], 1),
    proSignLesson('Nose sounds and ड़', ['कं', 'कँ', 'ड़'], [['हँस', ['हंस', 'हस']], ['लड़का', ['लटका', 'लड़की']], ['माँ', ['मा', 'मैं']]], 2),
  ];
  return buildLevel(courseId, { code, cefr: 'PRE_A1', title: adult ? 'Script and sounds' : 'Letters and sounds', description: 'Start at the very beginning: Devanagari vowels and consonants, vowel signs, the hidden a, joined letters and the sounds English does not have.', canDo: ['I can read and say every Devanagari letter', 'I can read vowel signs on any letter', 'I can hear breathy and curled letters'] }, [
    unit({ title: 'स्वर: vowels', description: 'The 12 vowel letters, short and long.', objectives: ['Say every vowel', 'Hear short and long vowels'], skills: ['phonics', 'listening'], imageId: 'mango' }, lessons.slice(0, 3)),
    unit({ title: 'व्यंजन: consonants 1', description: 'The rows क, च and ट.', objectives: ['Say the first three rows', 'Recognise them by ear'], skills: ['phonics', 'listening'], imageId: 'turtle' }, lessons.slice(3, 6)),
    unit({ title: 'व्यंजन: consonants 2', description: 'The rows त and प, then य र ल व, श ष स ह and the joined letters.', objectives: ['Say the rest of the consonants', 'Recognise them by ear'], skills: ['phonics', 'listening'], imageId: 'lion' }, lessons.slice(6)),
    unit({ title: 'मात्रा: vowel signs', description: 'How vowels are written after a consonant.', objectives: ['Read every vowel sign', 'Hear short and long signs'], skills: ['phonics', 'listening', 'speaking'], imageId: 'banana' }, signs),
    unit({ title: 'Reading words', description: 'The hidden a, joined letters, and breathy and curled sounds.', objectives: ['Read words aloud', 'Hear the sounds English does not have'], skills: ['phonics', 'speaking'], imageId: 'book' }, [proHiddenALesson(adult), proJoinedLesson(adult), proBreathLesson(adult)]),
  ]);
}

export { VOWELS, CONSONANTS };
