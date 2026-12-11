import type { ExerciseDraft, GlossaryEntry, Level } from '../../../types';
import { buildLevel, ex, lesson, place, unit, type LessonDraft } from '../builders';
import { glossaryFrom, listen, match, take } from './helpers';

/** [word, picture id, two look-alike words for the "which word did you hear?" question] */
type Word = [word: string, image: string, alike: [string, string]];

const SPELL_EXTRAS = 'bdfgjklmnprstwzhcv'.split('');

/** Two distractor letters that are not in the word (deterministic). */
function extraLetters(word: string): string[] {
  const seed = word.split('').reduce((s, c) => s + c.charCodeAt(0), 0);
  const free = SPELL_EXTRAS.filter((l) => !word.includes(l));
  return take(free, 2, seed % free.length);
}

interface UnitSpec {
  title: string;
  description: string;
  objectives: string[];
  imageId: string;
  words: Word[];
}

const UNITS: UnitSpec[] = [
  {
    title: 'Short a words',
    description: 'Blend three sounds to read words like cat and hat.',
    objectives: ['Blend c-a-t into cat', 'Read and say eight short a words', 'Spell short a words'],
    imageId: 'cat',
    words: [
      ['cat', 'cat', ['cut', 'cot']],
      ['hat', 'hat', ['hit', 'hot']],
      ['map', 'map', ['mop', 'mat']],
      ['bag', 'bag', ['big', 'bug']],
      ['van', 'van', ['fan', 'vet']],
      ['jam', 'jam', ['jog', 'jab']],
      ['fan', 'fan', ['fin', 'fun']],
      ['cap', 'cap', ['cup', 'cop']],
    ],
  },
  {
    title: 'Short e words',
    description: 'Blend three sounds to read words like bed and hen.',
    objectives: ['Blend b-e-d into bed', 'Read and say eight short e words', 'Spell short e words'],
    imageId: 'hen',
    words: [
      ['bed', 'bed', ['bad', 'bud']],
      ['hen', 'hen', ['ten', 'den']],
      ['net', 'net', ['nut', 'not']],
      ['pen', 'pen', ['pin', 'pan']],
      ['red', 'red', ['rod', 'rid']],
      ['ten', 'num10', ['tin', 'tan']],
      ['jet', 'jet', ['jot', 'get']],
      ['leg', 'leg', ['log', 'lag']],
    ],
  },
  {
    title: 'Short i words',
    description: 'Blend three sounds to read words like pig and pin.',
    objectives: ['Blend p-i-g into pig', 'Read and say eight short i words', 'Spell short i words'],
    imageId: 'pig',
    words: [
      ['pig', 'pig', ['peg', 'pug']],
      ['pin', 'pin', ['pen', 'pan']],
      ['bin', 'bin', ['ban', 'bun']],
      ['lip', 'lip', ['lap', 'lop']],
      ['six', 'num6', ['sax', 'sack']],
      ['zip', 'zip', ['zap', 'sip']],
      ['wig', 'wig', ['wag', 'big']],
      ['kid', 'kid', ['kit', 'bid']],
    ],
  },
  {
    title: 'Short o words',
    description: 'Blend three sounds to read words like dog and box.',
    objectives: ['Blend d-o-g into dog', 'Read and say eight short o words', 'Spell short o words'],
    imageId: 'dog',
    words: [
      ['dog', 'dog', ['dig', 'dug']],
      ['log', 'log', ['leg', 'lag']],
      ['pot', 'pot', ['pat', 'pit']],
      ['box', 'box', ['bag', 'bus']],
      ['fox', 'fox', ['fix', 'box']],
      ['mop', 'mop', ['map', 'mug']],
      ['top', 'top', ['tap', 'tip']],
      ['hop', 'hop', ['hip', 'hot']],
    ],
  },
  {
    title: 'Short u words',
    description: 'Blend three sounds to read words like bus and cup.',
    objectives: ['Blend b-u-s into bus', 'Read and say eight short u words', 'Spell short u words'],
    imageId: 'bus',
    words: [
      ['bus', 'bus', ['bug', 'bun']],
      ['bug', 'bug', ['big', 'bag']],
      ['cup', 'cup', ['cap', 'cop']],
      ['sun', 'sun', ['fun', 'sin']],
      ['nut', 'nut', ['net', 'not']],
      ['mug', 'mug', ['mud', 'hug']],
      ['hut', 'hut', ['hat', 'hot']],
      ['rug', 'rug', ['rag', 'rig']],
    ],
  },
  {
    title: 'sh, ch, th and ck',
    description: 'Two letters can make one sound. Meet sh, ch, th and ck.',
    objectives: ['Hear sh, ch, th and ck in words', 'Read and say eight digraph words', 'Spell words that end in ck'],
    imageId: 'ship',
    words: [
      ['ship', 'ship', ['sip', 'chip']],
      ['fish', 'fish', ['dish', 'fist']],
      ['chip', 'chip', ['ship', 'chop']],
      ['chick', 'chick', ['check', 'chuck']],
      ['thumb', 'thumb', ['thump', 'dumb']],
      ['bath', 'bath', ['bat', 'back']],
      ['duck', 'duck', ['dock', 'deck']],
      ['sock', 'sock', ['sack', 'sick']],
    ],
  },
];

