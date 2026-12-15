import type { ExerciseDraft, Level } from '../../types';
import { buildLevel, ex, lesson, place, unit, type LessonDraft, type UnitDraft } from '../en/builders';
import { take, withImage } from '../en/kids/helpers';
import { LOWER_STROKES, UPPER_STROKES } from '../en/kids/strokes';
import { ALPHABET, SOUNDS, type DeLetter, type DeSound } from './data';

/**
 * Foundations: every German learner starts here, adults included. The alphabet with German letter names, the
 * umlauts and ß, vowel teams, consonant teams, long and short vowels and the letters that change at the end of a word.
 * Kids get picture, tracing and listening games; teens and adults get short explanations and listening drills.
 */

const L = Object.fromEntries(ALPHABET.map((l) => [l.letter, l])) as Record<string, DeLetter>;
const S = Object.fromEntries(SOUNDS.map((s) => [s.grapheme, s])) as Record<string, DeSound>;
const LETTER_IMAGES = ALPHABET.map((l) => l.imageId);
const SOUND_IMAGES = SOUNDS.map((s) => s.imageId);

function picDistractors(own: string, pool: readonly string[], n: number, seed: number): string[] {
  return take(pool.filter((p) => p !== own), n, seed, [own]);
}

// ------------------------------------------------------------------ kids: letters (K1)

const KIDS_LETTER_UNITS: Array<{ title: string; description: string; imageId: string; pairs: Array<[string, string]> }> = [
  { title: 'Letters A to H', description: 'Meet a to h. Hear their German names and trace them.', imageId: 'apple', pairs: [['a', 'b'], ['c', 'd'], ['e', 'f'], ['g', 'h']] },
  { title: 'Letters I to P', description: 'Meet i to p. Hear their German names and trace them.', imageId: 'lion', pairs: [['i', 'j'], ['k', 'l'], ['m', 'n'], ['o', 'p']] },
  { title: 'Letters Q to Z', description: 'The last letters of the German alphabet, from q to z.', imageId: 'zebra', pairs: [['q', 'r'], ['s', 't'], ['u', 'v'], ['w', 'x'], ['y', 'z']] },
];

function trace(g: string, upper: boolean): ExerciseDraft {
  const letter = upper ? g.toUpperCase() : g;
  const strokes = (upper ? UPPER_STROKES[letter] : LOWER_STROKES[g])!;
  return ex.letterTrace(letter, [...strokes], L[g]!.word, L[g]!.imageId);
}

function kidsLetterLesson(pair: [string, string], n: number, taught: string[]): LessonDraft {
  const [a, b] = pair;
  const la = L[a]!;
  const lb = L[b]!;
  const ask = n % 2 === 0 ? a : b;
  const others = take(taught.filter((t) => t !== ask), 2, n, [ask]);
  const pick = place(ask, others.length >= 2 ? others : take(ALPHABET.map((x) => x.letter), 2, n + 3, [ask]), n % 3);
  const say = ask === a ? lb : la;
  return lesson(
    { title: `${a.toUpperCase()} and ${b.toUpperCase()}`, objectives: [`Say the German letters ${a} (${la.name}) and ${b} (${lb.name})`, `Trace ${a.toUpperCase()}${a} and ${b.toUpperCase()}${b}`], skill: 'phonics', words: [la.word, lb.word] },
    [
      ex.phonicsLearn(a),
      trace(a, true),
      trace(a, false),
      ex.pictureMatch(la.word, la.imageId, picDistractors(la.imageId, LETTER_IMAGES, 2, n), n % 3),
      ex.phonicsLearn(b),
      trace(b, true),
      trace(b, false),
      ex.listenTap(lb.word, lb.imageId, picDistractors(lb.imageId, LETTER_IMAGES, 2, n + 5), (n + 1) % 3),
      { ...ex.phonicsPick(ask, pick.list), explanation: `That letter is ${ask}. In German it is called "${L[ask]!.name}".` },
      ex.speakWord(say.word, { display: `${say.letter.toUpperCase()}${say.letter}  ${say.word}`, imageId: say.imageId, acceptAlso: [say.name] }),
    ],
  );
}

