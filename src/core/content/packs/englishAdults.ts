import type { ContentPack, Course, Unit } from '../types';
import { cloze, mc, soundPick, tiles, typeAnswer } from './helpers';

const P = 'ea';

const greetings: Unit = {
  id: `${P}.u1`,
  title: 'Greetings & Introductions',
  goalTags: ['everyday'],
  lessons: [
    {
      id: `${P}.u1.l1`,
      title: 'Hello and goodbye',
      words: ['good morning', 'nice to meet you', 'thank you'],
      exercises: [
        mc(`${P}.u1.l1.e1`, 'Which greeting is best at 8 a.m.?', ['Good morning', 'Good night', 'Good afternoon', 'Goodbye'], 0,
          '"Good morning" is used from waking up until about noon. "Good night" is only for saying goodbye late in the evening.'),
        mc(`${P}.u1.l1.e2`, 'Someone asks, "How are you?" What is a natural reply?',
          ['I\'m fine, thank you. And you?', 'I am twenty years.', 'Yes, please.', 'Nice to meet you.'], 0),
        tiles(`${P}.u1.l1.e3`, 'Tell someone your name is Anna.', ['My', 'name', 'is', 'Anna'], ['am', 'are', 'Anne']),
        cloze(`${P}.u1.l1.e4`, 'It is 9 a.m. Good ___!', 'morning', ['morning', 'evening', 'night']),
        typeAnswer(`${P}.u1.l1.e5`, 'A colleague says "Thank you!" Type a polite reply (two or more words).',
          ['you are welcome', 'you\'re welcome', 'no problem', 'my pleasure', 'not at all']),
        soundPick(`${P}.u1.l1.e6`, 'Nice to meet you', ['Nice to see you', 'Nice to meet you', 'Nice to need you']),
      ],
    },
    {
      id: `${P}.u1.l2`,
      title: 'Introducing yourself',
      words: ['I am', 'she is', 'from'],
      exercises: [
        {
          id: `${P}.u1.l2.e1`,
          type: 'grammar_note',
          title: 'The verb "be": am / is / are',
          markdown:
            'Use **be** to say who you are, where you are from, and what your job is.\n\n- I **am** from Chennai.\n- You **are** a student.\n- He / She / It **is** a teacher.\n- We / They **are** friends.\n\nShort forms are common in speech: *I\'m*, *you\'re*, *she\'s*.',
        },
        cloze(`${P}.u1.l2.e2`, 'I ___ from Chennai.', 'am', ['am', 'is', 'are']),
        cloze(`${P}.u1.l2.e3`, 'She ___ a teacher.', 'is', ['am', 'is', 'are']),
        mc(`${P}.u1.l2.e4`, 'Where are you from?', ['I\'m from India.', 'I\'m twenty.', 'I\'m a doctor.', 'I\'m fine.'], 0,
          '"Where ... from?" asks about your country or city.'),
        tiles(`${P}.u1.l2.e5`, 'Say: He is my friend.', ['He', 'is', 'my', 'friend'], ['are', 'am', 'me']),
        typeAnswer(`${P}.u1.l2.e6`, 'Type the missing word: "My name ___ Ravi."', ['is'], true),
      ],
    },
  ],
};