function wordLesson(u: UnitSpec, focus: Word[], lessonNo: number): LessonDraft {
  // Rotate who gets which kind of question so the three lessons in a unit do not feel identical.
  const r = lessonNo % 3;
  const [a, b, c] = [focus[r % 3]!, focus[(r + 1) % 3]!, focus[(r + 2) % 3]!];
  const unitImages = u.words.map((w) => w[1]);
  const others = (w: Word, seed: number) => take(unitImages, 2, seed, [w[1]]);
  const sound = (w: Word, pos: number): ExerciseDraft => {
    const opts = place(w[0], w[2], pos % 3).list;
    return ex.soundPick(w[0], opts, `Listen to each sound: ${w[0].split('').join(' - ')}.`);
  };
  const spell = (w: Word) => ex.spellWord(w[0], w[1], extraLetters(w[0]));
  const say = (w: Word) => ex.speakWord(w[0], { imageId: w[1] });
  const exercises: ExerciseDraft[] = [
    sound(a, lessonNo),
    match(a[0], a[1], others(a, lessonNo), lessonNo),
    spell(a),
    say(a),
    listen(b[0], b[1], others(b, lessonNo + 2), lessonNo + 1),
    spell(b),
    sound(c, lessonNo + 1),
    match(c[0], c[1], others(c, lessonNo + 4), lessonNo + 2),
    say(c),
  ];
  const words = focus.map((w) => w[0]);
  return lesson(
    { title: `${words[0]}, ${words[1]} and ${words[2]}`, objectives: [`Blend and say ${words.join(', ')}`, 'Spell the words with letter tiles'], skill: 'phonics', words },
    exercises,
  );
}

let lessonNo = 0;
const units = UNITS.map((u) => {
  const w = u.words;
  const groups: Word[][] = [[w[0]!, w[1]!, w[2]!], [w[3]!, w[4]!, w[5]!], [w[6]!, w[7]!, w[3]!]];
  return unit(
    { title: u.title, description: u.description, objectives: u.objectives, skills: ['phonics', 'speaking'], goalTags: ['everyday'], imageId: u.imageId },
    groups.map((g) => wordLesson(u, g, lessonNo++)),
  );
});

export const level: Level = buildLevel(
  'en-kids',
  {
    code: 'K2',
    cefr: 'PRE_A1',
    title: 'Blending Words',
    description: 'Put sounds together to read, say and spell short words.',
    canDo: ['I can blend three sounds into a word.', 'I can say and spell simple words.', 'I can hear the sounds sh, ch, th and ck.'],
  },
  units,
);

