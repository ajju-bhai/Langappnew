import type { GlossaryEntry, Level } from '../../../types';
import { buildLevel, ex, lesson, unit } from '../builders';

export const level: Level = buildLevel(
  'en-kids',
  {
    code: 'K4',
    cefr: 'A1',
    title: 'Simple Sentences',
    description: 'Read and say simple sentences about the world around you.',
    canDo: ['I can read a short sentence with a picture.'],
  },
  [
    unit(
      {
        title: 'Little reader',
        description: 'Read and listen to short sentences and find the matching picture.',
        objectives: ['Understand short sentences', 'Match a sentence to a picture'],
        goalTags: ['everyday'],
        imageId: 'owl',
      },
      [
      lesson(
        { title: 'Short sentences', objectives: ['Read short sentences', 'Match sentences to pictures'], skill: 'reading', words: ['sat', 'big', 'see'] },
        [
        ex.pictureMatch('A cat sat.', 'cat', ['dog', 'pig'], 0),
        ex.pictureMatch('The dog is big.', 'dog', ['cat', 'hen'], 1),
        ex.pictureMatch('I see the sun.', 'sun', ['apple', 'igloo'], 2),
        ex.pictureMatch('The pig is pink.', 'pig', ['tiger', 'hen'], 0),
        ex.listenTap('The hen sat.', 'hen', ['pig', 'dog'], 1),
        ex.listenTap('I see a nest.', 'nest', ['igloo', 'apple'], 2),
        ],
      ),
      lesson(
        { title: 'More sentences', objectives: ['Read more sentences', 'Use can, have, hot and cold'], skill: 'reading', words: ['have', 'can', 'hot', 'cold'] },
        [
        ex.pictureMatch('I can see a map.', 'map', ['pin', 'nest'], 0),
        ex.pictureMatch('The tiger is big.', 'tiger', ['cat', 'dog'], 2),
        ex.pictureMatch('I have an apple.', 'apple', ['sun', 'igloo'], 1),
        ex.pictureMatch('The igloo is cold.', 'igloo', ['nest', 'sun'], 0),
        ex.listenTap('The sun is hot.', 'sun', ['igloo', 'apple'], 1),
        ex.listenTap('A pin is sharp.', 'pin', ['map', 'hen'], 2),
        ],
      ),
      ],
    ),
  ],
);

/** Glossary entries for this level's words. Add new entries here, next to the lessons that use them. */
export const glossary: GlossaryEntry[] = [
  { word: 'big', pos: 'adjective', meaning: 'Large in size.', example: 'The tiger is big.' },
  { word: 'see', pos: 'verb', meaning: 'To look at something with your eyes.', example: 'I see the sun.' },
  { word: 'have', pos: 'verb', meaning: 'To own or hold something.', example: 'I have an apple.' },
  { word: 'can', pos: 'verb', meaning: 'Used to say that you are able to do something.', example: 'I can see a map.' },
  { word: 'hot', pos: 'adjective', meaning: 'Very warm.', example: 'The sun is hot.', antonyms: ['cold'] },
  { word: 'cold', pos: 'adjective', meaning: 'Not warm.', example: 'The igloo is cold.', antonyms: ['hot'] },
];
