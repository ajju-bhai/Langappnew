import type { GlossaryEntry, Level } from '../../../types';
import { levelStub } from '../builders';

/**
 * Stub: replace `levelStub(...)` with `buildLevel(course, spec, units)` (see ../builders.ts) and fill in the units.
 * Keep the exported names `level` and `glossary`; packs/en/index.ts imports them.
 */
export const level: Level = levelStub('en-teen', {
  code: 'T1',
  cefr: 'A2',
  title: 'Foundations',
  description: 'Nouns, pronouns, present tenses, prepositions of place and your first paragraph.',
  canDo: ['I can use nouns, articles and pronouns correctly.', 'I can describe my day with the present simple and continuous.', 'I can write a short paragraph with a topic sentence.'],
});

/** Glossary entries for words taught in this level. */
export const glossary: GlossaryEntry[] = [];
