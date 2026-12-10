import type { GlossaryEntry, Level } from '../../../types';
import { buildLevel, ex, lesson, unit } from '../builders';

export const level: Level = buildLevel(
  'en-kids',
  {
    code: 'K2',
    cefr: 'PRE_A1',
    title: 'Blending Words',
    description: 'Blend sounds to read and say short words.',
    canDo: ['I can blend three sounds into a word.', 'I can match a short word to its picture.'],
  },
  [
    unit(
      {
        title: 'Blending first words',
        description: 'Blend sounds together to read short words like cat and dog.',
        objectives: ['Blend three sounds into a word', 'Match short words to pictures'],
        goalTags: ['everyday'],
        imageId: 'cat',
      },
      [
      lesson(
        { title: 'cat and dog', objectives: ['Blend c-a-t and d-o-g', 'Match cat and dog to pictures'], skill: 'phonics', words: ['cat', 'dog'] },
        [
        ex.soundPick('cat', ['cot', 'cat', 'cut'], 'Blend the sounds: c - a - t.'),
        ex.pictureMatch('cat', 'cat', ['dog', 'hen'], 0),
        ex.listenTap('cat', 'cat', ['pig', 'dog'], 2),
        ex.soundPick('dog', ['dig', 'dug', 'dog'], 'Blend the sounds: d - o - g.'),
        ex.pictureMatch('dog', 'dog', ['cat', 'pig'], 1),
        ex.listenTap('dog', 'dog', ['hen', 'cat'], 0),
        ],
      ),
      lesson(
        { title: 'sat and pin', objectives: ['Blend s-a-t and p-i-n', 'Match sat and pin to pictures'], skill: 'phonics', words: ['sat', 'pin'] },
        [
        ex.soundPick('sat', ['sit', 'set', 'sat'], 'Blend the sounds: s - a - t.'),
        ex.pictureMatch('sat', 'sat', ['pin', 'map'], 1),
        ex.listenTap('sat', 'sat', ['cat', 'pin'], 2),
        ex.soundPick('pin', ['pan', 'pin', 'pen'], 'Blend the sounds: p - i - n.'),
        ex.pictureMatch('pin', 'pin', ['sat', 'hen'], 0),
        ex.listenTap('pin', 'pin', ['map', 'sat'], 1),
        ],
      ),
      lesson(
        { title: 'map and hen', objectives: ['Blend m-a-p and h-e-n', 'Match map and hen to pictures'], skill: 'phonics', words: ['map', 'hen'] },
        [
        ex.soundPick('map', ['mop', 'mat', 'map'], 'Blend the sounds: m - a - p.'),
        ex.pictureMatch('map', 'map', ['hen', 'dog'], 2),
        ex.listenTap('map', 'map', ['pin', 'cat'], 0),
        ex.soundPick('hen', ['hat', 'hen', 'hit'], 'Blend the sounds: h - e - n.'),
        ex.pictureMatch('hen', 'hen', ['map', 'sat'], 1),
        ex.listenTap('hen', 'hen', ['dog', 'map'], 2),
        ],
      ),
      ],
    ),
  ],
);

/** Glossary entries for this level's words. Add new entries here, next to the lessons that use them. */
export const glossary: GlossaryEntry[] = [
  { word: 'cat', pos: 'noun', meaning: 'A small furry pet that says meow.', example: 'The cat sat.', imageId: 'cat' },
  { word: 'dog', pos: 'noun', meaning: 'A friendly pet that barks.', example: 'The dog is big.', imageId: 'dog' },
  { word: 'sat', pos: 'verb', meaning: 'Past of sit: rested with your bottom on a seat.', example: 'The hen sat.', imageId: 'sat' },
  { word: 'pin', pos: 'noun', meaning: 'A small sharp metal point used to hold things.', example: 'A pin is sharp.', imageId: 'pin' },
  { word: 'map', pos: 'noun', meaning: 'A drawing that shows where places are.', example: 'I can see a map.', imageId: 'map' },
  { word: 'hen', pos: 'noun', meaning: 'A mother chicken.', example: 'The hen sat.', imageId: 'hen' },
];
