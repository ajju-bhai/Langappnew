import type { GlossaryEntry, Level } from '../../../types';
import { buildLevel, comingSoonUnit } from '../builders';

/** T4 Advanced (B2). Announced in full so the course browser shows what is coming; lessons are written later. */
export const level: Level = buildLevel(
  'en-teen',
  {
    code: 'T4',
    cefr: 'B2',
    title: 'Advanced',
    description: 'Argumentative writing, figurative language, register and academic vocabulary.',
    canDo: ['I can write a balanced argument.', 'I can choose the right register for my reader.', 'I can use figurative language and advanced punctuation.', 'I can use academic vocabulary accurately.'],
    status: 'coming_soon',
  },
  [
    comingSoonUnit({ title: 'Argumentative essay', description: 'Build a balanced argument with claims, evidence and a fair look at both sides.', objectives: ['Write a clear claim.', 'Support it with relevant evidence.', 'Weigh opposing views fairly.'], skills: ['writing', 'reading'], kind: 'writing' }),
    comingSoonUnit({ title: 'For and against essay', description: 'Present advantages and disadvantages before reaching a reasoned conclusion.', objectives: ['Organise points for and against.', 'Use balanced linking language.', 'Reach an evidence-based conclusion.'], skills: ['writing'], kind: 'writing' }),
    comingSoonUnit({ title: 'Figurative language', description: 'Use similes, metaphors, personification and idioms to make writing vivid.', objectives: ['Recognise common figures of speech.', 'Explain their effect on a reader.', 'Use them with care in your own writing.'], skills: ['vocabulary', 'reading', 'writing'] }),
    comingSoonUnit({ title: 'Advanced punctuation', description: 'Use semicolons, colons and dashes to make sentences clear and elegant.', objectives: ['Join related sentences with a semicolon.', 'Introduce lists and explanations with a colon.', 'Use dashes for emphasis.'], skills: ['grammar', 'writing'] }),
    comingSoonUnit({ title: 'Register and tone', description: 'Match your language to your reader, from a message to a friend to a formal report.', objectives: ['Tell formal and informal language apart.', 'Adapt tone to audience and purpose.', 'Edit a text for register.'], skills: ['writing', 'vocabulary'] }),
    comingSoonUnit({ title: 'Academic vocabulary', description: 'Learn the words that appear again and again in textbooks, exams and essays.', objectives: ['Use words from the academic word list.', 'Choose precise verbs and nouns.', 'Avoid vague language.'], skills: ['vocabulary', 'reading'] }),
  ]
);

export const glossary: GlossaryEntry[] = [];
