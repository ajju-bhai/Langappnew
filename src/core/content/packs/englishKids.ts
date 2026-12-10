import type { ContentPack, Course, LetterTraceExercise } from '../types';
import { listenTap, pictureMatch, soundPick } from './helpers';

/** Uppercase letter strokes in a 300x330 box, listed in the order a child should draw them. */
const STROKES: Record<string, string[]> = {
  S: ['M 212 92 C 196 50 92 52 92 108 C 92 164 214 150 214 216 C 214 280 104 282 82 236'],
  A: ['M 150 52 L 66 280', 'M 150 52 L 234 280', 'M 98 196 L 202 196'],
  T: ['M 66 62 L 234 62', 'M 150 62 L 150 280'],
  P: ['M 100 62 L 100 280', 'M 100 62 L 156 62 C 232 62 232 172 156 172 L 100 172'],
  I: ['M 106 62 L 194 62', 'M 150 62 L 150 280', 'M 106 280 L 194 280'],
  N: ['M 80 280 L 80 62', 'M 80 62 L 220 280', 'M 220 280 L 220 62'],
};

function trace(id: string, letter: string, word: string, imageId: string): LetterTraceExercise {
  return { id, type: 'letter_trace', letter, strokes: STROKES[letter]!, word, imageId };
}

const P = 'ek'; // id prefix

const soundsAndLetters = {
  id: `${P}.u1`,
  title: 'Sounds & Letters',
  goalTags: ['everyday' as const],
  imageId: 'apple',
  lessons: [
    {
      id: `${P}.u1.l1`,
      title: 'Letters S and A',
      words: ['sun', 'apple'],
      exercises: [
        trace(`${P}.u1.l1.e1`, 'S', 'sun', 'sun'),
        pictureMatch(`${P}.u1.l1.e2`, 'sun', 'sun', ['pig', 'nest'], 0),
        trace(`${P}.u1.l1.e3`, 'A', 'apple', 'apple'),
        pictureMatch(`${P}.u1.l1.e4`, 'apple', 'apple', ['igloo', 'tiger'], 1),
        listenTap(`${P}.u1.l1.e5`, 'sun', 'sun', ['apple', 'tiger'], 2),
        listenTap(`${P}.u1.l1.e6`, 'apple', 'apple', ['sun', 'pig'], 0),
        soundPick(`${P}.u1.l1.e7`, 'sun', ['fun', 'sun', 'run'], 'Listen for the s sound at the start.'),
      ],
    },
    {
      id: `${P}.u1.l2`,
      title: 'Letters T and P',
      words: ['tiger', 'pig'],
      exercises: [
        trace(`${P}.u1.l2.e1`, 'T', 'tiger', 'tiger'),
        pictureMatch(`${P}.u1.l2.e2`, 'tiger', 'tiger', ['sun', 'apple'], 2),
        trace(`${P}.u1.l2.e3`, 'P', 'pig', 'pig'),
        pictureMatch(`${P}.u1.l2.e4`, 'pig', 'pig', ['nest', 'igloo'], 0),
        listenTap(`${P}.u1.l2.e5`, 'tiger', 'tiger', ['pig', 'nest'], 1),
        listenTap(`${P}.u1.l2.e6`, 'pig', 'pig', ['apple', 'sun'], 2),
        soundPick(`${P}.u1.l2.e7`, 'pig', ['big', 'pig', 'dig'], 'Listen for the p sound at the start.'),
      ],
    },
    {
      id: `${P}.u1.l3`,
      title: 'Letters I and N',
      words: ['igloo', 'nest'],
      exercises: [
        trace(`${P}.u1.l3.e1`, 'I', 'igloo', 'igloo'),
        pictureMatch(`${P}.u1.l3.e2`, 'igloo', 'igloo', ['tiger', 'pig'], 1),
        trace(`${P}.u1.l3.e3`, 'N', 'nest', 'nest'),
        pictureMatch(`${P}.u1.l3.e4`, 'nest', 'nest', ['apple', 'sun'], 2),
        listenTap(`${P}.u1.l3.e5`, 'igloo', 'igloo', ['nest', 'apple'], 0),
        listenTap(`${P}.u1.l3.e6`, 'nest', 'nest', ['igloo', 'pig'], 1),
        soundPick(`${P}.u1.l3.e7`, 'nest', ['best', 'rest', 'nest'], 'Listen for the n sound at the start.'),
      ],
    },
  ],
};

