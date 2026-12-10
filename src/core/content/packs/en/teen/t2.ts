import type { GlossaryEntry, Level } from '../../../types';
import { levelStub } from '../builders';

/**
 * Stub: replace `levelStub(...)` with `buildLevel(course, spec, units)` (see ../builders.ts) and fill in the units.
 * Keep the exported names `level` and `glossary`; packs/en/index.ts imports them.
 */
export const level: Level = levelStub('en-teen', {
  code: 'T2',
  cefr: 'A2',
  title: 'Builder',
  description: 'Past and future tenses, comparisons, linking words and short stories.',
  canDo: ['I can tell a story in the past.', 'I can talk about plans and predictions.', 'I can compare people and things.'],
});

/** Glossary entries for words taught in this level. */
export const glossary: GlossaryEntry[] = [];
