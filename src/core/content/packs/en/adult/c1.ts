import type { GlossaryEntry, Level } from '../../../types';
import { levelStub } from '../builders';

/**
 * Stub: replace `levelStub(...)` with `buildLevel(course, spec, units)` (see ../builders.ts) and fill in the units.
 * Keep the exported names `level` and `glossary`; packs/en/index.ts imports them.
 */
export const level: Level = levelStub('en-adult', {
  code: 'C1',
  cefr: 'C1',
  title: 'Advanced English',
  description: 'Hedging, inversion, nominalisation and academic style.',
  canDo: ['I can express opinions with precision.', 'I can write a structured discursive essay.'],
});

/** Glossary entries for words taught in this level. */
export const glossary: GlossaryEntry[] = [];