const firstWords = {
  id: `${P}.u2`,
  title: 'First Words',
  goalTags: ['everyday' as const],
  imageId: 'cat',
  lessons: [
    {
      id: `${P}.u2.l1`,
      title: 'cat and dog',
      words: ['cat', 'dog'],
      exercises: [
        soundPick(`${P}.u2.l1.e1`, 'cat', ['cot', 'cat', 'cut'], 'Blend the sounds: c - a - t.'),
        pictureMatch(`${P}.u2.l1.e2`, 'cat', 'cat', ['dog', 'hen'], 0),
        listenTap(`${P}.u2.l1.e3`, 'cat', 'cat', ['pig', 'dog'], 2),
        soundPick(`${P}.u2.l1.e4`, 'dog', ['dig', 'dug', 'dog'], 'Blend the sounds: d - o - g.'),
        pictureMatch(`${P}.u2.l1.e5`, 'dog', 'dog', ['cat', 'pig'], 1),
        listenTap(`${P}.u2.l1.e6`, 'dog', 'dog', ['hen', 'cat'], 0),
      ],
    },
    {
      id: `${P}.u2.l2`,
      title: 'sat and pin',
      words: ['sat', 'pin'],
      exercises: [
        soundPick(`${P}.u2.l2.e1`, 'sat', ['sit', 'set', 'sat'], 'Blend the sounds: s - a - t.'),
        pictureMatch(`${P}.u2.l2.e2`, 'sat', 'sat', ['pin', 'map'], 1),
        listenTap(`${P}.u2.l2.e3`, 'sat', 'sat', ['cat', 'pin'], 2),
        soundPick(`${P}.u2.l2.e4`, 'pin', ['pan', 'pin', 'pen'], 'Blend the sounds: p - i - n.'),
        pictureMatch(`${P}.u2.l2.e5`, 'pin', 'pin', ['sat', 'hen'], 0),
        listenTap(`${P}.u2.l2.e6`, 'pin', 'pin', ['map', 'sat'], 1),
      ],
    },
    {
      id: `${P}.u2.l3`,
      title: 'map and hen',
      words: ['map', 'hen'],
      exercises: [
        soundPick(`${P}.u2.l3.e1`, 'map', ['mop', 'mat', 'map'], 'Blend the sounds: m - a - p.'),
        pictureMatch(`${P}.u2.l3.e2`, 'map', 'map', ['hen', 'dog'], 2),
        listenTap(`${P}.u2.l3.e3`, 'map', 'map', ['pin', 'cat'], 0),
        soundPick(`${P}.u2.l3.e4`, 'hen', ['hat', 'hen', 'hit'], 'Blend the sounds: h - e - n.'),
        pictureMatch(`${P}.u2.l3.e5`, 'hen', 'hen', ['map', 'sat'], 1),
        listenTap(`${P}.u2.l3.e6`, 'hen', 'hen', ['dog', 'map'], 2),
      ],
    },
  ],
};

