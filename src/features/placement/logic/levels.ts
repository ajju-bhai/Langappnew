/** Pure helpers for the placement result screen (no React). */
import type { Course, Level } from '../../../core/content/types';
import { availableLevels, findLevel } from '../../../core/content/query';

/** The level one step below `levelCode` among levels that can be played, or undefined for the first one. */
export function lowerLevel(course: Course, levelCode: string): Level | undefined {
  const playable = availableLevels(course);
  const i = playable.findIndex((l) => l.code === levelCode);
  return i > 0 ? playable[i - 1] : undefined;
}

/**
 * Level to record. A placement that lands on a level which cannot be played yet (coming soon) is capped at the
 * highest playable level so the learner always starts on real content.
 */
export function playableLevelCode(course: Course, levelCode: string): string | undefined {
  const playable = availableLevels(course);
  if (playable.length === 0) return undefined;
  const wanted = findLevel(course, levelCode);
  if (wanted && playable.some((l) => l.code === wanted.code)) return wanted.code;
  const all = course.levels;
  const wantedIndex = wanted ? all.indexOf(wanted) : -1;
  let best = playable[0]!;
  for (const l of playable) if (all.indexOf(l) <= wantedIndex || wantedIndex < 0) best = l;
  return best.code;
}

/** First level that can be played (where "start from the beginning" begins). */
export function firstPlayableLevel(course: Course): Level | undefined {
  return availableLevels(course)[0];
}
