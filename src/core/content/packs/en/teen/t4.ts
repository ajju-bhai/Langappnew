import type { GlossaryEntry, Level } from '../../../types';
import { levelStub } from '../builders';

/**
 * Stub: replace `levelStub(...)` with `buildLevel(course, spec, units)` (see ../builders.ts) and fill in the units.
 * Keep the exported names `level` and `glossary`; packs/en/index.ts imports them.
 */
export const level: Level = levelStub('en-teen', {
  code: 'T4',
  cefr: 'B2',
  title: 'Advanced',
  description: 'Argumentative writing, figurative language, register and academic vocabulary.',
  canDo: ['I can write a balanced argument.', 'I can choose the right register for my reader.'],
});

/** Glossary entries for words taught in this level. */
export const glossary: GlossaryEntry[] = [];