const coloursAndNumbers = {
  id: `${P}.u3`,
  title: 'Colours & Numbers',
  goalTags: ['everyday' as const],
  imageId: 'num3',
  lessons: [
    {
      id: `${P}.u3.l1`,
      title: 'Colours',
      words: ['red', 'blue', 'green', 'yellow'],
      exercises: [
        pictureMatch(`${P}.u3.l1.e1`, 'red', 'red', ['blue', 'green'], 0),
        pictureMatch(`${P}.u3.l1.e2`, 'blue', 'blue', ['yellow', 'red'], 1),
        pictureMatch(`${P}.u3.l1.e3`, 'green', 'green', ['red', 'yellow'], 2),
        pictureMatch(`${P}.u3.l1.e4`, 'yellow', 'yellow', ['green', 'blue'], 1),
        listenTap(`${P}.u3.l1.e5`, 'green', 'green', ['blue', 'yellow', 'red'], 0),
        listenTap(`${P}.u3.l1.e6`, 'red', 'red', ['yellow', 'green', 'blue'], 3),
      ],
    },
    {
      id: `${P}.u3.l2`,
      title: 'Numbers 1 to 3',
      words: ['one', 'two', 'three'],
      exercises: [
        pictureMatch(`${P}.u3.l2.e1`, 'one', 'num1', ['num2', 'num3'], 0),
        pictureMatch(`${P}.u3.l2.e2`, 'two', 'num2', ['num3', 'num1'], 1),
        pictureMatch(`${P}.u3.l2.e3`, 'three', 'num3', ['num1', 'num2'], 2),
        listenTap(`${P}.u3.l2.e4`, 'two', 'num2', ['num1', 'num3'], 1),
        listenTap(`${P}.u3.l2.e5`, 'three', 'num3', ['num2', 'num1'], 0),
        listenTap(`${P}.u3.l2.e6`, 'one', 'num1', ['num3', 'num2'], 2),
      ],
    },
    {
      id: `${P}.u3.l3`,
      title: 'Numbers 4 and 5',
      words: ['four', 'five'],
      exercises: [
        pictureMatch(`${P}.u3.l3.e1`, 'four', 'num4', ['num5', 'num2'], 0),
        pictureMatch(`${P}.u3.l3.e2`, 'five', 'num5', ['num3', 'num4'], 2),
        listenTap(`${P}.u3.l3.e3`, 'four', 'num4', ['num1', 'num5'], 1),
        listenTap(`${P}.u3.l3.e4`, 'five', 'num5', ['num4', 'num2'], 0),
        pictureMatch(`${P}.u3.l3.e5`, 'three', 'num3', ['num4', 'num5'], 1),
        listenTap(`${P}.u3.l3.e6`, 'two', 'num2', ['num5', 'num4'], 2),
      ],
    },
  ],
};

const littleReader = {
  id: `${P}.u4`,
  title: 'Little Reader',
  goalTags: ['everyday' as const],
  imageId: 'owl',
  lessons: [
    {
      id: `${P}.u4.l1`,
      title: 'Short sentences',
      words: ['sat', 'big', 'see'],
      exercises: [
        pictureMatch(`${P}.u4.l1.e1`, 'A cat sat.', 'cat', ['dog', 'pig'], 0),
        pictureMatch(`${P}.u4.l1.e2`, 'The dog is big.', 'dog', ['cat', 'hen'], 1),
        pictureMatch(`${P}.u4.l1.e3`, 'I see the sun.', 'sun', ['apple', 'igloo'], 2),
        pictureMatch(`${P}.u4.l1.e4`, 'The pig is pink.', 'pig', ['tiger', 'hen'], 0),
        listenTap(`${P}.u4.l1.e5`, 'The hen sat.', 'hen', ['pig', 'dog'], 1),
        listenTap(`${P}.u4.l1.e6`, 'I see a nest.', 'nest', ['igloo', 'apple'], 2),
      ],
    },
    {
      id: `${P}.u4.l2`,
      title: 'More sentences',
      words: ['have', 'can', 'hot', 'cold'],
      exercises: [
        pictureMatch(`${P}.u4.l2.e1`, 'I can see a map.', 'map', ['pin', 'nest'], 0),
        pictureMatch(`${P}.u4.l2.e2`, 'The tiger is big.', 'tiger', ['cat', 'dog'], 2),
        pictureMatch(`${P}.u4.l2.e3`, 'I have an apple.', 'apple', ['sun', 'igloo'], 1),
        pictureMatch(`${P}.u4.l2.e4`, 'The igloo is cold.', 'igloo', ['nest', 'sun'], 0),
        listenTap(`${P}.u4.l2.e5`, 'The sun is hot.', 'sun', ['igloo', 'apple'], 1),
        listenTap(`${P}.u4.l2.e6`, 'A pin is sharp.', 'pin', ['map', 'hen'], 2),
      ],
    },
  ],
};

export const englishKidsCourse: Course = {
  id: 'en-kids',
  title: 'English for Kids',
  track: 'kids',
  sourceLang: 'any',
  targetLang: 'en',
  levels: [
    { id: `${P}.pre`, cefr: 'PRE_A1', title: 'Getting Started', units: [soundsAndLetters, firstWords, coloursAndNumbers] },
    { id: `${P}.a1`, cefr: 'A1', title: 'First Reading', units: [littleReader] },
  ],
};

export const englishKidsPack: ContentPack = {
  manifest: { id: 'en-kids', version: 1, title: 'English for Kids' },
  languages: [{ code: 'en', name: 'English', nativeName: 'English', ttsLocale: 'en-US' }],
  courses: [englishKidsCourse],
};
