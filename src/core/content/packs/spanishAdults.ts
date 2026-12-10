import type { ContentPack, Course } from '../types';
import { cloze, mc, soundPick, tiles, typeAnswer } from './helpers';

const P = 'sa';

/** Proves multi-language scaling: new language = new content file only, no code changes. */
export const spanishAdultCourse: Course = {
  id: 'es-adult',
  title: 'Spanish for Adults',
  track: 'adult',
  sourceLang: 'en',
  targetLang: 'es',
  levels: [
    {
      id: `${P}.a1`,
      cefr: 'A1',
      title: 'First Steps',
      units: [
        {
          id: `${P}.u1`,
          title: 'Saludos',
          goalTags: ['travel', 'everyday'],
          lessons: [
            {
              id: `${P}.u1.l1`,
              title: 'Hola y adiós',
              words: ['hola', 'adiós', 'gracias', 'buenos días'],
              exercises: [
                mc(`${P}.u1.l1.e1`, 'What does "Buenos días" mean?', ['Good morning', 'Good night', 'Goodbye', 'Thank you'], 0,
                  undefined, 'Buenos días = Good morning'),
                mc(`${P}.u1.l1.e2`, 'How do you say "Goodbye" in Spanish?', ['Hola', 'Adiós', 'Gracias', 'Por favor'], 1),
                tiles(`${P}.u1.l1.e3`, 'Good afternoon', ['Buenas', 'tardes'], ['días', 'noches']),
                typeAnswer(`${P}.u1.l1.e4`, 'Type in Spanish: "Thank you"', ['gracias']),
                soundPick(`${P}.u1.l1.e5`, 'buenas noches', ['buenos días', 'buenas tardes', 'buenas noches']),
              ],
            },
            {
              id: `${P}.u1.l2`,
              title: 'Me llamo...',
              words: ['me llamo', 'cómo estás', 'encantado'],
              exercises: [
                {
                  id: `${P}.u1.l2.e1`,
                  type: 'grammar_note',
                  title: 'Saying your name',
                  markdown:
                    'To say your name use **me llamo** (literally "I call myself").\n\n- **Me llamo** Ana. = My name is Ana.\n- ¿**Cómo te llamas**? = What is your name?\n- ¿**Cómo estás**? = How are you?',
                },
                cloze(`${P}.u1.l2.e2`, 'Me ___ Ana.', 'llamo', ['llamo', 'llamas', 'llama'], 'My name is Ana.'),
                tiles(`${P}.u1.l2.e3`, 'My name is Luis.', ['Me', 'llamo', 'Luis'], ['Te', 'llama']),
                mc(`${P}.u1.l2.e4`, 'What does "¿Cómo estás?" mean?', ['How are you?', 'Where are you?', 'Who are you?'], 0),
                typeAnswer(`${P}.u1.l2.e5`, 'Type the Spanish for "Nice to meet you" (said by a man).', ['encantado', 'mucho gusto']),
              ],
            },
          ],
        },
      ],
    },
  ],
};

export const spanishAdultPack: ContentPack = {
  manifest: { id: 'es-adult', version: 1, title: 'Spanish for Adults' },
  languages: [
    { code: 'es', name: 'Spanish', nativeName: 'Español', ttsLocale: 'es-ES' },
    { code: 'en', name: 'English', nativeName: 'English', ttsLocale: 'en-US' },
  ],
  courses: [spanishAdultCourse],
};
