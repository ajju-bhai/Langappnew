import type { ExerciseDraft, GlossaryEntry, Level } from '../../../types';
import { buildLevel, ex, lesson, place, unit, type LessonDraft } from '../builders';
import { clozePic, glossaryFrom, listen, match, mcPic, take, withImage } from './helpers';

// ------------------------------------------------------------------ sight words (units 1 to 3)

interface SightWord {
  word: string;
  /** Written look-alikes for "which word did you hear?". */
  alike: [string, string];
  /** Short sentence that uses the word, read aloud in the "listen and tap" question (when `hear` is set). */
  sentence: string;
  sentenceImage: string;
  /** Two wrong pictures for the "listen and tap" question. */
  hear?: [string, string];
  /** [sentence with ___, picture, three options with the answer first]. */
  gap?: [string, string, [string, string, string]];
  /** Glossary-style capitalisation of the answer when it starts a sentence. */
  gapAnswer?: string;
}

const SIGHT: Record<string, SightWord> = {
  I: { word: 'I', alike: ['in', 'is'], sentence: 'I am a kid.', sentenceImage: 'kid', hear: ['cat', 'sun'], gap: ['___ am a kid.', 'kid', ['I', 'is', 'it']] },
  a: { word: 'a', alike: ['at', 'an'], sentence: 'This is a pig.', sentenceImage: 'pig', hear: ['dog', 'hen'] },
  the: { word: 'the', alike: ['then', 'this'], sentence: 'The sun is hot.', sentenceImage: 'sun', hear: ['ice_cream', 'snow'], gap: ['___ sun is hot.', 'sun', ['The', 'Is', 'It']], gapAnswer: 'The' },
  is: { word: 'is', alike: ['it', 'if'], sentence: 'The cat is big.', sentenceImage: 'cat', hear: ['mouse', 'bird'], gap: ['The cat ___ big.', 'cat', ['is', 'it', 'in']] },
  it: { word: 'it', alike: ['is', 'in'], sentence: 'It is a bus.', sentenceImage: 'bus', hear: ['van', 'car'], gap: ['___ is a bus.', 'bus', ['It', 'Is', 'In']], gapAnswer: 'It' },
  see: { word: 'see', alike: ['sea', 'she'], sentence: 'I see a bird.', sentenceImage: 'bird', hear: ['fish', 'frog'], gap: ['I ___ a bird.', 'bird', ['see', 'sit', 'set']] },
  look: { word: 'look', alike: ['book', 'lock'], sentence: 'Look at the moon.', sentenceImage: 'moon', hear: ['sun', 'star'], gap: ['___ at the moon.', 'moon', ['Look', 'Lock', 'Like']], gapAnswer: 'Look' },
  like: { word: 'like', alike: ['lake', 'lick'], sentence: 'I like cake.', sentenceImage: 'cake', hear: ['pizza', 'bread'], gap: ['I ___ cake.', 'cake', ['like', 'look', 'sit']] },
  my: { word: 'my', alike: ['me', 'may'], sentence: 'This is my dog.', sentenceImage: 'dog', hear: ['cat', 'pig'], gap: ['This is ___ dog.', 'dog', ['my', 'me', 'we']] },
  you: { word: 'you', alike: ['your', 'yes'], sentence: 'You can run.', sentenceImage: 'run', hear: ['jump', 'swim'], gap: ['___ can run.', 'run', ['You', 'Yes', 'Yet']], gapAnswer: 'You' },
  can: { word: 'can', alike: ['cap', 'cat'], sentence: 'I can jump.', sentenceImage: 'jump', hear: ['run', 'swim'], gap: ['I ___ jump.', 'jump', ['can', 'cat', 'cap']] },
  go: { word: 'go', alike: ['got', 'no'], sentence: 'I go to school.', sentenceImage: 'school', hear: ['house', 'shop'], gap: ['I ___ to school.', 'school', ['go', 'got', 'no']] },
  we: { word: 'we', alike: ['me', 'he'], sentence: 'We can swim.', sentenceImage: 'swim', hear: ['run', 'sing'], gap: ['___ can swim.', 'swim', ['We', 'Me', 'At']], gapAnswer: 'We' },
  he: { word: 'he', alike: ['she', 'me'], sentence: 'He is a boy.', sentenceImage: 'boy', hear: ['girl', 'baby'], gap: ['___ is a boy.', 'boy', ['He', 'We', 'Me']], gapAnswer: 'He' },
  she: { word: 'she', alike: ['he', 'see'], sentence: 'She is a girl.', sentenceImage: 'girl', hear: ['boy', 'baby'], gap: ['___ is a girl.', 'girl', ['She', 'We', 'Me']], gapAnswer: 'She' },
  and: { word: 'and', alike: ['an', 'end'], sentence: 'A cat and a dog.', sentenceImage: 'cat', gap: ['A cat ___ a dog.', 'cat', ['and', 'an', 'at']] },
};

