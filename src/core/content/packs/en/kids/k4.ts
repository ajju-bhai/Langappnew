import type { ExerciseDraft, GlossaryEntry, Level } from '../../../types';
import { buildLevel, comingSoonUnit, ex, lesson, unit, type LessonDraft } from '../builders';
import { clozePic, glossaryFrom, listen, match, take } from './helpers';

/**
 * One sentence fact: [sentence, picture, word to hide in the gap question, two wrong gap words, one wrong word tile].
 * The sentence ends with a full stop; sentence-order tiles are the words without it.
 */
type Fact = [sentence: string, image: string, gap: string, wrongGap: [string, string], wrongTile: string];

const ALL_IMAGES = ['cat', 'dog', 'pig', 'hen', 'sun', 'apple', 'fish', 'bus', 'ball', 'cake', 'milk', 'frog', 'bird', 'run', 'swim', 'sing', 'jump'];

function factLesson(title: string, objectives: string[], words: string[], facts: Fact[], n: number): LessonDraft {
  const tokens = (f: Fact) => f[0].replace(/[.?!]$/, '').split(' ');
  const wrongPics = (f: Fact, seed: number) => take(ALL_IMAGES, 2, seed, [f[1]]);
  const order = (f: Fact) => ex.sentenceOrder(tokens(f), [f[4]]);
  const say = (f: Fact) => ex.speakSentence(f[0], { imageId: f[1], audioFirst: true });
  const gap = (f: Fact, seed: number) => {
    const options = [...f[3]];
    const at = seed % 3;
    options.splice(at, 0, f[2]);
    return clozePic(f[0].replace(f[2], '___'), f[2], options, f[1]);
  };
  const [f0, f1, f2, f3] = [facts[0]!, facts[1]!, facts[2]!, facts[3]!];
  const exercises: ExerciseDraft[] = [
    listen(f0[0], f0[1], wrongPics(f0, n), n),
    order(f0),
    say(f0),
    match(f1[0], f1[1], wrongPics(f1, n + 3), n + 1),
    order(f1),
    listen(f2[0], f2[1], wrongPics(f2, n + 6), n + 2),
    gap(f2, n),
    say(f3),
    gap(f1, n + 1),
  ];
  return lesson({ title, objectives, skill: 'reading', words }, exercises);
}

let n = 0;
const L = (title: string, objectives: string[], words: string[], facts: Fact[]) => factLesson(title, objectives, words, facts, n++);