/** Glossary entries for this level's words. */
export const glossary: GlossaryEntry[] = glossaryFrom([
  ['hat', 'noun', 'Something you wear on your head.', 'The hat is red.', 'hat'],
  ['map', 'noun', 'A drawing that shows where places are.', 'I look at the map.', 'map'],
  ['bag', 'noun', 'You carry things in it.', 'My bag is full.', 'bag'],
  ['fan', 'noun', 'A machine or a paper card that makes cool air.', 'The fan is on.', 'fan'],
  ['cap', 'noun', 'A soft hat with a peak at the front.', 'I have a blue cap.', 'cap'],
  ['bed', 'noun', 'The place where you sleep.', 'I am in my bed.', 'bed'],
  ['hen', 'noun', 'A farm bird that lays eggs.', 'The hen has an egg.', 'hen'],
  ['net', 'noun', 'A bag made of string with holes in it.', 'The fish is in the net.', 'net'],
  ['pen', 'noun', 'You use it to write with ink.', 'I write with a pen.', 'pen'],
  ['red', 'adjective', 'The colour of a ripe tomato.', 'The hat is red.', 'red'],
  ['ten', 'noun', 'The number 10.', 'I have ten fingers.', 'num10'],
  ['jet', 'noun', 'A fast plane.', 'The jet is fast.', 'jet'],
  ['leg', 'noun', 'You walk and run with your legs.', 'I have two legs.', 'leg'],
  ['pin', 'noun', 'A thin metal stick with a sharp point.', 'The pin is sharp.', 'pin'],
  ['bin', 'noun', 'A box for rubbish.', 'Put it in the bin.', 'bin'],
  ['lip', 'noun', 'The soft edge of your mouth.', 'I have a red lip.', 'lip'],
  ['six', 'noun', 'The number 6.', 'I am six.', 'num6'],
  ['zip', 'noun', 'You pull it up to close a coat or a bag.', 'The zip is stuck.', 'zip'],
  ['wig', 'noun', 'Fake hair that you wear on your head.', 'She has a funny wig.', 'wig'],
  ['kid', 'noun', 'A child.', 'The kid can run.', 'kid'],
  ['log', 'noun', 'A thick piece of a tree that has fallen.', 'The frog sits on a log.', 'log'],
  ['pot', 'noun', 'A round pan for cooking.', 'The soup is in the pot.', 'pot'],
  ['box', 'noun', 'A square container with sides and a lid.', 'The box is open.', 'box'],
  ['mop', 'noun', 'A stick with soft strings for cleaning the floor.', 'I clean with a mop.', 'mop'],
  ['top', 'noun', 'A shirt that you wear on your body.', 'I like my new top.', 'top'],
  ['hop', 'verb', 'To jump on one foot, or to jump like a rabbit.', 'The rabbit can hop.', 'hop'],
  ['bus', 'noun', 'A big vehicle that carries many people.', 'The bus is yellow.', 'bus'],
  ['bug', 'noun', 'A small insect.', 'I see a bug.', 'bug'],
  ['cup', 'noun', 'You drink from it.', 'The cup is full.', 'cup'],
  ['nut', 'noun', 'A hard seed that you can eat.', 'The nut is in a shell.', 'nut'],
  ['mug', 'noun', 'A big cup with a handle.', 'I have a mug of milk.', 'mug'],
  ['hut', 'noun', 'A small, simple house.', 'The hut is by the sea.', 'hut'],
  ['rug', 'noun', 'A small soft carpet.', 'The cat is on the rug.', 'rug'],
  ['ship', 'noun', 'A very big boat.', 'The ship is on the sea.', 'ship'],
  ['chip', 'noun', 'A thin piece of fried potato.', 'I eat a chip.', 'chip'],
  ['chick', 'noun', 'A baby bird, like a baby hen.', 'The chick is yellow.', 'chick'],
  ['thumb', 'noun', 'The short, fat finger on the side of your hand.', 'I have a thumb up.', 'thumb'],
  ['bath', 'noun', 'A big tub that you fill with water to wash in.', 'I have a bath.', 'bath'],
  ['duck', 'noun', 'A bird that swims and says quack.', 'The duck can swim.', 'duck'],
  ['sock', 'noun', 'You wear it on your foot.', 'I have one red sock.', 'sock'],
]);
