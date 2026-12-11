import type { ExerciseDraft, GlossaryEntry, Level } from '../../../types';
import { buildLevel, ex, lesson, place, unit, type LessonDraft } from '../builders';
import { glossaryFrom, listen, match, take } from './helpers';
import { PHONICS_BY_GRAPHEME as P } from './phonics';
import { LOWER_STROKES, UPPER_STROKES } from './strokes';

/** Letters in phonics order, two per lesson. */
const UNIT_LETTERS: Array<{ title: string; description: string; objectives: string[]; imageId: string; pairs: Array<[string, string]> }> = [
  {
    title: 'Sounds: s a t p i n',
    description: 'Meet six letters, hear the sound each one makes and trace them with your finger.',
    objectives: ['Say the sounds /s/ /a/ /t/ /p/ /i/ /n/', 'Trace the letters S a, T p, I n', 'Match each letter sound to a picture'],
    imageId: 'sun',
    pairs: [['s', 'a'], ['t', 'p'], ['i', 'n']],
  },
  {
    title: 'Sounds: m d g o c k',
    description: 'Six more letters. Listen for the first sound of each picture.',
    objectives: ['Say the sounds /m/ /d/ /g/ /o/ /c/ /k/', 'Trace the letters', 'Hear the first sound in a word'],
    imageId: 'moon',
    pairs: [['m', 'd'], ['g', 'o'], ['c', 'k']],
  },
  {
    title: 'Sounds: e u r h b f',
    description: 'Six more letters, including two short vowels.',
    objectives: ['Say the sounds /e/ /u/ /r/ /h/ /b/ /f/', 'Trace the letters', 'Tell short vowel sounds apart'],
    imageId: 'egg',
    pairs: [['e', 'u'], ['r', 'h'], ['b', 'f']],
  },
  {
    title: 'Sounds: l j v w x y z q',
    description: 'The last eight letters of the alphabet and their sounds.',
    objectives: ['Say the sounds of the last eight letters', 'Trace the letters', 'Match every letter to its picture'],
    imageId: 'zebra',
    pairs: [['l', 'j'], ['v', 'w'], ['x', 'y'], ['z', 'q']],
  },
];

const ORDER = UNIT_LETTERS.flatMap((u) => u.pairs.flat());
const ANCHOR_IDS = ORDER.map((g) => P[g]!.anchorImage);

const cap = (g: string) => g.toUpperCase();
const trace = (g: string, upper: boolean): ExerciseDraft => {
  const letter = upper ? cap(g) : g;
  const strokes = (upper ? UPPER_STROKES[letter] : LOWER_STROKES[g])!;
  return ex.letterTrace(letter, [...strokes], P[g]!.anchor, P[g]!.anchorImage);
};

/** Distractor pictures: letters met so far first, then the rest of the alphabet. */
function distractors(g: string, taught: string[], n: number, seed: number): string[] {
  const own = P[g]!.anchorImage;
  const met = taught.filter((t) => t !== g).map((t) => P[t]!.anchorImage);
  const pool = [...met, ...ANCHOR_IDS.filter((id) => !met.includes(id) && id !== own)];
  return take(pool, n, met.length > n ? seed : 0, [own]);
}

function letterLesson(pair: [string, string], lessonNo: number, taught: string[]): LessonDraft {
  const [a, b] = pair;
  const pa = P[a]!;
  const pb = P[b]!;
  const sound = (g: string) => P[g]!.ttsSound;
  // Pick-the-sound question about one of the two letters, alternating; options are letters met so far.
  const askAbout = lessonNo % 2 === 0 ? a : b;
  const others = take(taught.filter((t) => t !== askAbout), 2, lessonNo, [askAbout]);
  const pick = place(askAbout, others, lessonNo % (others.length + 1));
  const speakAbout = askAbout === a ? b : a;
  const ps = P[speakAbout]!;
  const exercises: ExerciseDraft[] = [
    ex.phonicsLearn(a),
    trace(a, true),
    trace(a, false),
    match(pa.anchor, pa.anchorImage, distractors(a, taught, 2, lessonNo), lessonNo),
    ex.phonicsLearn(b),
    trace(b, true),
    trace(b, false),
    listen(pb.anchor, pb.anchorImage, distractors(b, taught, 2, lessonNo + 1), lessonNo + 1),
    { ...ex.phonicsPick(askAbout, pick.list), explanation: `This is the sound ${sound(askAbout)}. It is the first sound in ${P[askAbout]!.anchor}.` },
    ex.speakWord(ps.anchor, { display: `${cap(speakAbout)}${speakAbout}`, imageId: ps.anchorImage, acceptAlso: ps.acceptAlso.filter((w) => w !== ps.anchor) }),
  ];
  return lesson(
    {
      title: `Letters ${cap(a)} and ${cap(b)}`,
      objectives: [`Say and trace ${cap(a)}${a} and ${cap(b)}${b}`, `Match /${a}/ and /${b}/ to pictures`],
      skill: 'phonics',
      words: [pa.anchor, pb.anchor],
    },
    exercises,
  );
}