const units = [
  unit(
    { title: 'This is a ...', description: 'Say what things are with "This is a ..." and "This is an ...".', objectives: ['Read and say "This is a ..."', 'Use a or an', 'Put a sentence in order'], skills: ['reading', 'speaking'], imageId: 'cat' },
    [
      L('This is a cat', ['Read and say "This is a cat."', 'Put the words in order'], ['cat', 'dog', 'pig', 'hen'], [
        ['This is a cat.', 'cat', 'cat', ['dog', 'pig'], 'the'],
        ['This is a dog.', 'dog', 'dog', ['cat', 'hen'], 'an'],
        ['This is a pig.', 'pig', 'pig', ['hen', 'cat'], 'it'],
        ['This is a hen.', 'hen', 'hen', ['pig', 'dog'], 'the'],
      ]),
      L('This is an apple', ['Use "an" before a, e, i, o, u sounds', 'Say "This is an apple."'], ['apple', 'egg', 'octopus', 'umbrella'], [
        ['This is an apple.', 'apple', 'apple', ['egg', 'umbrella'], 'a'],
        ['This is an egg.', 'egg', 'egg', ['apple', 'octopus'], 'a'],
        ['This is an octopus.', 'octopus', 'octopus', ['egg', 'apple'], 'a'],
        ['This is an umbrella.', 'umbrella', 'umbrella', ['octopus', 'egg'], 'a'],
      ]),
      L('What is this?', ['Name a picture in a full sentence', 'Choose a or an'], ['sun', 'bus', 'ball', 'fish'], [
        ['This is a sun.', 'sun', 'sun', ['bus', 'ball'], 'an'],
        ['This is a bus.', 'bus', 'bus', ['fish', 'sun'], 'an'],
        ['This is a ball.', 'ball', 'ball', ['bus', 'fish'], 'an'],
        ['This is a fish.', 'fish', 'fish', ['ball', 'sun'], 'an'],
      ]),
    ],
  ),
  unit(
    { title: 'I can ...', description: 'Say what you can do with "I can ...".', objectives: ['Read and say "I can ..."', 'Match actions to pictures', 'Put a sentence in order'], skills: ['reading', 'speaking'], imageId: 'run' },
    [
      L('I can run', ['Say "I can run, jump, swim and sing."', 'Put the words in order'], ['run', 'jump', 'swim', 'sing'], [
        ['I can run.', 'run', 'run', ['jump', 'swim'], 'am'],
        ['I can jump.', 'jump', 'jump', ['run', 'sing'], 'am'],
        ['I can swim.', 'swim', 'swim', ['sing', 'run'], 'am'],
        ['I can sing.', 'sing', 'sing', ['swim', 'jump'], 'am'],
      ]),
      L('I can dance', ['Say "I can walk, dance, read and write."', 'Match the sentence to the picture'], ['walk', 'dance', 'read', 'write'], [
        ['I can walk.', 'walk', 'walk', ['dance', 'read'], 'is'],
        ['I can dance.', 'dance', 'dance', ['walk', 'write'], 'is'],
        ['I can read.', 'read', 'read', ['write', 'walk'], 'is'],
        ['I can write.', 'write', 'write', ['read', 'dance'], 'is'],
      ]),
      L('I can eat', ['Say "I can eat, drink and sleep."', 'Fill in the missing word'], ['eat', 'drink', 'sleep', 'jump'], [
        ['I can eat.', 'eat', 'eat', ['drink', 'sleep'], 'we'],
        ['I can drink.', 'drink', 'drink', ['eat', 'sleep'], 'we'],
        ['I can sleep.', 'sleep', 'sleep', ['drink', 'eat'], 'we'],
        ['I can jump.', 'jump', 'jump', ['sleep', 'drink'], 'we'],
      ]),
    ],
  ),
  unit(
    { title: 'I like ...', description: 'Say what you like with "I like ...".', objectives: ['Read and say "I like ..."', 'Name food and toys in a sentence', 'Put a sentence in order'], skills: ['reading', 'speaking'], imageId: 'heart' },
    [
      L('I like pizza', ['Say "I like pizza, cake, milk and bread."', 'Put the words in order'], ['pizza', 'cake', 'milk', 'bread'], [
        ['I like pizza.', 'pizza', 'pizza', ['cake', 'milk'], 'likes'],
        ['I like cake.', 'cake', 'cake', ['pizza', 'bread'], 'likes'],
        ['I like milk.', 'milk', 'milk', ['bread', 'cake'], 'likes'],
        ['I like bread.', 'bread', 'bread', ['milk', 'pizza'], 'likes'],
      ]),
      L('I like ice cream', ['Say "I like ice cream, bananas and cheese."', 'Match the sentence to the picture'], ['ice cream', 'banana', 'apple', 'cheese'], [
        ['I like ice cream.', 'ice_cream', 'ice cream', ['cheese', 'apple'], 'likes'],
        ['I like bananas.', 'banana', 'bananas', ['apples', 'cheese'], 'likes'],
        ['I like apples.', 'apple', 'apples', ['bananas', 'cheese'], 'likes'],
        ['I like cheese.', 'cheese', 'cheese', ['bread', 'milk'], 'likes'],
      ]),
      L('I like my toys and pets', ['Say "I like my dog."', 'Use "my" in a sentence'], ['dog', 'cat', 'ball', 'teddy'], [
        ['I like my dog.', 'dog', 'dog', ['cat', 'ball'], 'the'],
        ['I like my cat.', 'cat', 'cat', ['dog', 'teddy'], 'the'],
        ['I like my ball.', 'ball', 'ball', ['teddy', 'dog'], 'the'],
        ['I like my teddy.', 'teddy', 'teddy', ['ball', 'cat'], 'the'],
      ]),
    ],
  ),
  unit(
    { title: 'It is big, small, hot, red', description: 'Describe things with words like big, small, hot, cold and colours.', objectives: ['Read and say "The ... is big/small/hot/cold"', 'Say a colour in a sentence', 'Put a sentence in order'], skills: ['reading', 'speaking'], imageId: 'elephant' },
    [
      L('Big and small', ['Say "The elephant is big."', 'Say "The ant is small."'], ['big', 'small', 'elephant', 'ant'], [
        ['The elephant is big.', 'elephant', 'big', ['small', 'hot'], 'are'],
        ['The ant is small.', 'ant', 'small', ['big', 'cold'], 'are'],
        ['The giraffe is big.', 'giraffe', 'big', ['small', 'red'], 'are'],
        ['The mouse is small.', 'mouse', 'small', ['big', 'hot'], 'are'],
      ]),
      L('Hot and cold', ['Say "The sun is hot."', 'Say "The snow is cold."'], ['hot', 'cold', 'sun', 'snow'], [
        ['The sun is hot.', 'sun', 'hot', ['cold', 'big'], 'are'],
        ['The snow is cold.', 'snow', 'cold', ['hot', 'small'], 'are'],
        ['The fire is hot.', 'fire', 'hot', ['cold', 'small'], 'are'],
        ['The ice cream is cold.', 'ice_cream', 'cold', ['hot', 'big'], 'are'],
      ]),
      L('Colours in sentences', ['Say "The apple is red."', 'Use a colour word in a sentence'], ['red', 'green', 'yellow', 'blue'], [
        ['The apple is red.', 'apple', 'red', ['green', 'blue'], 'are'],
        ['The frog is green.', 'frog', 'green', ['red', 'yellow'], 'are'],
        ['The banana is yellow.', 'banana', 'yellow', ['blue', 'red'], 'are'],
        ['The whale is blue.', 'whale', 'blue', ['yellow', 'green'], 'are'],
      ]),
    ],
  ),
  comingSoonUnit({ title: 'Where is it?', description: 'Say where things are with in, on and under.', objectives: ['Say where something is with in, on and under'], skills: ['reading'], imageId: 'box' }),
  comingSoonUnit({ title: 'Is it a ...?', description: 'Ask and answer easy questions: "Is it a cat?" "Yes, it is."', objectives: ['Ask and answer "Is it a ...?"'], skills: ['speaking'], imageId: 'owl' }),
];

