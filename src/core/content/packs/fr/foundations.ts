import type { ExerciseDraft, Level } from '../../types';
import { buildLevel, ex, lesson, place, unit, type LessonDraft, type UnitDraft } from '../en/builders';
import { take, withImage } from '../en/kids/helpers';
import { LOWER_STROKES, UPPER_STROKES } from '../en/kids/strokes';
import { ALPHABET, SOUNDS, type FrLetter, type FrSound } from './data';

/**
 * Foundations: every French learner starts here, adults included. The alphabet with French letter names, the
 * accents, vowel teams, nasal vowels, letter teams, silent letters, liaison and elision.
 * Kids get picture, tracing and listening games; teens and adults get short explanations and listening drills.
 */

const L = Object.fromEntries(ALPHABET.map((l) => [l.letter, l])) as Record<string, FrLetter>;
const S = Object.fromEntries(SOUNDS.map((s) => [s.grapheme, s])) as Record<string, FrSound>;
const cap = (g: string) => g.charAt(0).toUpperCase() + g.slice(1);
const LETTER_IMAGES = ALPHABET.map((l) => l.imageId);
const SOUND_IMAGES = SOUNDS.map((s) => s.imageId);

function picDistractors(own: string, pool: readonly string[], n: number, seed: number): string[] {
  return take(pool, n, seed, [own]);
}

// ------------------------------------------------------------------ kids: letters (K1)

const KIDS_LETTER_UNITS: Array<{ title: string; description: string; imageId: string; pairs: Array<[string, string]> }> = [
  { title: 'Letters A to G', description: 'Meet a, b, c, d, e, f and g. Hear their French names and trace them.', imageId: 'plane', pairs: [['a', 'b'], ['c', 'd'], ['e', 'f'], ['g', 'h']] },
  { title: 'Letters I to O', description: 'Meet i, j, k, l, m, n and o. Hear their French names and trace them.', imageId: 'lion', pairs: [['i', 'j'], ['k', 'l'], ['m', 'n'], ['o', 'p']] },
  { title: 'Letters Q to Z', description: 'The last letters of the French alphabet, from q to z.', imageId: 'zebra', pairs: [['q', 'r'], ['s', 't'], ['u', 'v'], ['w', 'x'], ['y', 'z']] },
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
    { title: `${a.toUpperCase()} and ${b.toUpperCase()}`, objectives: [`Say the French letters ${a} (${la.name}) and ${b} (${lb.name})`, `Trace ${a.toUpperCase()}${a} and ${b.toUpperCase()}${b}`], skill: 'phonics', words: [la.word, lb.word] },
    [
      ex.phonicsLearn(a),
      trace(a, true),
      trace(a, false),
      ex.pictureMatch(la.word, la.imageId, picDistractors(la.imageId, LETTER_IMAGES, 2, n), n % 3),
      ex.phonicsLearn(b),
      trace(b, true),
      trace(b, false),
      ex.listenTap(lb.word, lb.imageId, picDistractors(lb.imageId, LETTER_IMAGES, 2, n + 5), (n + 1) % 3),
      { ...ex.phonicsPick(ask, pick.list), explanation: `That letter is ${ask}. In French it is called "${L[ask]!.name}".` },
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
    return unit({ title: u.title, description: u.description, objectives: [`Say the French names of ${u.pairs.flat().join(', ')}`, 'Trace each letter', 'Match each letter to a picture'], skills: ['phonics', 'listening', 'speaking'], imageId: u.imageId }, lessons);
  });
  return buildLevel(courseId, { code: 'K1', cefr: 'PRE_A1', title: 'Les lettres', description: 'The French alphabet from A to Z: letter names, tracing and first picture words.', canDo: ['I can say the French alphabet', 'I can trace every letter', 'I can match a letter to a picture word'] }, units);
}

// ------------------------------------------------------------------ kids: sounds (K2)