/** Full coverage of a word (sound, tap, gap, listen, say) or a short review of it. */
function sightExercises(key: string, review: boolean, n: number): ExerciseDraft[] {
  const s = SIGHT[key]!;
  const out: ExerciseDraft[] = [];
  const hearQ = (): ExerciseDraft | undefined => (s.hear ? listen(s.sentence, s.sentenceImage, s.hear, n) : undefined);
  const gapQ = (): ExerciseDraft | undefined => (s.gap ? clozePic(s.gap[0], s.gapAnswer ?? s.word, shuffleFirst(s.gap[2], s.gapAnswer ?? s.word, n), s.gap[1]) : undefined);
  const tapQ = () =>
    withImage(ex.mcAnswer(`Tap the word "${s.word}".`, s.word, s.alike, n % 3, `This word is "${s.word}".`), s.sentenceImage);
  if (!review) {
    out.push(ex.soundPick(s.word, place(s.word, s.alike, n % 3).list, `Listen for the word "${s.word}".`));
    out.push(tapQ());
    const g = gapQ();
    if (g) out.push(g);
    const h = hearQ();
    if (h) out.push(h);
    out.push(ex.speakWord(s.word, { imageId: s.sentenceImage }));
  } else {
    const h = hearQ();
    const g = gapQ();
    if (h) out.push(h);
    if (g) out.push(g);
    if (!h && !g) out.push(tapQ());
    out.push(ex.speakSentence(s.sentence, { imageId: s.sentenceImage, audioFirst: true }));
  }
  return out;
}

/** Cloze options with the answer moved to a rotating position (the table lists the answer first). */
function shuffleFirst(options: [string, string, string], answer: string, n: number): string[] {
  const rest = options.filter((o) => o !== answer);
  return place(answer, rest, n % 3).list;
}

interface SightLesson {
  title: string;
  words: Array<[key: string, review?: boolean]>;
}

function sightLesson(spec: SightLesson, n: number): LessonDraft {
  const exercises = spec.words.flatMap(([key, review], i) => sightExercises(key, review ?? false, n + i));
  const names = spec.words.filter(([, r]) => !r).map(([k]) => SIGHT[k]!.word);
  return lesson(
    { title: spec.title, objectives: [`Read and say ${names.join(' and ')}`, 'Use the words in a short sentence'], skill: 'reading', words: spec.words.map(([k]) => SIGHT[k]!.word) },
    exercises,
  );
}

// ------------------------------------------------------------------ picture vocabulary (units 4 to 6)

type VocabWord = [word: string, image: string];
interface VocabLesson {
  title: string;
  prompt: string;
  words: VocabWord[];
  /** Pictures of the same topic used as extra wrong answers. */
  more: string[];
}

function vocabLesson(spec: VocabLesson, n: number): LessonDraft {
  const w = spec.words;
  const imgs = w.map((x) => x[1]);
  const wrongPics = (i: number, seed: number) => take([...imgs, ...spec.more], 2, seed, [imgs[i]!]);
  const wrongWords = (i: number, seed: number) => take(w.map((x) => x[0]), 2, seed, [w[i]![0]]);
  const exercises: ExerciseDraft[] = [];
  w.forEach(([word, image], i) => {
    exercises.push(i % 2 === 0 ? listen(word, image, wrongPics(i, n + i), n + i) : match(word, image, wrongPics(i, n + i), n + i));
  });
  [1, 2, 3].forEach((i, k) => {
    exercises.push(mcPic(spec.prompt, w[i]![1], w[i]![0], wrongWords(i, n + k), (n + k) % 3));
  });
  exercises.push(ex.speakWord(w[0]![0], { imageId: w[0]![1] }));
  exercises.push(ex.speakWord(w[w.length - 1]![0], { imageId: w[w.length - 1]![1] }));
  const names = w.map((x) => x[0]);
  return lesson({ title: spec.title, objectives: [`Say ${names.join(', ')}`, 'Match the words to pictures'], skill: 'vocabulary', words: names }, exercises);
}

// ------------------------------------------------------------------ the level