function kidsLetterReview(letters: string[], n: number): LessonDraft {
  const ex2: ExerciseDraft[] = [];
  letters.slice(0, 4).forEach((g, i) => {
    const opts = take(letters, 2, i + 1, [g]);
    ex2.push(ex.phonicsPick(g, place(g, opts, (i + n) % 3).list));
  });
  letters.slice(-4).forEach((g, i) => {
    const l = L[g]!;
    const pool = letters.map((x) => L[x]!.imageId);
    ex2.push(ex.listenTap(l.word, l.imageId, picDistractors(l.imageId, pool, 2, i + n), (i + n) % 3));
  });
  const s = L[letters[n % letters.length]!]!;
  ex2.push(ex.speakWord(s.word, { display: `${s.letter.toUpperCase()}${s.letter}  ${s.word}`, imageId: s.imageId, acceptAlso: [s.name] }));
  return lesson({ title: 'Letter party', objectives: ['Hear a letter and find it', 'Hear a word and find its picture'], skill: 'listening' }, ex2);
}

export function kidsLettersLevel(courseId: string): Level {
  const taught: string[] = [];
  let n = 0;
  const units: UnitDraft[] = KIDS_LETTER_UNITS.map((u) => {
    const lessons = u.pairs.map((p) => {
      taught.push(...p);
      return kidsLetterLesson(p, n++, [...taught]);
    });
    lessons.push(kidsLetterReview(u.pairs.flat(), n++));
    return unit({ title: u.title, description: u.description, objectives: [`Say the German names of ${u.pairs.flat().join(', ')}`, 'Trace each letter', 'Match each letter to a picture'], skills: ['phonics', 'listening', 'speaking'], imageId: u.imageId }, lessons);
  });
  return buildLevel(courseId, { code: 'K1', cefr: 'PRE_A1', title: 'Die Buchstaben', description: 'The German alphabet from A to Z: letter names, tracing and first picture words.', canDo: ['I can say the German alphabet', 'I can trace every letter', 'I can match a letter to a picture word'] }, units);
}

// ------------------------------------------------------------------ kids: sounds (K2)

const KIDS_SOUND_GROUPS: Array<{ unit: number; title: string; graphemes: string[] }> = [
  { unit: 0, title: 'ä, ö and ü', graphemes: ['ä', 'ö', 'ü'] },
  { unit: 0, title: 'ei, ie and eu', graphemes: ['ei', 'ie', 'eu'] },
  { unit: 0, title: 'au, sch and ch', graphemes: ['au', 'sch', 'ch'] },
  { unit: 1, title: 'sp, st and pf', graphemes: ['sp', 'st', 'pf'] },
];

function kidsSoundLesson(gs: string[], title: string, n: number): LessonDraft {
  const [a, b, c] = gs.map((g) => S[g]!);
  const all = SOUNDS.map((s) => s.grapheme);
  const pickA = place(a!.grapheme, take(all, 2, n * 3 + 1, gs), n % 3);
  const pickC = place(c!.grapheme, take(gs, 2, 0, [c!.grapheme]), (n + 1) % 3);
  return lesson({ title, objectives: [`Hear and say ${gs.join(', ')}`, 'Find each sound in a picture word'], skill: 'phonics', words: [a!.word, b!.word, c!.word] }, [
    ex.phonicsLearn(a!.grapheme),
    ex.listenTap(a!.word, a!.imageId, picDistractors(a!.imageId, SOUND_IMAGES, 2, n), n % 3),
    ex.phonicsLearn(b!.grapheme),
    ex.pictureMatch(b!.word, b!.imageId, picDistractors(b!.imageId, SOUND_IMAGES, 2, n + 4), (n + 1) % 3),
    ex.phonicsLearn(c!.grapheme),
    ex.listenTap(c!.word, c!.imageId, picDistractors(c!.imageId, SOUND_IMAGES, 2, n + 7), (n + 2) % 3),
    { ...ex.phonicsPick(a!.grapheme, pickA.list), explanation: `${a!.grapheme} as in ${a!.word}.` },
    { ...ex.phonicsPick(c!.grapheme, pickC.list), explanation: `${c!.grapheme} as in ${c!.word}.` },
    ex.speakWord(a!.word, { display: `${a!.grapheme}  ${a!.word}`, imageId: a!.imageId }),
    ex.speakWord(c!.word, { display: `${c!.grapheme}  ${c!.word}`, imageId: c!.imageId }),
  ]);
}