export const level: Level = buildLevel(
  'en-kids',
  {
    code: 'K4',
    cefr: 'A1',
    title: 'Simple Sentences',
    description: 'Put words together to say and read your first sentences.',
    canDo: ['I can say what something is.', 'I can say what I can do and what I like.', 'I can describe a picture with a short sentence.'],
  },
  units,
);

/** Glossary entries for this level's words. */
export const glossary: GlossaryEntry[] = glossaryFrom([
  ['run', 'verb', 'To move fast on your feet.', 'I can run.', 'run'],
  ['jump', 'verb', 'To push yourself up off the ground.', 'I can jump.', 'jump'],
  ['swim', 'verb', 'To move through water.', 'I can swim.', 'swim'],
  ['sing', 'verb', 'To make music with your voice.', 'I can sing.', 'sing'],
  ['walk', 'verb', 'To move on your feet, not very fast.', 'I can walk.', 'walk'],
  ['dance', 'verb', 'To move to music.', 'I can dance.', 'dance'],
  ['read', 'verb', 'To look at words and say what they mean.', 'I can read.', 'read'],
  ['write', 'verb', 'To make words with a pen or a pencil.', 'I can write.', 'write'],
  ['eat', 'verb', 'To put food in your mouth and swallow it.', 'I can eat.', 'eat'],
  ['drink', 'verb', 'To take water or milk into your mouth.', 'I can drink.', 'drink'],
  ['sleep', 'verb', 'To rest with your eyes closed.', 'I can sleep.', 'sleep'],
  ['big', 'adjective', 'Large in size.', 'The elephant is big.', 'elephant'],
  ['small', 'adjective', 'Not big. Little.', 'The ant is small.', 'ant'],
  ['hot', 'adjective', 'Very warm.', 'The sun is hot.', 'sun'],
  ['cold', 'adjective', 'Not warm.', 'The snow is cold.', 'snow'],
  ['elephant', 'noun', 'A very big grey animal with a long trunk.', 'The elephant is big.', 'elephant'],
  ['ant', 'noun', 'A tiny insect that works hard.', 'The ant is small.', 'ant'],
  ['snow', 'noun', 'Soft white flakes that fall when it is very cold.', 'The snow is cold.', 'snow'],
  ['bird', 'noun', 'An animal with feathers and wings.', 'I see a bird.', 'bird'],
  ['frog', 'noun', 'A small green animal that hops and lives near water.', 'The frog is green.', 'frog'],
  ['whale', 'noun', 'A huge animal that lives in the sea.', 'The whale is blue.', 'whale'],
  ['giraffe', 'noun', 'A tall animal with a very long neck.', 'The giraffe is big.', 'giraffe'],
  ['mouse', 'noun', 'A tiny animal with a long tail.', 'The mouse is small.', 'mouse'],
  ['fire', 'noun', 'Hot, bright flames.', 'The fire is hot.', 'fire'],
]);