let c = 0;
const units = [
  unit(
    { title: 'I, a, the, is, it', description: 'The first words you see everywhere. Listen, tap and say them.', objectives: ['Read I, a, the, is, it', 'Say each word clearly', 'Use the words in a short sentence'], skills: ['reading', 'speaking'], imageId: 'owl' },
    [
      sightLesson({ title: 'I and a', words: [['I'], ['a']] }, c++),
      sightLesson({ title: 'the and is', words: [['the'], ['is']] }, c++),
      sightLesson({ title: 'it, with a review', words: [['it'], ['I', true]] }, c++),
    ],
  ),
  unit(
    { title: 'see, look, like, my, you', description: 'Five more words that help you say what you see and like.', objectives: ['Read see, look, like, my, you', 'Say a sentence with each word', 'Find the missing word'], skills: ['reading', 'speaking'], imageId: 'glasses' },
    [
      sightLesson({ title: 'see and look', words: [['see'], ['look']] }, c++),
      sightLesson({ title: 'like and my', words: [['like'], ['my']] }, c++),
      sightLesson({ title: 'you, with a review', words: [['you'], ['see', true]] }, c++),
    ],
  ),
  unit(
    { title: 'can, go, we, he, she, and', description: 'Words for talking about people and what they do.', objectives: ['Read can, go, we, he, she, and', 'Say a sentence with each word', 'Fill in the missing word'], skills: ['reading', 'speaking'], imageId: 'run' },
    [
      sightLesson({ title: 'can and go', words: [['can'], ['go']] }, c++),
      sightLesson({ title: 'we and he', words: [['we'], ['he']] }, c++),
      sightLesson({ title: 'she and "and"', words: [['she'], ['and']] }, c++),
    ],
  ),
  unit(
    { title: 'Colours and numbers', description: 'Name four colours and count from one to ten.', objectives: ['Say red, blue, green and yellow', 'Count from one to ten', 'Match numbers to pictures'], skills: ['vocabulary', 'speaking'], imageId: 'num3' },
    [
      vocabLesson({ title: 'Colours', prompt: 'What colour is it?', words: [['red', 'red'], ['blue', 'blue'], ['green', 'green'], ['yellow', 'yellow']], more: ['black', 'white'] }, c++),
      vocabLesson({ title: 'Numbers one to five', prompt: 'How many?', words: [['one', 'num1'], ['two', 'num2'], ['three', 'num3'], ['four', 'num4'], ['five', 'num5']], more: ['num6'] }, c++),
      vocabLesson({ title: 'Numbers six to ten', prompt: 'How many?', words: [['six', 'num6'], ['seven', 'num7'], ['eight', 'num8'], ['nine', 'num9'], ['ten', 'num10']], more: ['num5'] }, c++),
    ],
  ),
  unit(
    { title: 'Family and body', description: 'Say who is in a family and name the parts of your body.', objectives: ['Say mum, dad, baby, boy, girl', 'Name parts of the body', 'Match words to pictures'], skills: ['vocabulary', 'speaking'], imageId: 'baby' },
    [
      vocabLesson({ title: 'My family', prompt: 'Who is this?', words: [['mum', 'mum'], ['dad', 'dad'], ['baby', 'baby'], ['boy', 'boy'], ['girl', 'girl']], more: ['grandma', 'grandpa'] }, c++),
      vocabLesson({ title: 'My face', prompt: 'What is this?', words: [['eye', 'eye'], ['ear', 'ear'], ['nose', 'nose'], ['mouth', 'mouth']], more: ['tooth'] }, c++),
      vocabLesson({ title: 'My body', prompt: 'What is this?', words: [['hand', 'hand'], ['foot', 'foot'], ['arm', 'arm'], ['leg', 'leg'], ['tooth', 'tooth']], more: ['eye'] }, c++),
    ],
  ),
  unit(
    { title: 'Food and toys', description: 'Name things you eat and things you play with.', objectives: ['Say eight food words', 'Say five toy words', 'Match words to pictures'], skills: ['vocabulary', 'speaking'], imageId: 'banana' },
    [
      vocabLesson({ title: 'Yummy food', prompt: 'What is it?', words: [['apple', 'apple'], ['banana', 'banana'], ['bread', 'bread'], ['milk', 'milk']], more: ['cheese', 'egg'] }, c++),
      vocabLesson({ title: 'More food', prompt: 'What is it?', words: [['cake', 'cake'], ['cheese', 'cheese'], ['pizza', 'pizza'], ['ice cream', 'ice_cream']], more: ['bread', 'apple'] }, c++),
      vocabLesson({ title: 'My toys', prompt: 'What is it?', words: [['ball', 'ball'], ['teddy', 'teddy'], ['car', 'car'], ['train', 'train'], ['blocks', 'blocks']], more: ['bike', 'drum'] }, c++),
    ],
  ),
];

export const level: Level = buildLevel(
  'en-kids',
  {
    code: 'K3',
    cefr: 'PRE_A1',
    title: 'First Words',
    description: 'Learn the little words you use every day and your first picture words.',
    canDo: ['I can read and say common little words.', 'I can name colours and count to ten.', 'I can name people, body parts, food and toys.'],
  },
  units,
);