function kidsSpecialLetters(): LessonDraft {
  return lesson({ title: 'Funny letters: ß, w, v and z', objectives: ['Meet ß, the sharp s', 'Hear that w says v, v says f and z says ts'], skill: 'phonics', words: ['Fuß', 'Wal', 'Vogel', 'Zebra'] }, [
    withImage(ex.grammarNote('Funny letters', 'Some German letters make a surprise sound.\n\n- **ß** is a sharp s: **Fuß**.\n- **w** says *v*: **Wal**.\n- **v** says *f*: **Vogel**.\n- **z** says *ts*: **Zebra**.'), 'foot'),
    ex.phonicsLearn('ß'),
    ex.listenTap('Fuß', 'foot', ['hand', 'nose'], 1),
    ex.listenTap('Wal', 'whale', ['fish', 'duck'], 0),
    ex.listenTap('Vogel', 'bird', ['bee', 'owl'], 2),
    ex.listenTap('Zebra', 'zebra', ['horse', 'cow'], 1),
    ex.mcAnswer('What sound does w make in "Wal"?', 'v', ['w', 'f'], 0, 'W sounds like v in German.'),
    ex.mcAnswer('What sound does v make in "Vogel"?', 'f', ['v', 'w'], 2, 'V usually sounds like f in German.'),
    ex.speakWord('Fuß', { display: 'ß  Fuß', imageId: 'foot', acceptAlso: ['Fuss'] }),
    ex.speakWord('Wal', { display: 'Wal', imageId: 'whale' }),
  ]);
}

function kidsSoundsReview(): LessonDraft {
  const gs = ['ei', 'ie', 'au', 'sch', 'ü', 'st'];
  return lesson({ title: 'Sound party', objectives: ['Hear a sound and find its letters', 'Say six picture words'], skill: 'listening' }, [
    ...gs.slice(0, 4).map((g, i) => ex.phonicsPick(g, place(g, take(gs, 2, i + 1, [g]), i % 3).list)),
    ...gs.slice(2).map((g, i) => {
      const s = S[g]!;
      return ex.listenTap(s.word, s.imageId, picDistractors(s.imageId, SOUND_IMAGES, 2, i + 2), (i + 1) % 3);
    }),
    ex.speakWord(S.ei!.word, { display: `ei  ${S.ei!.word}`, imageId: S.ei!.imageId }),
  ]);
}

export function kidsSoundsLevel(courseId: string): Level {
  const lessonsByUnit: LessonDraft[][] = [[], []];
  KIDS_SOUND_GROUPS.forEach((g, i) => lessonsByUnit[g.unit]!.push(kidsSoundLesson(g.graphemes, g.title, i)));
  lessonsByUnit[1]!.push(kidsSpecialLetters(), kidsSoundsReview());
  return buildLevel(courseId, { code: 'K2', cefr: 'PRE_A1', title: 'Die Laute', description: 'Special German sounds: letters with dots, letter teams and the funny letters ß, w, v and z.', canDo: ['I can hear ä, ö and ü', 'I can read ei, ie, eu and au', 'I can say sch, sp and st'] }, [
    unit({ title: 'Dots and letter teams', description: 'ä, ö, ü and the letter teams ei, ie, eu, au, sch and ch.', objectives: ['Hear umlauts', 'Read letter teams'], skills: ['phonics', 'listening', 'speaking'], imageId: 'bear' }, lessonsByUnit[0]!),
    unit({ title: 'Tricky letters', description: 'sp, st, pf and the funny letters ß, w, v and z.', objectives: ['Say sp, st and pf', 'Know the funny letters'], skills: ['phonics', 'listening', 'speaking'], imageId: 'star' }, lessonsByUnit[1]!),
  ]);
}

