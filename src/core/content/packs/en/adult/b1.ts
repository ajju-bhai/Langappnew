import type { GlossaryEntry, Level } from '../../../types';
import { levelStub } from '../builders';

/**
 * Stub: replace `levelStub(...)` with `buildLevel(course, spec, units)` (see ../builders.ts) and fill in the units.
 * Keep the exported names `level` and `glossary`; packs/en/index.ts imports them.
 */
export const level: Level = levelStub('en-adult', {
  code: 'B1',
  cefr: 'B1',
  title: 'Getting Things Done',
  description: 'Deal with problems, give advice and write clear emails and opinions.',
  canDo: ['I can describe experiences and give reasons.', 'I can write a formal email.', 'I can explain a problem and ask for a solution.'],
});

/** Glossary entries for words taught in this level. */
export const glossary: GlossaryEntry[] = [];