let counter = 0;
const taughtSoFar: string[] = [];
const units = UNIT_LETTERS.map((u) =>
  unit(
    { title: u.title, description: u.description, objectives: u.objectives, goalTags: ['everyday'], imageId: u.imageId },
    u.pairs.map((pair) => {
      taughtSoFar.push(...pair);
      return letterLesson(pair, counter++, [...taughtSoFar]);
    }),
  ),
);

export const level: Level = buildLevel(
  'en-kids',
  {
    code: 'K1',
    cefr: 'PRE_A1',
    title: 'Letters & Sounds',
    description: 'Learn the alphabet, the sound every letter makes and how to write it.',
    canDo: ['I can say the sound of each letter.', 'I can trace capital and small letters.', 'I can match a sound to a picture.'],
  },
  units,
);

/** Glossary entries for this level's words (the 26 anchor words). */
export const glossary: GlossaryEntry[] = glossaryFrom([
  ['apple', 'noun', 'A round red or green fruit.', 'I have an apple.', 'apple'],
  ['ball', 'noun', 'A round toy that you throw and kick.', 'I kick the ball.', 'ball'],
  ['cat', 'noun', 'A small furry pet that says meow.', 'The cat is soft.', 'cat'],
  ['dog', 'noun', 'A pet that barks and wags its tail.', 'The dog can run.', 'dog'],
  ['egg', 'noun', 'A hen lays an egg. It has a shell.', 'I eat an egg.', 'egg'],
  ['fish', 'noun', 'An animal that lives and swims in water.', 'The fish can swim.', 'fish'],
  ['goat', 'noun', 'A farm animal with horns that likes to climb.', 'The goat is on the hill.', 'goat'],
  ['hat', 'noun', 'Something you wear on your head.', 'I have a red hat.', 'hat'],
  ['insect', 'noun', 'A very small animal with six legs.', 'I see an insect.', 'insect'],
  ['jam', 'noun', 'A sweet food made from fruit that you put on bread.', 'I like jam on bread.', 'jam'],
  ['key', 'noun', 'You use it to open a door.', 'I have a key.', 'key'],
  ['lion', 'noun', 'A big wild cat with a loud roar.', 'The lion is big.', 'lion'],
  ['moon', 'noun', 'It shines in the sky at night.', 'I see the moon.', 'moon'],
  ['nest', 'noun', 'A home that a bird makes from twigs.', 'The bird has a nest.', 'nest'],
  ['octopus', 'noun', 'A sea animal with eight arms.', 'The octopus has eight arms.', 'octopus'],
  ['pig', 'noun', 'A farm animal with a curly tail that says oink.', 'The pig is pink.', 'pig'],
  ['queen', 'noun', 'A woman who rules a country and wears a crown.', 'The queen has a crown.', 'queen'],
  ['rabbit', 'noun', 'A small animal with long ears that hops.', 'The rabbit can hop.', 'rabbit'],
  ['sun', 'noun', 'The bright star in the sky that gives us light and heat.', 'The sun is hot.', 'sun'],
  ['tiger', 'noun', 'A big wild cat with orange and black stripes.', 'The tiger is big.', 'tiger'],
  ['umbrella', 'noun', 'You hold it over your head when it rains.', 'I have an umbrella.', 'umbrella'],
  ['van', 'noun', 'A big car for carrying things.', 'The van is red.', 'van'],
  ['web', 'noun', 'A net of thin threads that a spider makes.', 'The spider has a web.', 'web'],
  ['fox', 'noun', 'A wild animal like a dog with a big bushy tail.', 'The fox is orange.', 'fox'],
  ['yarn', 'noun', 'Soft thread that you use to knit.', 'The yarn is blue.', 'yarn'],
  ['zebra', 'noun', 'A wild horse with black and white stripes.', 'The zebra has stripes.', 'zebra'],
]);