// ------------------------------------------------------------------ teens and adults: sounds and letters

const PRO_ALPHABET_GROUPS: Array<{ title: string; letters: string }> = [
  { title: 'A to G', letters: 'abcdefg' },
  { title: 'H to N', letters: 'hijklmn' },
  { title: 'O to U', letters: 'opqrstu' },
  { title: 'V to Z', letters: 'vwxyz' },
];

/** Letters that are easy to confuse by ear in German, used as distractors. */
const CONFUSABLE: Record<string, string[]> = {
  a: ['e', 'o'], b: ['d', 'p'], c: ['z', 't'], d: ['b', 't'], e: ['a', 'i'], f: ['v', 's'], g: ['k', 'j'], h: ['a', 'k'],
  i: ['e', 'y'], j: ['g', 'y'], k: ['g', 'q'], l: ['n', 'r'], m: ['n', 'l'], n: ['m', 'l'], o: ['u', 'a'], p: ['b', 't'],
  q: ['k', 'u'], r: ['l', 'h'], s: ['f', 'z'], t: ['d', 'p'], u: ['o', 'i'], v: ['f', 'w'], w: ['v', 'b'], x: ['s', 'z'],
  y: ['i', 'j'], z: ['c', 's'],
};

function alphabetNote(letters: string[], adult: boolean): ExerciseDraft {
  const lines = letters.map((g) => `- **${g.toUpperCase()} ${g}** is called *${L[g]!.name}*. ${L[g]!.hint}`);
  const intro = adult
    ? 'German uses the same 26 letters as English, plus ä, ö, ü and ß. The names are different: learn them now, because Germans spell names, emails and streets out loud all the time.'
    : 'Same letters as English, different names. You will use them to spell names, usernames and words out loud.';
  return ex.grammarNote(`The alphabet: ${letters[0]!.toUpperCase()} to ${letters[letters.length - 1]!.toUpperCase()}`, `${intro}\n\n${lines.join('\n')}`);
}

function proAlphabetLesson(group: { title: string; letters: string }, n: number, adult: boolean): LessonDraft {
  const letters = group.letters.split('');
  const exercises: ExerciseDraft[] = [alphabetNote(letters, adult)];
  letters.forEach((g, i) => {
    exercises.push(ex.phonicsLearn(g));
    if (i % 2 === 0 || i === letters.length - 1) {
      const opts = CONFUSABLE[g]!;
      exercises.push({ ...ex.soundPick(g, place(g, opts, (i + n) % 3).list, 'Which letter do you hear?'), explanation: `${g.toUpperCase()} is called "${L[g]!.name}" in German.` });
    }
  });
  const named = letters[(n + 1) % letters.length]!;
  exercises.push(ex.mcAnswer(`Which letter is called "${L[named]!.name}" in German?`, named.toUpperCase(), CONFUSABLE[named]!.map((x) => x.toUpperCase()), n % 3));
  const spoken = L[letters[(n + 2) % letters.length]!]!;
  exercises.push(ex.speakWord(spoken.word, { display: spoken.word, imageId: spoken.imageId, translation: spoken.meaning }));
  exercises.push(ex.dictation(L[letters[(n + 3) % letters.length]!]!.word));
  return lesson({ title: `Letters ${group.title}`, objectives: [`Know the German names of ${letters.join(', ')}`, 'Recognise each letter by ear'], skill: 'phonics', words: letters.map((g) => L[g]!.word) }, exercises);
}

/** Spelled out with letter names, the way a German speaker spells on the phone. */
const SPELLINGS: Array<[string, string, string]> = [
  ['B-E-R-L-I-N', 'P-E-R-L-I-N', 'B-A-R-L-I-N'],
  ['A-N-N-A', 'A-N-N-E', 'E-N-N-A'],
  ['J-A-N', 'G-A-N', 'Y-A-N'],
  ['W-I-E-N', 'V-I-E-N', 'W-E-I-N'],
  ['K-U-R-Z', 'K-U-R-S', 'G-U-R-Z'],
  ['M-A-X', 'M-A-K-S', 'N-A-X'],
];