const cafe: Unit = {
  id: `${P}.u2`,
  title: 'At the Café',
  goalTags: ['travel'],
  lessons: [
    {
      id: `${P}.u2.l1`,
      title: 'Ordering a drink',
      words: ['I would like', 'please', 'bill'],
      exercises: [
        {
          id: `${P}.u2.l1.e1`,
          type: 'conversation_scenario',
          title: 'Ordering at a café',
          turns: [
            { speaker: 'npc', text: 'Good morning! What would you like?' },
            {
              speaker: 'user',
              text: '',
              choices: [
                { text: 'I would like a coffee, please.', correct: true, feedback: 'Perfect. "I would like ..." is the polite, standard way to order.' },
                { text: 'Give me coffee.', correct: false, feedback: 'This sounds rude. Use "I would like ..." and add "please".' },
                { text: 'I am coffee.', correct: false, feedback: '"I am" describes who you are, not what you want.' },
              ],
            },
            { speaker: 'npc', text: 'Of course. Would you like milk or sugar?' },
            {
              speaker: 'user',
              text: '',
              choices: [
                { text: 'Just milk, please.', correct: true, feedback: 'Great: you chose one of the options and kept it polite.' },
                { text: 'Yes, I like.', correct: false, feedback: 'The question is "milk or sugar?", so answer with your choice, not yes or no.' },
                { text: 'Milk is white.', correct: false, feedback: 'That is true, but it does not answer what the waiter asked.' },
              ],
            },
            { speaker: 'npc', text: 'Anything to eat?' },
            {
              speaker: 'user',
              text: '',
              choices: [
                { text: 'No, thank you. That\'s all.', correct: true, feedback: 'Natural and polite. "That\'s all" tells the waiter you have finished ordering.' },
                { text: 'No, thanks you.', correct: false, feedback: 'The correct phrase is "No, thank you" (not "thanks you").' },
                { text: 'I eat not.', correct: false, feedback: 'In English we say "No, thank you" or "I don\'t want anything to eat".' },
              ],
            },
            { speaker: 'npc', text: 'That will be four dollars, please.' },
          ],
        },
        mc(`${P}.u2.l1.e2`, 'Which request is the most polite?',
          ['Can I have the menu, please?', 'Menu now.', 'Give menu.', 'I want menu.'], 0,
          'Use "Can I have ...?" or "Could I have ...?" plus "please".'),
        tiles(`${P}.u2.l1.e3`, 'Politely ask for the bill.', ['Could', 'I', 'have', 'the', 'bill', 'please'], ['Can', 'bills', 'to']),
        cloze(`${P}.u2.l1.e4`, 'I\'d like a cup ___ tea, please.', 'of', ['of', 'for', 'with']),
        typeAnswer(`${P}.u2.l1.e5`, 'Type the word for a hot drink made from roasted beans: "I\'d like a ___, please."', ['coffee']),
        soundPick(`${P}.u2.l1.e6`, 'Could I have the bill, please?', [
          'Could I have the bell, please?',
          'Could I have the bill, please?',
          'Could I have the pill, please?',
        ]),
      ],
    },
    {
      id: `${P}.u2.l2`,
      title: 'Prices and paying',
      words: ['how much', 'card', 'cash'],
      exercises: [
        mc(`${P}.u2.l2.e1`, 'How do you ask the price of something?',
          ['How much is this?', 'How many is this?', 'How long is this?', 'What is price?'], 0,
          'Use "How much" for prices and for things you cannot count.'),
        mc(`${P}.u2.l2.e2`, 'The waiter says "That\'s three fifty." How much is it?', ['$3.50', '$350', '$3.05', '$53'], 0),
        cloze(`${P}.u2.l2.e3`, 'Can I pay ___ card?', 'by', ['by', 'in', 'at']),
        tiles(`${P}.u2.l2.e4`, 'Ask if service is included.', ['Is', 'the', 'service', 'included'], ['Are', 'include']),
        typeAnswer(`${P}.u2.l2.e5`, 'Complete: "Can I have the ___, please?" (the paper that shows how much you must pay)', ['bill', 'check']),
        soundPick(`${P}.u2.l2.e6`, 'How much is this', ['How much is that', 'How much is it', 'How much is this']),
      ],
    },
  ],
};

const work: Unit = {
  id: `${P}.u3`,
  title: 'At Work',
  goalTags: ['work'],
  lessons: [
    {
      id: `${P}.u3.l1`,
      title: 'Daily routines (present simple)',
      words: ['start', 'work', 'check emails'],
      exercises: [
        {
          id: `${P}.u3.l1.e1`,
          type: 'grammar_note',
          title: 'Present simple: habits and routines',
          markdown:
            'Use the **present simple** for routines and facts.\n\n- I / you / we / they: base verb. *I work. They start at nine.*\n- He / she / it: add **-s**. *She works. He starts at nine.*\n- Questions and negatives use **do / does**: *Do you work here? She does not (doesn\'t) work on Sundays.*\n\nAfter **does**, the verb has no -s: *Does he work?*',
        },
        cloze(`${P}.u3.l1.e2`, 'She ___ in an office.', 'works', ['work', 'works', 'working']),
        mc(`${P}.u3.l1.e3`, 'Which sentence is correct?',
          ['He starts at nine.', 'He start at nine.', 'He starting at nine.', 'He is start at nine.'], 0,
          'With he / she / it, the present simple verb takes -s.'),
        cloze(`${P}.u3.l1.e4`, 'I ___ emails every morning.', 'check', ['check', 'checks', 'checking']),
        tiles(`${P}.u3.l1.e5`, 'Say: My manager works from home.', ['My', 'manager', 'works', 'from', 'home'], ['work', 'at']),
        typeAnswer(`${P}.u3.l1.e6`, 'Write the correct form: "My team (have) a meeting every Monday." Type only the verb.', ['has'], true),
      ],
    },
    {
      id: `${P}.u3.l2`,
      title: 'Meetings and colleagues',
      words: ['meeting', 'colleague', 'weekend'],
      exercises: [
        mc(`${P}.u3.l2.e1`, 'Which is the best way to begin a formal email to Ms Rao?', ['Dear Ms Rao,', 'Hey you,', 'Yo Rao,', 'To Rao!'], 0),
        cloze(`${P}.u3.l2.e2`, 'The meeting ___ at ten o\'clock.', 'starts', ['start', 'starts']),
        mc(`${P}.u3.l2.e3`, '___ she work on Fridays?', ['Does', 'Do', 'Is', 'Are'], 0,
          'Use "does" in questions with he / she / it.'),
        tiles(`${P}.u3.l2.e4`, 'Ask: Do you work on weekends?', ['Do', 'you', 'work', 'on', 'weekends'], ['Does', 'works']),
        typeAnswer(`${P}.u3.l2.e5`, 'Make it negative: "He works on Sundays." becomes "He ___ work on Sundays." (two words)',
          ['does not', 'doesn\'t']),
        {
          id: `${P}.u3.l2.e6`,
          type: 'conversation_scenario',
          title: 'Meeting a new colleague',
          turns: [
            { speaker: 'npc', text: 'Hi, you must be the new analyst. I\'m Tom.' },
            {
              speaker: 'user',
              text: '',
              choices: [
                { text: 'Nice to meet you, Tom. I\'m Priya.', correct: true, feedback: 'Friendly and clear: greeting plus your name.' },
                { text: 'Yes. Who is you?', correct: false, feedback: 'Use "Who are you?" only if you do not know the person; here, just introduce yourself.' },
                { text: 'Goodbye, Tom.', correct: false, feedback: '"Goodbye" is for leaving, not for meeting someone.' },
              ],
            },
            { speaker: 'npc', text: 'What do you do on the team?' },
            {
              speaker: 'user',
              text: '',
              choices: [
                { text: 'I test the mobile app.', correct: true, feedback: 'Correct present simple: "I test ...".' },
                { text: 'I am test the mobile app.', correct: false, feedback: 'Do not use "am" with another verb here: say "I test".' },
                { text: 'I tests the mobile app.', correct: false, feedback: 'No -s after "I": "I test".' },
              ],
            },
          ],
        },
      ],
    },
  ],
};

