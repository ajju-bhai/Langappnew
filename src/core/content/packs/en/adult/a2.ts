import type { GlossaryEntry, Level } from '../../../types';
import { buildLevel, ex, lesson, unit } from '../builders';

export const level: Level = buildLevel(
  'en-adult',
  {
    code: 'A2',
    cefr: 'A2',
    title: 'Telling Stories',
    description: 'Describe past events, plans and experiences in simple connected sentences.',
    canDo: ['I can talk about what I did yesterday.', 'I can ask simple questions about the past.'],
  },
  [
    unit(
      {
        title: 'Past Events',
        description: 'Talk about finished actions with the past simple.',
        objectives: ['Form the past simple of regular verbs', 'Use common irregular past forms and did'],
        goalTags: ['everyday'],
        imageId: 'calendar',
      },
      [
      lesson(
        { title: 'Past simple: regular verbs', objectives: ['Add -ed to regular verbs', 'Use time words like yesterday'], skill: 'grammar', words: ['walked', 'played', 'watched'] },
        [
        {
          type: 'grammar_note',
          title: 'Past simple: regular verbs',
          markdown:
            'Use the **past simple** for finished actions in the past.\n\n- Add **-ed**: *walk → walked, play → played*.\n- Verbs ending in -e add **-d**: *like → liked*.\n- Consonant + y becomes **-ied**: *study → studied*.\n\nTime words: *yesterday, last night, two days ago*.',
        },
        ex.cloze('Yesterday I ___ to the market.', 'walked', ['walk', 'walked', 'walking']),
        ex.mc('What is the past simple of "play"?', ['played', 'plaied', 'plays', 'playd'], 0),
        ex.tiles('Say: We watched a film last night.', ['We', 'watched', 'a', 'film', 'last', 'night'], ['watch', 'watching']),
        ex.typeAnswer('Type the past simple of "study".', ['studied'], true),
        ex.cloze('They ___ football on Sunday.', 'played', ['play', 'played', 'plays']),
        ],
      ),
      lesson(
        { title: 'Past simple: irregular verbs', objectives: ['Use went, saw, ate and bought', 'Ask questions with did'], skill: 'grammar', words: ['went', 'saw', 'ate', 'bought'] },
        [
        {
          type: 'grammar_note',
          title: 'Irregular past forms and "did"',
          markdown:
            'Many common verbs are **irregular**. Learn them as pairs:\n\n- go → **went**\n- see → **saw**\n- eat → **ate**\n- buy → **bought**\n\nQuestions and negatives use **did** + base verb: *Did you go? I did not (didn\'t) go.*',
        },
        ex.mc('What is the past simple of "go"?', ['went', 'goed', 'gone', 'going'], 0),
        ex.cloze('I ___ a great film last weekend.', 'saw', ['see', 'saw', 'seen']),
        ex.tiles('Say: We ate dinner at eight.', ['We', 'ate', 'dinner', 'at', 'eight'], ['eat', 'eaten']),
        ex.typeAnswer('Type the past simple of "buy".', ['bought'], true),
        ex.mc('Which question is correct?',
          ['Did you go to the party?', 'Did you went to the party?', 'Do you went to the party?', 'Did you gone to the party?'], 0,
          'After "did", use the base verb: "Did you go?"'),
        ex.cloze('Did you ___ the news yesterday?', 'see', ['see', 'saw', 'seen']),
        ],
      ),
      ],
    ),
  ],
);

/** Glossary entries for this level's words. Add new entries here, next to the lessons that use them. */
export const glossary: GlossaryEntry[] = [
  { word: 'walked', pos: 'verb', meaning: 'Past of walk: moved on foot.', example: 'Yesterday I walked to the market.' },
  { word: 'played', pos: 'verb', meaning: 'Past of play: took part in a game or had fun.', example: 'They played football on Sunday.' },
  { word: 'watched', pos: 'verb', meaning: 'Past of watch: looked at something for a time.', example: 'We watched a film last night.' },
  { word: 'went', pos: 'verb', meaning: 'Past of go.', example: 'We went to the beach.' },
  { word: 'saw', pos: 'verb', meaning: 'Past of see.', example: 'I saw a great film.' },
  { word: 'ate', pos: 'verb', meaning: 'Past of eat.', example: 'We ate dinner at eight.' },
  { word: 'bought', pos: 'verb', meaning: 'Past of buy.', example: 'She bought a new phone.' },
];