function proSpellingLesson(adult: boolean): LessonDraft {
  return lesson({ title: 'Spell it out loud', objectives: ['Follow a word spelled in German', 'Spell names and places'], skill: 'listening' }, [
    ex.grammarNote('Spelling in German', `${adult ? 'At a hotel desk or on the phone you will hear: *Wie schreibt man das?* (How do you write that?) or *Können Sie das buchstabieren?* (Can you spell that?).' : 'Friends will ask *Wie schreibt man das?* (How do you spell that?).'}\n\n- Say each letter by its German name: **B-E-R-L-I-N** is *be, e, er, el, i, en*.\n- Watch the pairs that trip English speakers: **e** (*e*) and **i** (*i*), **j** (*jott*) and **y** (*ypsilon*), **v** (*fau*) and **w** (*we*).\n- For the dotted letters say **a Umlaut**, **o Umlaut**, **u Umlaut**. ß is **Eszett**.`),
    ...SPELLINGS.map(([right, w1, w2], i) => ({ ...ex.soundPick(right, place(right, [w1, w2], i % 3).list, 'Which spelling do you hear?'), explanation: `You heard ${right}.` })),
    ex.mcAnswer('In German, which letter is called "i"?', 'I', ['E', 'Y'], 1, 'The German name of i sounds like English "ee".'),
    ex.mcAnswer('In German, which letter is called "we"?', 'W', ['V', 'B'], 0, 'W is "we" and V is "fau": the opposite of what English speakers expect.'),
    ex.mcAnswer('How do you say J in German?', 'jott', ['jay', 'ji'], 2),
  ]);
}

function proUmlautLesson(adult: boolean): LessonDraft {
  return lesson({ title: 'Umlauts and ß', objectives: ['Read ä, ö, ü and ß', 'Hear the difference between u and ü, o and ö'], skill: 'phonics', words: ['Bär', 'schön', 'Tür', 'Fuß'] }, [
    ex.grammarNote('Dots that change the sound', `${adult ? 'The two dots (Umlaut) are part of the spelling: they change the sound and often the meaning.' : 'The dots are not decoration: they change the sound and the meaning.'}\n\n- **ä** sounds like e in "bed": *Bär, Käse*.\n- **ö** is "ay" with rounded lips: *schön, hören*.\n- **ü** is "ee" with rounded lips: *grün, Tür*.\n- **ß** (Eszett) is a sharp s: *Fuß, groß*.\n\nNo dots on your keyboard? Type **ae, oe, ue** and **ss**: *Tuer, schoen, Fuss*. WordTrail accepts both.`),
    ex.phonicsLearn('ä'),
    ex.phonicsLearn('ö'),
    ex.phonicsLearn('ü'),
    ex.soundPick('schön', ['schon', 'schön', 'Schuh'], 'Which word do you hear?'),
    ex.soundPick('für', ['fuhr', 'für', 'vier'], 'Which word do you hear?'),
    ex.soundPick('Mütter', ['Mutter', 'Mütter', 'Mitte'], 'Which word do you hear?'),
    ex.mcAnswer('"schon" means "already". What does "schön" mean?', 'beautiful', ['already', 'shoe'], 1, 'The dots make a different word.'),
    ex.mcAnswer('Your keyboard has no ü. How do you type "Tür"?', 'Tuer', ['Tur', 'Tür'], 0),
    ex.phonicsLearn('ß'),
    ex.typeAnswer('Type the German for "big" (it has ß).', ['groß', 'gross']),
    ex.dictation('grün'),
    ex.speakWord('schön', { display: 'schön', translation: 'beautiful', acceptAlso: ['schoen'] }),
    ex.speakWord('Tür', { display: 'die Tür', translation: 'door', imageId: 'door', acceptAlso: ['Tuer', 'die Tür'] }),
  ]);
}

