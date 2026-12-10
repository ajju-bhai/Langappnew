import type { GlossaryEntry, Level } from '../../../types';
import { levelStub } from '../builders';

/**
 * Stub: replace `levelStub(...)` with `buildLevel(course, spec, units)` (see ../builders.ts) and fill in the units.
 * Keep the exported names `level` and `glossary`; packs/en/index.ts imports them.
 */
export const level: Level = levelStub('en-teen', {
  code: 'T3',
  cefr: 'B1',
  title: 'Confident',
  description: 'Perfect tenses, modals, the passive, conditionals and essay writing.',
  canDo: ['I can use the present perfect and past perfect.', 'I can write a structured essay.', 'I can report what other people said.'],
});

/** Glossary entries for words taught in this level. */
export const glossary: GlossaryEntry[] = [];
