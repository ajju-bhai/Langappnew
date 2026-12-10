import type { GlossaryEntry, Level } from '../../../types';
import { buildLevel, ex, lesson, unit } from '../builders';

export const level: Level = buildLevel(
  'en-adult',
  {
    code: 'A1',
    cefr: 'A1',
    title: 'Everyday English',
    description: 'Understand and use familiar everyday expressions and very basic phrases.',
    canDo: ['I can greet people and introduce myself.', 'I can order a drink and ask the price.', 'I can talk about my daily routine at work.'],
  },
  [
    unit(
      {
        title: 'Greetings & Introductions',
        description: 'Say hello, introduce yourself and use the verb be.',
        objectives: ['Greet people politely', 'Introduce yourself with am / is / are'],
        goalTags: ['everyday'],
        imageId: 'map_pin',
      },
      [
      lesson(
        { title: 'Hello and goodbye', objectives: ['Choose the right greeting for the time of day', 'Reply to How are you?'], skill: 'vocabulary', words: ['good morning', 'nice to meet you', 'thank you'] },
        [
        ex.mc('Which greeting is best at 8 a.m.?', ['Good morning', 'Good night', 'Good afternoon', 'Goodbye'], 0,
          '"Good morning" is used from waking up until about noon. "Good night" is only for saying goodbye late in the evening.'),
        ex.mc('Someone asks, "How are you?" What is a natural reply?',
          ['I\'m fine, thank you. And you?', 'I am twenty years.', 'Yes, please.', 'Nice to meet you.'], 0),
        ex.tiles('Tell someone your name is Anna.', ['My', 'name', 'is', 'Anna'], ['am', 'are', 'Anne']),
        ex.cloze('It is 9 a.m. Good ___!', 'morning', ['morning', 'evening', 'night']),
        ex.typeAnswer('A colleague says "Thank you!" Type a polite reply (two or more words).',
          ['you are welcome', 'you\'re welcome', 'no problem', 'my pleasure', 'not at all']),
        ex.soundPick('Nice to meet you', ['Nice to see you', 'Nice to meet you', 'Nice to need you']),
        ],
      ),
      lesson(
        { title: 'Introducing yourself', objectives: ['Use am, is and are', 'Say where you are from'], skill: 'grammar', words: ['I am', 'she is', 'from'] },
        [
        {
          type: 'grammar_note',
          title: 'The verb "be": am / is / are',
          markdown:
            'Use **be** to say who you are, where you are from, and what your job is.\n\n- I **am** from Chennai.\n- You **are** a student.\n- He / She / It **is** a teacher.\n- We / They **are** friends.\n\nShort forms are common in speech: *I\'m*, *you\'re*, *she\'s*.',
        },
        ex.cloze('I ___ from Chennai.', 'am', ['am', 'is', 'are']),
        ex.cloze('She ___ a teacher.', 'is', ['am', 'is', 'are']),
        ex.mc('Where are you from?', ['I\'m from India.', 'I\'m twenty.', 'I\'m a doctor.', 'I\'m fine.'], 0,
          '"Where ... from?" asks about your country or city.'),
        ex.tiles('Say: He is my friend.', ['He', 'is', 'my', 'friend'], ['are', 'am', 'me']),
        ex.typeAnswer('Type the missing word: "My name ___ Ravi."', ['is'], true),
        ],
      ),
      ],
    ),
    unit(
      {
        title: 'At the Café',
        description: 'Order a drink and ask about prices.',
        objectives: ['Order politely with I would like', 'Ask how much something costs'],
        goalTags: ['travel'],
        imageId: 'coffee',
      },
      [
      lesson(
        { title: 'Ordering a drink', objectives: ['Order a drink politely', 'Ask for the bill'], skill: 'vocabulary', words: ['I would like', 'please', 'bill'] },
        [
        {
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
        ex.mc('Which request is the most polite?',
          ['Can I have the menu, please?', 'Menu now.', 'Give menu.', 'I want menu.'], 0,
          'Use "Can I have ...?" or "Could I have ...?" plus "please".'),
        ex.tiles('Politely ask for the bill.', ['Could', 'I', 'have', 'the', 'bill', 'please'], ['Can', 'bills', 'to']),
        ex.cloze('I\'d like a cup ___ tea, please.', 'of', ['of', 'for', 'with']),
        ex.typeAnswer('Type the word for a hot drink made from roasted beans: "I\'d like a ___, please."', ['coffee']),
        ex.soundPick('Could I have the bill, please?', [
          'Could I have the bell, please?',
          'Could I have the bill, please?',
          'Could I have the pill, please?',
        ]),
        ],
      ),
      lesson(
        { title: 'Prices and paying', objectives: ['Ask about prices', 'Choose how to pay'], skill: 'vocabulary', words: ['how much', 'card', 'cash'] },
        [
        ex.mc('How do you ask the price of something?',
          ['How much is this?', 'How many is this?', 'How long is this?', 'What is price?'], 0,
          'Use "How much" for prices and for things you cannot count.'),
        ex.mc('The waiter says "That\'s three fifty." How much is it?', ['$3.50', '$350', '$3.05', '$53'], 0),
        ex.cloze('Can I pay ___ card?', 'by', ['by', 'in', 'at']),
        ex.tiles('Ask if service is included.', ['Is', 'the', 'service', 'included'], ['Are', 'include']),
        ex.typeAnswer('Complete: "Can I have the ___, please?" (the paper that shows how much you must pay)', ['bill', 'check']),
        ex.soundPick('How much is this', ['How much is that', 'How much is it', 'How much is this']),
        ],
      ),
      ],
    ),
    unit(
      {
        title: 'At Work',
        description: 'Talk about daily routines and colleagues in the present simple.',
        objectives: ['Use the present simple for routines', 'Ask and answer questions with do / does'],
        goalTags: ['work'],
        imageId: 'office',
      },
      [
      lesson(
        { title: 'Daily routines (present simple)', objectives: ['Use the present simple for habits', 'Add -s for he / she / it'], skill: 'grammar', words: ['start', 'work', 'check emails'] },
        [
        {
          type: 'grammar_note',
          title: 'Present simple: habits and routines',
          markdown:
            'Use the **present simple** for routines and facts.\n\n- I / you / we / they: base verb. *I work. They start at nine.*\n- He / she / it: add **-s**. *She works. He starts at nine.*\n- Questions and negatives use **do / does**: *Do you work here? She does not (doesn\'t) work on Sundays.*\n\nAfter **does**, the verb has no -s: *Does he work?*',
        },
        ex.cloze('She ___ in an office.', 'works', ['work', 'works', 'working']),
        ex.mc('Which sentence is correct?',
          ['He starts at nine.', 'He start at nine.', 'He starting at nine.', 'He is start at nine.'], 0,
          'With he / she / it, the present simple verb takes -s.'),
        ex.cloze('I ___ emails every morning.', 'check', ['check', 'checks', 'checking']),
        ex.tiles('Say: My manager works from home.', ['My', 'manager', 'works', 'from', 'home'], ['work', 'at']),
        ex.typeAnswer('Write the correct form: "My team (have) a meeting every Monday." Type only the verb.', ['has'], true),
        ],
      ),
      lesson(
        { title: 'Meetings and colleagues', objectives: ['Meet a new colleague', 'Ask questions with does'], skill: 'speaking', words: ['meeting', 'colleague', 'weekend'] },
        [
        ex.mc('Which is the best way to begin a formal email to Ms Rao?', ['Dear Ms Rao,', 'Hey you,', 'Yo Rao,', 'To Rao!'], 0),
        ex.cloze('The meeting ___ at ten o\'clock.', 'starts', ['start', 'starts']),
        ex.mc('___ she work on Fridays?', ['Does', 'Do', 'Is', 'Are'], 0,
          'Use "does" in questions with he / she / it.'),
        ex.tiles('Ask: Do you work on weekends?', ['Do', 'you', 'work', 'on', 'weekends'], ['Does', 'works']),
        ex.typeAnswer('Make it negative: "He works on Sundays." becomes "He ___ work on Sundays." (two words)',
          ['does not', 'doesn\'t']),
        {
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
      ),
      ],
    ),
  ],
);

/** Glossary entries for this level's words. Add new entries here, next to the lessons that use them. */
export const glossary: GlossaryEntry[] = [
  { word: 'good morning', pos: 'phrase', meaning: 'A greeting used from waking up until about noon.', example: 'Good morning, everyone!' },
  { word: 'nice to meet you', pos: 'phrase', meaning: 'Something you say when you meet someone for the first time.', example: 'Nice to meet you, Anna.' },
  { word: 'thank you', pos: 'phrase', meaning: 'Words you say to show you are grateful.', example: 'Thank you for your help.' },
  { word: 'I am', pos: 'phrase', meaning: 'Used to say who you are, how you feel or where you are from.', example: 'I am from Chennai.' },
  { word: 'she is', pos: 'phrase', meaning: 'Used to describe a woman or girl, or to say what she does.', example: 'She is a teacher.' },
  { word: 'from', pos: 'preposition', meaning: 'Showing the place where someone or something begins.', example: 'I am from Chennai.' },
  { word: 'I would like', pos: 'phrase', meaning: 'A polite way to ask for something.', example: 'I would like a coffee, please.' },
  { word: 'please', pos: 'interjection', meaning: 'A word that makes a request polite.', example: 'Can I have the menu, please?' },
  { word: 'bill', pos: 'noun', meaning: 'The paper that shows how much you must pay in a café or restaurant.', example: 'Could I have the bill, please?', synonyms: ['check'] },
  { word: 'how much', pos: 'phrase', meaning: 'Used to ask the price of something.', example: 'How much is this?' },
  { word: 'card', pos: 'noun', meaning: 'A small plastic card used to pay.', example: 'Can I pay by card?' },
  { word: 'cash', pos: 'noun', meaning: 'Money in coins and notes.', example: 'Do you take cash?' },
  { word: 'start', pos: 'verb', meaning: 'To begin.', example: 'The meeting starts at ten.', antonyms: ['finish'] },
  { word: 'work', pos: 'verb', meaning: 'To do a job.', example: 'She works in an office.' },
  { word: 'check emails', pos: 'phrase', meaning: 'To read your new messages.', example: 'I check emails every morning.' },
  { word: 'meeting', pos: 'noun', meaning: 'A time when people come together to talk about work.', example: 'We have a meeting on Monday.' },
  { word: 'colleague', pos: 'noun', meaning: 'A person you work with.', example: 'My colleague is called Tom.', synonyms: ['co-worker'] },
  { word: 'weekend', pos: 'noun', meaning: 'Saturday and Sunday.', example: 'I rest at the weekend.' },
];