function proSoundLesson(title: string, gs: string[], drills: Array<[string, string[]]>, n: number): LessonDraft {
  const sounds = gs.map((g) => S[g]!);
  const note = sounds.map((s) => `- **${s.grapheme}**: ${s.hint}`).join('\n');
  const exercises: ExerciseDraft[] = [ex.grammarNote(title, `One sound, several letters. Read these as a team, not one letter at a time.\n\n${note}`)];
  sounds.forEach((s) => exercises.push(ex.phonicsLearn(s.grapheme)));
  drills.forEach(([word, options], i) => exercises.push({ ...ex.soundPick(word, place(word, options, (i + n) % 3).list, 'Which word do you hear?') }));
  const pickA = sounds[0]!;
  exercises.push({ ...ex.phonicsPick(pickA.grapheme, place(pickA.grapheme, gs.filter((g) => g !== pickA.grapheme).slice(0, 2), n % 2).list), explanation: `${pickA.grapheme} as in ${pickA.word}.` });
  const ask = sounds[1 % sounds.length]!;
  const answer = ask.examples[0]!;
  const pool = Array.from(new Set(SOUNDS.filter((s) => !gs.includes(s.grapheme)).map((s) => s.examples[0]!))).filter((x) => x !== answer && !x.toLowerCase().includes(ask.grapheme));
  exercises.push(ex.mcAnswer(`Which word has the same sound as "${ask.word}"?`, answer, take(pool, 2, n * 2), (n + 1) % 3));
  exercises.push(ex.dictation(sounds[sounds.length - 1]!.examples[1]!));
  exercises.push(ex.speakWord(sounds[0]!.word, { display: sounds[0]!.word, imageId: sounds[0]!.imageId, translation: sounds[0]!.meaning }));
  return lesson({ title, objectives: [`Read and say ${gs.join(', ')}`, 'Hear them in words'], skill: 'phonics', words: sounds.map((s) => s.word) }, exercises);
}

function proLongShortLesson(adult: boolean): LessonDraft {
  return lesson({ title: 'Long and short vowels', objectives: ['Hear long and short vowels', 'Know the spelling signs for each'], skill: 'phonics', words: ['Staat', 'Stadt', 'ihn', 'in'] }, [
    ex.grammarNote('Long or short?', `German vowels are long or short, and the length can change the word.\n\n- **Long**: a double vowel (*Tee, Boot*), an h after the vowel (*Uhr, ihn*), or ie (*Liebe*).\n- **Short**: a double consonant after the vowel (*Mitte, offen*), or two consonants (*Stadt, Hand*).\n\n*Staat* (state) has a long a; *Stadt* (city) has a short one.${adult ? '' : '\n\nTip: a long vowel takes twice as long to say.'}`),
    ex.soundPick('Staat', ['Staat', 'Stadt', 'satt'], 'Long or short? Which word do you hear?'),
    ex.soundPick('in', ['ihn', 'in', 'ein'], 'Which word do you hear?'),
    ex.soundPick('Miete', ['Mitte', 'Miete', 'Mütze'], 'Which word do you hear?'),
    ex.soundPick('offen', ['Ofen', 'offen', 'oft'], 'Which word do you hear?'),
    ex.mcAnswer('Which word has a long vowel?', 'Boot', ['Bett', 'Mitte'], 0, 'A double vowel (oo) means long.'),
    ex.mcAnswer('Which word has a short vowel?', 'Hand', ['Uhr', 'Tee'], 2, 'Two consonants after the vowel (nd) mean short.'),
    ex.dictation('der Tee'),
    ex.speakWord('Stadt', { display: 'die Stadt', translation: 'city', acceptAlso: ['die Stadt', 'Statt'] }),
    ex.speakWord('Uhr', { display: 'die Uhr', translation: 'clock', imageId: 'clock', acceptAlso: ['die Uhr'] }),
  ]);
}