/** Glossary entries for this level's words. */
export const glossary: GlossaryEntry[] = glossaryFrom([
  ['I', 'pronoun', 'The word you use for yourself.', 'I am a kid.'],
  ['a', 'determiner', 'The word we use before one thing.', 'This is a pig.'],
  ['the', 'determiner', 'The word we use for a thing we know about.', 'The sun is hot.'],
  ['is', 'verb', 'The word we use to say what someone or something is like.', 'The cat is big.'],
  ['it', 'pronoun', 'The word you use for a thing or an animal.', 'It is a bus.'],
  ['see', 'verb', 'To look at something with your eyes.', 'I see a bird.'],
  ['look', 'verb', 'To use your eyes to see something.', 'Look at the moon.'],
  ['like', 'verb', 'To enjoy something or to be happy with it.', 'I like cake.'],
  ['my', 'determiner', 'The word you use for things that belong to you.', 'This is my dog.'],
  ['you', 'pronoun', 'The word you use for the person you talk to.', 'You can run.'],
  ['can', 'verb', 'Used to say that you are able to do something.', 'I can jump.'],
  ['go', 'verb', 'To move from one place to another.', 'I go to school.'],
  ['we', 'pronoun', 'The word you use for yourself and other people.', 'We can swim.'],
  ['he', 'pronoun', 'The word you use for a boy or a man.', 'He is a boy.'],
  ['she', 'pronoun', 'The word you use for a girl or a woman.', 'She is a girl.'],
  ['and', 'conjunction', 'A word that joins two things together.', 'A cat and a dog.'],
  ['blue', 'adjective', 'The colour of the sky on a sunny day.', 'The sky is blue.', 'blue'],
  ['green', 'adjective', 'The colour of grass.', 'The frog is green.', 'green'],
  ['yellow', 'adjective', 'The colour of a banana.', 'The sun is yellow.', 'yellow'],
  ['one', 'noun', 'The number 1.', 'I have one nose.', 'num1'],
  ['two', 'noun', 'The number 2.', 'I have two eyes.', 'num2'],
  ['three', 'noun', 'The number 3.', 'I see three birds.', 'num3'],
  ['four', 'noun', 'The number 4.', 'A cat has four legs.', 'num4'],
  ['five', 'noun', 'The number 5.', 'I have five fingers.', 'num5'],
  ['seven', 'noun', 'The number 7.', 'There are seven days in a week.', 'num7'],
  ['eight', 'noun', 'The number 8.', 'An octopus has eight arms.', 'num8'],
  ['nine', 'noun', 'The number 9.', 'I am nine.', 'num9'],
  ['mum', 'noun', 'Your mother.', 'My mum is kind.', 'mum'],
  ['dad', 'noun', 'Your father.', 'My dad can swim.', 'dad'],
  ['baby', 'noun', 'A very young child.', 'The baby is asleep.', 'baby'],
  ['boy', 'noun', 'A male child.', 'The boy can run.', 'boy'],
  ['girl', 'noun', 'A female child.', 'The girl can sing.', 'girl'],
  ['eye', 'noun', 'You see with your eyes.', 'I have two eyes.', 'eye'],
  ['ear', 'noun', 'You hear with your ears.', 'I have two ears.', 'ear'],
  ['nose', 'noun', 'You smell with your nose.', 'My nose is cold.', 'nose'],
  ['mouth', 'noun', 'You eat and talk with your mouth.', 'Open your mouth.', 'mouth'],
  ['hand', 'noun', 'The part of your body at the end of your arm.', 'I wave my hand.', 'hand'],
  ['foot', 'noun', 'The part of your body at the end of your leg.', 'I have one sock on my foot.', 'foot'],
  ['arm', 'noun', 'The part of your body between your shoulder and your hand.', 'I raise my arm.', 'arm'],
  ['tooth', 'noun', 'You bite and chew with your teeth.', 'I brush my tooth.', 'tooth'],
  ['banana', 'noun', 'A long yellow fruit.', 'I eat a banana.', 'banana'],
  ['bread', 'noun', 'A food made from flour that you can toast.', 'I like bread.', 'bread'],
  ['milk', 'noun', 'A white drink that comes from cows.', 'I drink milk.', 'milk'],
  ['cake', 'noun', 'A sweet food for a birthday.', 'The cake is sweet.', 'cake'],
  ['cheese', 'noun', 'A food made from milk.', 'I like cheese.', 'cheese'],
  ['pizza', 'noun', 'A round, flat bread with cheese and tomato on top.', 'The pizza is hot.', 'pizza'],
  ['ice cream', 'noun', 'A cold, sweet food.', 'I like ice cream.', 'ice_cream'],
  ['teddy', 'noun', 'A soft toy bear.', 'My teddy is soft.', 'teddy'],
  ['car', 'noun', 'A vehicle with four wheels.', 'The car is fast.', 'car'],
  ['train', 'noun', 'A long vehicle that goes on rails.', 'The train is long.', 'train'],
  ['blocks', 'noun', 'Little pieces that you stack to build things.', 'I build with blocks.', 'blocks'],
]);
