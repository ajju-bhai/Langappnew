import type { GlossaryEntry, Level } from '../../../types';
import { buildLevel, ex, lesson, unit } from '../builders';

const STROKES: Record<string, string[]> = {
  S: ['M 212 92 C 196 50 92 52 92 108 C 92 164 214 150 214 216 C 214 280 104 282 82 236'],
  A: ['M 150 52 L 66 280', 'M 150 52 L 234 280', 'M 98 196 L 202 196'],
  T: ['M 66 62 L 234 62', 'M 150 62 L 150 280'],
  P: ['M 100 62 L 100 280', 'M 100 62 L 156 62 C 232 62 232 172 156 172 L 100 172'],
  I: ['M 106 62 L 194 62', 'M 150 62 L 150 280', 'M 106 280 L 194 280'],
  N: ['M 80 280 L 80 62', 'M 80 62 L 220 280', 'M 220 280 L 220 62'],
};


function trace(letter: string, word: string, imageId: string) {
  return ex.letterTrace(letter, STROKES[letter]!, word, imageId);
}

export const level: Level = buildLevel(
  'en-kids',
  {
    code: 'K1',
    cefr: 'PRE_A1',
    title: 'Letters & Sounds',
    description: 'Learn the first letters, the sounds they make and how to write them.',
    canDo: ['I can say the sounds of the first letters.', 'I can trace letters.', 'I can match a sound to a picture.'],
  },
  [
    unit(
      {
        title: 'Sounds: s a t p i n',
        description: 'Meet six letters, hear the sound each one makes and trace them with your finger.',
        objectives: ['Say the sounds /s/ /a/ /t/ /p/ /i/ /n/', 'Trace the letters S A T P I N', 'Match each letter sound to a picture'],
        goalTags: ['everyday'],
        imageId: 'apple',
      },
      [
      lesson(
        { title: 'Letters S and A', objectives: ['Say and trace S and A', 'Match /s/ and /a/ to pictures'], skill: 'phonics', words: ['sun', 'apple'] },
        [
        trace('S', 'sun', 'sun'),
        ex.pictureMatch('sun', 'sun', ['pig', 'nest'], 0),
        trace('A', 'apple', 'apple'),
        ex.pictureMatch('apple', 'apple', ['igloo', 'tiger'], 1),
        ex.listenTap('sun', 'sun', ['apple', 'tiger'], 2),
        ex.listenTap('apple', 'apple', ['sun', 'pig'], 0),
        ex.soundPick('sun', ['fun', 'sun', 'run'], 'Listen for the s sound at the start.'),
        ],
      ),
      lesson(
        { title: 'Letters T and P', objectives: ['Say and trace T and P', 'Match /t/ and /p/ to pictures'], skill: 'phonics', words: ['tiger', 'pig'] },
        [
        trace('T', 'tiger', 'tiger'),
        ex.pictureMatch('tiger', 'tiger', ['sun', 'apple'], 2),
        trace('P', 'pig', 'pig'),
        ex.pictureMatch('pig', 'pig', ['nest', 'igloo'], 0),
        ex.listenTap('tiger', 'tiger', ['pig', 'nest'], 1),
        ex.listenTap('pig', 'pig', ['apple', 'sun'], 2),
        ex.soundPick('pig', ['big', 'pig', 'dig'], 'Listen for the p sound at the start.'),
        ],
      ),
      lesson(
        { title: 'Letters I and N', objectives: ['Say and trace I and N', 'Match /i/ and /n/ to pictures'], skill: 'phonics', words: ['igloo', 'nest'] },
        [
        trace('I', 'igloo', 'igloo'),
        ex.pictureMatch('igloo', 'igloo', ['tiger', 'pig'], 1),
        trace('N', 'nest', 'nest'),
        ex.pictureMatch('nest', 'nest', ['apple', 'sun'], 2),
        ex.listenTap('igloo', 'igloo', ['nest', 'apple'], 0),
        ex.listenTap('nest', 'nest', ['igloo', 'pig'], 1),
        ex.soundPick('nest', ['best', 'rest', 'nest'], 'Listen for the n sound at the start.'),
        ],
      ),
      ],
    ),
  ],
);

/** Glossary entries for this level's words. Add new entries here, next to the lessons that use them. */
export const glossary: GlossaryEntry[] = [
  { word: 'sun', pos: 'noun', meaning: 'The bright star in the sky that gives us light and heat.', example: 'The sun is hot.', imageId: 'sun' },
  { word: 'apple', pos: 'noun', meaning: 'A round red or green fruit.', example: 'I have an apple.', imageId: 'apple' },
  { word: 'tiger', pos: 'noun', meaning: 'A big wild cat with orange and black stripes.', example: 'The tiger is big.', imageId: 'tiger' },
  { word: 'pig', pos: 'noun', meaning: 'A farm animal with a curly tail that says oink.', example: 'The pig is pink.', imageId: 'pig' },
  { word: 'igloo', pos: 'noun', meaning: 'A round house made from blocks of snow.', example: 'The igloo is cold.', imageId: 'igloo' },
  { word: 'nest', pos: 'noun', meaning: 'A home that a bird makes from twigs.', example: 'I see a nest.', imageId: 'nest' },
];