const pastEvents: Unit = {
  id: `${P}.u4`,
  title: 'Past Events',
  goalTags: ['everyday'],
  lessons: [
    {
      id: `${P}.u4.l1`,
      title: 'Past simple: regular verbs',
      words: ['walked', 'played', 'watched'],
      exercises: [
        {
          id: `${P}.u4.l1.e1`,
          type: 'grammar_note',
          title: 'Past simple: regular verbs',
          markdown:
            'Use the **past simple** for finished actions in the past.\n\n- Add **-ed**: *walk → walked, play → played*.\n- Verbs ending in -e add **-d**: *like → liked*.\n- Consonant + y becomes **-ied**: *study → studied*.\n\nTime words: *yesterday, last night, two days ago*.',
        },
        cloze(`${P}.u4.l1.e2`, 'Yesterday I ___ to the market.', 'walked', ['walk', 'walked', 'walking']),
        mc(`${P}.u4.l1.e3`, 'What is the past simple of "play"?', ['played', 'plaied', 'plays', 'playd'], 0),
        tiles(`${P}.u4.l1.e4`, 'Say: We watched a film last night.', ['We', 'watched', 'a', 'film', 'last', 'night'], ['watch', 'watching']),
        typeAnswer(`${P}.u4.l1.e5`, 'Type the past simple of "study".', ['studied'], true),
        cloze(`${P}.u4.l1.e6`, 'They ___ football on Sunday.', 'played', ['play', 'played', 'plays']),
      ],
    },
    {
      id: `${P}.u4.l2`,
      title: 'Past simple: irregular verbs',
      words: ['went', 'saw', 'ate', 'bought'],
      exercises: [
        {
          id: `${P}.u4.l2.e1`,
          type: 'grammar_note',
          title: 'Irregular past forms and "did"',
          markdown:
            'Many common verbs are **irregular**. Learn them as pairs:\n\n- go → **went**\n- see → **saw**\n- eat → **ate**\n- buy → **bought**\n\nQuestions and negatives use **did** + base verb: *Did you go? I did not (didn\'t) go.*',
        },
        mc(`${P}.u4.l2.e2`, 'What is the past simple of "go"?', ['went', 'goed', 'gone', 'going'], 0),
        cloze(`${P}.u4.l2.e3`, 'I ___ a great film last weekend.', 'saw', ['see', 'saw', 'seen']),
        tiles(`${P}.u4.l2.e4`, 'Say: We ate dinner at eight.', ['We', 'ate', 'dinner', 'at', 'eight'], ['eat', 'eaten']),
        typeAnswer(`${P}.u4.l2.e5`, 'Type the past simple of "buy".', ['bought'], true),
        mc(`${P}.u4.l2.e6`, 'Which question is correct?',
          ['Did you go to the party?', 'Did you went to the party?', 'Do you went to the party?', 'Did you gone to the party?'], 0,
          'After "did", use the base verb: "Did you go?"'),
        cloze(`${P}.u4.l2.e7`, 'Did you ___ the news yesterday?', 'see', ['see', 'saw', 'seen']),
      ],
    },
  ],
};

export const englishAdultCourse: Course = {
  id: 'en-adult',
  title: 'English for Adults',
  track: 'adult',
  sourceLang: 'any',
  targetLang: 'en',
  levels: [
    { id: `${P}.a1`, cefr: 'A1', title: 'Everyday English', units: [greetings, cafe, work] },
    { id: `${P}.a2`, cefr: 'A2', title: 'Telling Stories', units: [pastEvents] },
  ],
};

export const englishAdultPack: ContentPack = {
  manifest: { id: 'en-adult', version: 1, title: 'English for Adults' },
  languages: [{ code: 'en', name: 'English', nativeName: 'English', ttsLocale: 'en-US' }],
  courses: [englishAdultCourse],
};
