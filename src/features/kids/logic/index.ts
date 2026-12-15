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

// ------------------------------------------------------------------ compact map

/** How many lesson stones sit on one row of the compact map: four on most phones, three on very narrow ones. */
export function mapColumns(usableWidth: number): number {
  return usableWidth < 300 ? 3 : 4;
}

/**
 * Centres of a unit's lesson stones laid out as a snake: left to right on the first row, right to left on the next,
 * so the trail never jumps. A seven-lesson unit takes two rows instead of seven.
 */
export function snakePoints(count: number, usableWidth: number, cols: number, rowHeight: number, top = 0): Array<{ x: number; y: number }> {
  const out: Array<{ x: number; y: number }> = [];
  const cell = usableWidth / cols;
  for (let i = 0; i < count; i++) {
    const row = Math.floor(i / cols);
    const col = i % cols;
    const c = row % 2 === 0 ? col : cols - 1 - col;
    out.push({ x: cell * c + cell / 2, y: top + row * rowHeight + rowHeight / 2 });
  }
  return out;
}

/** Height of a unit's stone grid. */
export function snakeHeight(count: number, cols: number, rowHeight: number): number {
  return Math.ceil(count / cols) * rowHeight;
}

/** Trail through snake points: straight along a row, a round bend at each row end. */
export function snakeTrail(points: ReadonlyArray<{ x: number; y: number }>, bend = 28): string {
  if (points.length < 2) return '';
  const xs = points.map((p) => p.x);
  const mid = (Math.min(...xs) + Math.max(...xs)) / 2;
  let d = `M ${points[0]!.x} ${points[0]!.y}`;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]!;
    const b = points[i]!;
    if (a.y === b.y) d += ` L ${b.x} ${b.y}`;
    else {
      const out = a.x >= mid ? bend : -bend;
      d += ` C ${a.x + out} ${a.y} ${b.x + out} ${b.y} ${b.x} ${b.y}`;
    }
  }
  return d;
}

interface MapUnitLike {
  id: string;
  lessons: ReadonlyArray<{ id: string }>;
}
interface MapLevelLike {
  id: string;
  units: ReadonlyArray<{ unit: MapUnitLike; open: boolean }>;
}

/** The level and unit the map opens on: where the next lesson is, else the first open unit, else the first unit. */
export function mapFocus(levels: readonly MapLevelLike[], currentLessonId: string | undefined): { levelId?: string; unitId?: string } {
  if (currentLessonId)
    for (const l of levels) for (const { unit } of l.units) if (unit.lessons.some((x) => x.id === currentLessonId)) return { levelId: l.id, unitId: unit.id };
  for (const l of levels) for (const { unit, open } of l.units) if (open && unit.lessons.length > 0) return { levelId: l.id, unitId: unit.id };
  const first = levels[0];
  return { levelId: first?.id, unitId: first?.units[0]?.unit.id };
}