const KIDS_SOUND_GROUPS: Array<{ unit: number; title: string; graphemes: string[] }> = [
  { unit: 0, title: 'é, è and ç', graphemes: ['é', 'è', 'ç'] },
  { unit: 0, title: 'ou, oi and au', graphemes: ['ou', 'oi', 'au'] },
  { unit: 0, title: 'eau, ai and eu', graphemes: ['eau', 'ai', 'eu'] },
  { unit: 1, title: 'an, on and in', graphemes: ['an', 'on', 'in'] },
  { unit: 1, title: 'ch, gn and ill', graphemes: ['ch', 'gn', 'ill'] },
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

function kidsQuietLetters(): LessonDraft {
  return lesson({ title: 'Shh! Quiet letters', objectives: ['Know that some French letters stay quiet', 'Hear the h in hibou stay silent'], skill: 'phonics', words: ['hibou', 'souris', 'lait'] }, [
    withImage(ex.grammarNote('Quiet letters', "Some French letters do not make a sound.\n\n- **h** is always quiet: **hibou** says *ibou*.\n- Letters at the **end** of a word are often quiet: **souris**, **lait**, **petit**."), 'owl'),
    ex.listenTap('hibou', 'owl', ['bird', 'fish'], 1),
    ex.listenTap('souris', 'mouse', ['cat', 'rabbit'], 0),
    ex.listenTap('lait', 'milk', ['water', 'juice'], 2),
    ex.mcAnswer('Which letter is quiet in "hibou"?', 'h', ['i', 'b'], 0, 'H never makes a sound in French.'),
    ex.mcAnswer('Which letter is quiet in "lait"?', 't', ['l', 'a'], 2, 'The t at the end stays quiet.'),
    ex.speakWord('hibou', { display: 'hibou', imageId: 'owl', acceptAlso: ['ibou'] }),
    ex.speakWord('souris', { display: 'souris', imageId: 'mouse' }),
  ]);
}

function kidsSoundsReview(): LessonDraft {
  const gs = ['ou', 'oi', 'an', 'on', 'é', 'ch'];
  return lesson({ title: 'Sound party', objectives: ['Hear a sound and find its letters', 'Say six picture words'], skill: 'listening' }, [
    ...gs.slice(0, 4).map((g, i) => ex.phonicsPick(g, place(g, take(gs, 2, i + 1, [g]), i % 3).list)),
    ...gs.slice(2).map((g, i) => {
      const s = S[g]!;
      return ex.listenTap(s.word, s.imageId, picDistractors(s.imageId, SOUND_IMAGES, 2, i + 2), (i + 1) % 3);
    }),
    ex.speakWord(S.oi!.word, { display: `oi  ${S.oi!.word}`, imageId: S.oi!.imageId }),
  ]);
}

export function kidsSoundsLevel(courseId: string): Level {
  const lessonsByUnit: LessonDraft[][] = [[], []];
  KIDS_SOUND_GROUPS.forEach((g, i) => lessonsByUnit[g.unit]!.push(kidsSoundLesson(g.graphemes, g.title, i)));
  lessonsByUnit[1]!.push(kidsQuietLetters(), kidsSoundsReview());
  return buildLevel(courseId, { code: 'K2', cefr: 'PRE_A1', title: 'Les sons', description: 'Special French sounds: letters with accents, letter teams and sounds you make through your nose.', canDo: ['I can hear é, è and ç', 'I can read ou, oi, au and eau', 'I can say an, on and in'] }, [
    unit({ title: 'Accents and letter teams', description: 'é, è, ç and the vowel teams ou, oi, au, eau, ai and eu.', objectives: ['Hear accents', 'Read vowel teams'], skills: ['phonics', 'listening', 'speaking'], imageId: 'star' }, lessonsByUnit[0]!),
    unit({ title: 'Nose sounds and quiet letters', description: 'an, on, in, ch, gn and ill, and the letters French keeps quiet.', objectives: ['Say nasal sounds', 'Know quiet letters'], skills: ['phonics', 'listening', 'speaking'], imageId: 'elephant' }, lessonsByUnit[1]!),
  ]);
}

// ------------------------------------------------------------------ teens and adults: sounds and letters

const PRO_ALPHABET_GROUPS: Array<{ title: string; letters: string }> = [
  { title: 'A to G', letters: 'abcdefg' },
  { title: 'H to N', letters: 'hijklmn' },
  { title: 'O to U', letters: 'opqrstu' },
  { title: 'V to Z', letters: 'vwxyz' },
];

/** Letters that are easy to confuse by ear, used as distractors. */
const CONFUSABLE: Record<string, string[]> = {
  a: ['e', 'i'], b: ['d', 'p'], c: ['s', 't'], d: ['b', 't'], e: ['a', 'i'], f: ['s', 'l'], g: ['j', 'k'], h: ['a', 'x'],
  i: ['e', 'y'], j: ['g', 'i'], k: ['q', 'c'], l: ['n', 'r'], m: ['n', 'l'], n: ['m', 'l'], o: ['u', 'a'], p: ['b', 't'],
  q: ['k', 'u'], r: ['l', 'h'], s: ['f', 'c'], t: ['d', 'p'], u: ['o', 'i'], v: ['b', 'w'], w: ['v', 'y'], x: ['s', 'h'],
  y: ['i', 'j'], z: ['s', 'c'],
};

function alphabetNote(letters: string[], adult: boolean): ExerciseDraft {
  const lines = letters.map((g) => `- **${g.toUpperCase()} ${g}** is called *${L[g]!.name}*. ${L[g]!.hint}`);
  const intro = adult
    ? 'French uses the same 26 letters as English, but the names and many sounds are different. Learn the names now: you will need them to spell your name, an email address or a street.'
    : 'Same letters as English, different names. You will use them to spell names, usernames and words out loud.';
  return ex.grammarNote(`The alphabet: ${letters[0]!.toUpperCase()} to ${letters[letters.length - 1]!.toUpperCase()}`, `${intro}\n\n${lines.join('\n')}`);
}

function proAlphabetLesson(group: { title: string; letters: string }, n: number, adult: boolean): LessonDraft {
  const letters = group.letters.split('');
  const exercises: ExerciseDraft[] = [alphabetNote(letters, adult)];
  // Meet every letter on its own card, then pick it out by ear (every other letter, so the lesson stays short).
  letters.forEach((g, i) => {
    exercises.push(ex.phonicsLearn(g));
    if (i % 2 === 0 || i === letters.length - 1) {
      const opts = CONFUSABLE[g]!;
      exercises.push({ ...ex.soundPick(g, place(g, opts, (i + n) % 3).list, 'Which letter do you hear?'), explanation: `${g.toUpperCase()} is called "${L[g]!.name}" in French.` });
    }
  });
  const named = letters[(n + 1) % letters.length]!;
  exercises.push(ex.mcAnswer(`Which letter is called "${L[named]!.name}" in French?`, named.toUpperCase(), CONFUSABLE[named]!.map((x) => x.toUpperCase()), n % 3));
  const spoken = L[letters[(n + 2) % letters.length]!]!;
  exercises.push(ex.speakWord(spoken.word, { display: spoken.word, imageId: spoken.imageId, translation: spoken.meaning }));
  exercises.push(ex.dictation(L[letters[(n + 3) % letters.length]!]!.word));
  return lesson({ title: `Letters ${group.title}`, objectives: [`Know the French names of ${letters.join(', ')}`, 'Recognise each letter by ear'], skill: 'phonics', words: letters.map((g) => L[g]!.word) }, exercises);
}

/** Spelled out with letter names, the way a French speaker spells on the phone. */
const SPELLINGS: Array<[string, string, string]> = [
  ['P-A-R-I-S', 'B-A-R-I-S', 'P-A-L-I-S'],
  ['M-A-R-I-E', 'M-A-R-I-A', 'N-A-R-I-E'],
  ['L-Y-O-N', 'L-I-O-N', 'L-Y-O-M'],
  ['J-U-L-E-S', 'G-U-L-E-S', 'J-O-L-E-S'],
  ['H-U-G-O', 'U-G-O', 'H-U-J-O'],
  ['W-A-G-O-N', 'V-A-G-O-N', 'W-A-J-O-N'],
];

function proSpellingLesson(adult: boolean): LessonDraft {
  return lesson({ title: 'Spell it out loud', objectives: ['Follow a word spelled in French', 'Spell names and places'], skill: 'listening' }, [
    ex.grammarNote('Spelling in French', `${adult ? 'At a hotel desk or on the phone you will be asked: *Comment ça s\'écrit ?* (How is that spelled?).' : 'Friends will ask *Ça s\'écrit comment ?* (How do you spell it?).'}\n\n- Say each letter by its French name: **P-A-R-I-S** is *pé, a, erre, i, esse*.\n- Watch the pairs that trip English speakers: **e** (*e*) and **i** (*i*), **g** (*gé*) and **j** (*ji*).\n- For an accent, add its name: **é** is *e accent aigu*.`),
    ...SPELLINGS.map(([right, w1, w2], i) => ({ ...ex.soundPick(right, place(right, [w1, w2], i % 3).list, 'Which spelling do you hear?'), explanation: `You heard ${right}.` })),
    ex.mcAnswer('In French, which letter is called "i"?', 'I', ['E', 'Y'], 1, 'The French name of i sounds like English "ee".'),
    ex.mcAnswer('In French, which letter is called "ji"?', 'J', ['G', 'I'], 0, 'J is "ji" and G is "gé": the opposite of what English speakers expect.'),
    ex.mcAnswer('How do you say W in French?', 'double vé', ['double u', 'vé'], 2),
  ]);
}

function proAccentsLesson(adult: boolean): LessonDraft {
  return lesson({ title: 'Accents', objectives: ['Read é, è, ê, à and ç', 'Hear the difference between é and è'], skill: 'phonics', words: ['été', 'mère', 'garçon'] }, [
    ex.grammarNote('Five marks to know', `${adult ? 'Accents are part of the spelling. They change the sound (é, è) or keep two words apart (a, à).' : 'Accents are not decoration: they change the sound or the meaning.'}\n\n- **é** (accent aigu): a closed *ay* sound. *été, café*.\n- **è** and **ê**: an open *e* like in "bed". *mère, fête*.\n- **à**, **ù**: same sound as a and u, different word. *à Paris* (in Paris), *il a* (he has).\n- **ç** (cédille): c that sounds like s. *garçon, ça*.\n- **ë, ï** (tréma): say the two vowels apart. *Noël, naïf*.`),
    ex.phonicsLearn('é'),
    ex.phonicsLearn('è'),
    ex.soundPick('été', ['été', 'tête', 'tôt'], 'Which word do you hear?'),
    ex.soundPick('mère', ['mare', 'mère', 'mur'], 'Which word do you hear?'),
    ex.mcAnswer('Which accent makes c sound like s?', 'ç (cédille)', ['é (accent aigu)', 'è (accent grave)'], 1),
    ex.mcAnswer('"à" and "a" sound the same. What does "à" mean?', 'to / at / in', ['has', 'the'], 0, '"Il a" means he has. "À Paris" means in Paris.'),
    ex.phonicsLearn('ç'),
    ex.typeAnswer('Type the French for "coffee" (with its accent).', ['café']),
    ex.dictation('garçon'),
    ex.speakWord('été', { display: 'été', translation: 'summer', acceptAlso: ['ete'] }),
    ex.speakWord('mère', { display: 'mère', translation: 'mother', imageId: 'mum' }),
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
  const pool = Array.from(new Set(SOUNDS.filter((s) => !gs.includes(s.grapheme)).map((s) => s.examples[0]!))).filter((x) => x !== answer && !x.includes(ask.grapheme));
  exercises.push(ex.mcAnswer(`Which word has the same sound as "${ask.word}"?`, answer, take(pool, 2, n * 2), (n + 1) % 3));
  exercises.push(ex.dictation(sounds[sounds.length - 1]!.examples[1]!));
  exercises.push(ex.speakWord(sounds[0]!.word, { display: sounds[0]!.word, imageId: sounds[0]!.imageId, translation: sounds[0]!.meaning }));
  return lesson({ title, objectives: [`Read and say ${gs.join(', ')}`, 'Hear them in words'], skill: 'phonics', words: sounds.map((s) => s.word) }, exercises);
}

function proSilentLesson(adult: boolean): LessonDraft {
  return lesson({ title: 'Silent letters', objectives: ['Know which final letters are silent', 'Leave the h silent'], skill: 'phonics', words: ['petit', 'grand', 'Paris'] }, [
    ex.grammarNote('Letters you do not say', `French spelling keeps letters it no longer pronounces.\n\n- Final **e**, **s**, **t**, **d**, **x**, **z** are usually silent: *petit, grand, Paris, deux, nez*.\n- Final **c**, **r**, **f**, **l** are often said (think "CaReFuL"): *sac, bonjour, neuf, avril*. But *-er* verbs end in an *é* sound: *parler*.\n- **h** is always silent: *hôtel* sounds like *ôtel*.\n- The plural **-ent** of verbs is silent: *ils parlent* sounds like *il parle*.${adult ? '' : '\n\nRap tip: say it the way it sounds, not the way it looks.'}`),
    ex.mcAnswer('Which letter is silent in "petit"?', 'the final t', ['the p', 'the i'], 2),
    ex.mcAnswer('Which word ends with a sound you can hear?', 'sac', ['lait', 'nez'], 0, 'Final c is usually pronounced: sac. The t of lait and the z of nez are silent.'),
    ex.mcAnswer('How does "hôtel" begin?', 'with an "o" sound', ['with an "h" sound', 'with a "k" sound'], 1, 'H is always silent in French.'),
    ex.soundPick('grand', ['grande', 'grand', 'gros'], 'Which word do you hear? Listen to the end.'),
    ex.mcAnswer('"Ils parlent" sounds like...', 'il parle', ['il parlant', 'il parlé'], 0, 'The -ent ending of verbs is silent.'),
    ex.dictation('le nez'),
    ex.dictation('deux'),
    ex.speakWord('grand', { display: 'grand', translation: 'big', acceptAlso: ['gran'] }),
    ex.speakWord('hôtel', { display: 'hôtel', translation: 'hotel', imageId: 'hotel', acceptAlso: ['hotel'] }),
  ]);
}

function proLiaisonLesson(adult: boolean): LessonDraft {
  return lesson({ title: 'Liaison and elision', objectives: ["Link words with liaison: les amis", "Shorten words with an apostrophe: l'ami, j'ai"], skill: 'phonics', words: ['ami', 'enfant'] }, [
    ex.grammarNote('Words that join up', `Spoken French flows. Two habits make it flow.\n\n- **Liaison**: a silent final consonant is said when the next word starts with a vowel. *les amis* sounds like *lé-z-amis*; *vous avez* like *vou-z-avez*; *un enfant* like *un-n-enfant*.\n- **Elision**: *le, la, je, de, ne, que* drop their vowel before a vowel or silent h and take an apostrophe: *l'ami, l'hôtel, j'ai, c'est, je n'ai pas*.${adult ? '\n\nElision is always written. Liaison is only heard.' : ''}`),
    ex.cloze("___ ami", "l'", ['le', "l'", 'la']),
    ex.cloze("___ ai un chat.", "J'", ['Je', "J'", 'Ja']),
    ex.cloze("___ hôtel est grand.", "L'", ['Le', "L'", 'La']),
    ex.typeAnswer('Join with an apostrophe: le + avion', ["l'avion"]),
    ex.typeAnswer('Join with an apostrophe: je + aime', ["j'aime"]),
    ex.mcAnswer('In "les amis", which sound links the two words?', 'z', ['s', 'nothing'], 0, 'The s of les is said as z before a vowel: lé-z-amis.'),
    ex.mcAnswer('Where do you hear a liaison?', 'vous avez', ['vous parlez', 'les chats'], 1, 'Avez starts with a vowel, so the s of vous is said: vou-z-avez.'),
    ex.soundPick('les amis', ['les mamies', 'les amis', 'les habits'], 'Which do you hear?'),
    ex.speakSentence("C'est un ami.", { display: "C'est un ami.", translation: "He's a friend.", acceptAlso: ['cest un ami'] }),
    ex.speakSentence('Vous avez un enfant ?', { display: 'Vous avez un enfant ?', translation: 'Do you have a child?', acceptAlso: ['vous avez un enfant'] }),
  ]);
}

/** Teen (T1) or adult (F1) foundations level. */
export function proSoundsLevel(courseId: string, code: string, adult: boolean): Level {
  const alpha = PRO_ALPHABET_GROUPS.map((g, i) => proAlphabetLesson(g, i, adult));
  const teams: LessonDraft[] = [
    proSoundLesson('Vowel teams: ou, oi, au, eau', ['ou', 'oi', 'au', 'eau'], [['roue', ['rue', 'rot']], ['moi', ['mou', 'mai']], ['beau', ['bout', 'bas']]], 0),
    proSoundLesson('Vowel teams: ai, eu', ['ai', 'eu'], [['lait', ['lu', 'loup']], ['deux', ['doux', 'des']], ['feu', ['fou', 'fée']]], 1),
  ];
  const nasal = proSoundLesson('Nasal vowels: an, on, in', ['an', 'on', 'in'], [['vent', ['vont', 'vin']], ['blanc', ['blond', 'bleu']], ['pain', ['pont', 'paon']], ['long', ['lent', 'lin']]], 2);
  const consTeams = proSoundLesson('Letter teams: ch, gn, ill', ['ch', 'gn', 'ill'], [['chat', ['sac', 'ça']], ['fille', ['fil', 'feu']], ['ligne', ['line', 'lime']]], 3);
  return buildLevel(courseId, { code, cefr: 'PRE_A1', title: adult ? 'Sounds and letters' : 'Sounds and spelling', description: 'Start at the very beginning: the French alphabet, accents, vowel teams, nasal vowels, silent letters and how words join up.', canDo: ['I can say and spell with the French alphabet', 'I can read accents and letter teams aloud', 'I can hear nasal vowels and silent letters'] }, [
    unit({ title: 'The French alphabet', description: 'The 26 letters and their French names.', objectives: ['Say every letter name', 'Recognise letters by ear'], skills: ['phonics', 'listening'], imageId: 'book' }, alpha),
    unit({ title: 'Spelling and accents', description: 'Spell words out loud and read é, è, à and ç.', objectives: ['Follow French spelling', 'Read accents'], skills: ['phonics', 'listening', 'speaking'], imageId: 'letter' }, [proSpellingLesson(adult), proAccentsLesson(adult)]),
    unit({ title: 'Letter teams', description: 'ou, oi, au, eau, ai, eu, ch, gn and ill: several letters, one sound.', objectives: ['Read vowel teams', 'Read consonant teams'], skills: ['phonics', 'listening'], imageId: 'bird' }, [...teams, consTeams]),
    unit({ title: 'Nasal vowels', description: 'an, on and in: the sounds that go through your nose.', objectives: ['Hear the three nasal vowels', 'Say them without an n'], skills: ['phonics', 'speaking'], imageId: 'elephant' }, [nasal]),
    unit({ title: 'Silent letters and linking', description: 'What French writes but does not say, liaison and the apostrophe.', objectives: ['Leave silent letters silent', 'Use liaison and elision'], skills: ['phonics', 'speaking'], imageId: 'heart' }, [proSilentLesson(adult), proLiaisonLesson(adult)]),
  ]);
}
