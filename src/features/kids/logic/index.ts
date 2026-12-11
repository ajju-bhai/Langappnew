import type { Course, Lesson } from '../../../core/content/types';

/** Pure helpers for the kids screens (no React / RN imports, covered by tests/kids.logic.test.ts). */

/** First lesson that teaches a letter or digraph: the K1 lesson with its phonics card, else a lesson built on its anchor word. */
export function lessonForGrapheme(course: Course, grapheme: string): Lesson | undefined {
  const all = course.levels.flatMap((l) => l.units.flatMap((u) => u.lessons));
  const taught = all.find((l) => l.exercises.some((e) => e.type === 'phonics_sound' && e.mode === 'learn' && e.grapheme === grapheme));
  if (taught) return taught;
  const anchor = course.phonics?.find((p) => p.grapheme === grapheme)?.anchor;
  return anchor ? all.find((l) => l.words?.includes(anchor)) : undefined;
}

/** Horizontal position (0..1 of the usable width) of the n-th node on a winding path. */
export function nodeX(index: number, amplitude = 0.3): number {
  return 0.5 + Math.sin(index * 1.15) * amplitude;
}

/** SVG path through the node centres, curving between them. */
export function trailPath(points: ReadonlyArray<{ x: number; y: number }>): string {
  if (points.length < 2) return '';
  let d = `M ${points[0]!.x} ${points[0]!.y}`;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]!;
    const b = points[i]!;
    const mid = (a.y + b.y) / 2;
    d += ` C ${a.x} ${mid} ${b.x} ${mid} ${b.x} ${b.y}`;
  }
  return d;
}

export type NodeState = 'done' | 'current' | 'open' | 'locked';

/** State of a lesson node on the map. */
export function nodeState(opts: { done: boolean; isCurrent: boolean; access: 'open' | 'soft_locked' | 'blocked' }): NodeState {
  if (opts.done) return 'done';
  if (opts.isCurrent) return 'current';
  return opts.access === 'open' ? 'open' : 'locked';
}

/** Letters in alphabet order followed by the digraphs (for the Sounds grid). */
export function soundsOrder(graphemes: readonly string[]): { letters: string[]; digraphs: string[] } {
  return { letters: graphemes.filter((g) => g.length === 1), digraphs: graphemes.filter((g) => g.length > 1) };
}
