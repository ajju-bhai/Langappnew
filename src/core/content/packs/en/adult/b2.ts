import type { GlossaryEntry, Level } from '../../../types';
import { levelStub } from '../builders';

/**
 * Stub: replace `levelStub(...)` with `buildLevel(course, spec, units)` (see ../builders.ts) and fill in the units.
 * Keep the exported names `level` and `glossary`; packs/en/index.ts imports them.
 */
export const level: Level = levelStub('en-adult', {
  code: 'B2',
  cefr: 'B2',
  title: 'Speaking With Confidence',
  description: 'Narrate, argue and negotiate with a wide range of language.',
  canDo: ['I can speak fluently about familiar topics.', 'I can write an opinion essay.'],
});

/** Glossary entries for words taught in this level. */
export const glossary: GlossaryEntry[] = [];
