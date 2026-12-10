import type { PlacementBank } from '../../../types';

/**
 * Placement bank for the adult course: stages ordered easiest to hardest, one stage per level code,
 * about 12 auto-gradable items per stage (6 for kids). Item ids must be unique across the pack and must not
 * repeat lesson exercises verbatim. Stages with no items are skipped by the placement algorithm.
 */
export const bank: PlacementBank = { id: 'en-adult-placement', track: 'adult', stages: [] };