function proWordEndsLesson(adult: boolean): LessonDraft {
  return lesson({ title: 'Word ends and capital letters', objectives: ['Hear b, d and g turn into p, t and k at the end', 'Write nouns with a capital letter'], skill: 'phonics', words: ['Hund', 'Tag', 'gelb'] }, [
    ex.grammarNote('Two habits of German', `- At the **end** of a word or syllable, **b, d, g** sound like **p, t, k**: *gelb* sounds like "gelp", *Hund* like "hunt", *Tag* like "tak". The spelling does not change.\n- **Every noun starts with a capital letter**, wherever it is in the sentence: *Ich habe einen Hund.* (I have a dog.)${adult ? ' This helps you spot the nouns when you read.' : ''}`),
    ex.mcAnswer('How does the d in "Hund" sound?', 't', ['d', 'silent'], 1, 'B, d and g sound like p, t and k at the end of a word.'),
    ex.mcAnswer('How does the g in "Tag" sound?', 'k', ['g', 'silent'], 0),
    ex.soundPick('Tag', ['Tag', 'Dach', 'Tanz'], 'Which word do you hear?'),
    ex.mcAnswer('Which sentence is written correctly?', 'Ich sehe einen Hund.', ['ich sehe einen hund.', 'Ich Sehe Einen Hund.'], 2, 'Only the first word and the noun Hund start with a capital.'),
    ex.mcAnswer('Which word must start with a capital letter?', 'Katze', ['klein', 'kommen'], 0, 'Katze is a noun. Klein (small) and kommen (to come) are not.'),
    ex.typeAnswer('Write "the dog" in German.', ['der Hund']),
    ex.dictation('gelb'),
    ex.speakWord('Hund', { display: 'der Hund', translation: 'dog', imageId: 'dog', acceptAlso: ['der Hund'] }),
    ex.speakWord('Tag', { display: 'der Tag', translation: 'day', acceptAlso: ['der Tag'] }),
  ]);
}

/** Teen (T1) or adult (G1) foundations level. */
export function proSoundsLevel(courseId: string, code: string, adult: boolean): Level {
  const alpha = PRO_ALPHABET_GROUPS.map((g, i) => proAlphabetLesson(g, i, adult));
  const vowels = proSoundLesson('Vowel teams: ei, ie, eu, au', ['ei', 'ie', 'eu', 'au'], [['Wein', ['Wien', 'wenn']], ['Lied', ['Leid', 'Lid']], ['heute', ['Hütte', 'Haut']], ['Baum', ['Bohne', 'Bein']]], 0);
  const cons = proSoundLesson('Letter teams: sch, ch, sp, st, pf', ['sch', 'ch', 'sp', 'st', 'pf'], [['Tisch', ['Tische', 'Tasche']], ['Buch', ['Bus', 'Busch']], ['Stern', ['gern', 'Stirn']], ['Pferd', ['fährt', 'Herd']]], 1);
  return buildLevel(courseId, { code, cefr: 'PRE_A1', title: adult ? 'Sounds and letters' : 'Sounds and spelling', description: 'Start at the very beginning: the German alphabet, umlauts and ß, letter teams, long and short vowels and capital nouns.', canDo: ['I can say and spell with the German alphabet', 'I can read ä, ö, ü, ß and letter teams aloud', 'I can hear long and short vowels'] }, [
    unit({ title: 'The German alphabet', description: 'The 26 letters and their German names.', objectives: ['Say every letter name', 'Recognise letters by ear'], skills: ['phonics', 'listening'], imageId: 'book' }, alpha),
    unit({ title: 'Spelling, umlauts and ß', description: 'Spell words out loud and read ä, ö, ü and ß.', objectives: ['Follow German spelling', 'Read umlauts'], skills: ['phonics', 'listening', 'speaking'], imageId: 'letter' }, [proSpellingLesson(adult), proUmlautLesson(adult)]),
    unit({ title: 'Letter teams', description: 'ei, ie, eu, au, sch, ch, sp, st and pf: several letters, one sound.', objectives: ['Read vowel teams', 'Read consonant teams'], skills: ['phonics', 'listening'], imageId: 'bee' }, [vowels, cons]),
    unit({ title: 'Long, short and word ends', description: 'Long and short vowels, b-d-g at the end of a word and capital nouns.', objectives: ['Hear vowel length', 'Write nouns with a capital'], skills: ['phonics', 'speaking'], imageId: 'clock' }, [proLongShortLesson(adult), proWordEndsLesson(adult)]),
  ]);
}
