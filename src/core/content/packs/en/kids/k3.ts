import type { GlossaryEntry, Level } from '../../../types';
import { buildLevel, ex, lesson, unit } from '../builders';

export const level: Level = buildLevel(
  'en-kids',
  {
    code: 'K3',
    cefr: 'PRE_A1',
    title: 'Words I Know',
    description: 'Learn colours, numbers and other first words.',
    canDo: ['I can name colours.', 'I can count to five.'],
  },
  [
    unit(
      {
        title: 'Colours & numbers',
        description: 'Learn four colours and the numbers one to five.',
        objectives: ['Name red, blue, green and yellow', 'Count from one to five'],
        goalTags: ['everyday'],
        imageId: 'num3',
      },
      [
      lesson(
        { title: 'Colours', objectives: ['Say four colours', 'Match colours to words'], skill: 'vocabulary', words: ['red', 'blue', 'green', 'yellow'] },
        [
        ex.pictureMatch('red', 'red', ['blue', 'green'], 0),
        ex.pictureMatch('blue', 'blue', ['yellow', 'red'], 1),
        ex.pictureMatch('green', 'green', ['red', 'yellow'], 2),
        ex.pictureMatch('yellow', 'yellow', ['green', 'blue'], 1),
        ex.listenTap('green', 'green', ['blue', 'yellow', 'red'], 0),
        ex.listenTap('red', 'red', ['yellow', 'green', 'blue'], 3),
        ],
      ),
      lesson(
        { title: 'Numbers 1 to 3', objectives: ['Say and match one, two, three'], skill: 'vocabulary', words: ['one', 'two', 'three'] },
        [
        ex.pictureMatch('one', 'num1', ['num2', 'num3'], 0),
        ex.pictureMatch('two', 'num2', ['num3', 'num1'], 1),
        ex.pictureMatch('three', 'num3', ['num1', 'num2'], 2),
        ex.listenTap('two', 'num2', ['num1', 'num3'], 1),
        ex.listenTap('three', 'num3', ['num2', 'num1'], 0),
        ex.listenTap('one', 'num1', ['num3', 'num2'], 2),
        ],
      ),
      lesson(
        { title: 'Numbers 4 and 5', objectives: ['Say and match four and five'], skill: 'vocabulary', words: ['four', 'five'] },
        [
        ex.pictureMatch('four', 'num4', ['num5', 'num2'], 0),
        ex.pictureMatch('five', 'num5', ['num3', 'num4'], 2),
        ex.listenTap('four', 'num4', ['num1', 'num5'], 1),
        ex.listenTap('five', 'num5', ['num4', 'num2'], 0),
        ex.pictureMatch('three', 'num3', ['num4', 'num5'], 1),
        ex.listenTap('two', 'num2', ['num5', 'num4'], 2),
        ],
      ),
      ],
    ),
  ],
);

/** Glossary entries for this level's words. Add new entries here, next to the lessons that use them. */
export const glossary: GlossaryEntry[] = [
  { word: 'red', pos: 'adjective', meaning: 'The colour of a ripe tomato.', example: 'The apple is red.', imageId: 'red' },
  { word: 'blue', pos: 'adjective', meaning: 'The colour of the sky on a clear day.', example: 'The sky is blue.', imageId: 'blue' },
  { word: 'green', pos: 'adjective', meaning: 'The colour of grass.', example: 'The frog is green.', imageId: 'green' },
  { word: 'yellow', pos: 'adjective', meaning: 'The colour of the sun.', example: 'The banana is yellow.', imageId: 'yellow' },
  { word: 'one', pos: 'determiner', meaning: 'The number 1.', example: 'I have one apple.', imageId: 'num1' },
  { word: 'two', pos: 'determiner', meaning: 'The number 2.', example: 'I see two cats.', imageId: 'num2' },
  { word: 'three', pos: 'determiner', meaning: 'The number 3.', example: 'Three pigs sat.', imageId: 'num3' },
  { word: 'four', pos: 'determiner', meaning: 'The number 4.', example: 'I have four pins.', imageId: 'num4' },
  { word: 'five', pos: 'determiner', meaning: 'The number 5.', example: 'Five hens sat.', imageId: 'num5' },
];
