import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ALL_PACKS } from '../src/core';
import type { LetterTraceExercise } from '../src/core';
import {
  pathToPolylines, resample, sampleStrokes, strokeStarts, strokesLength, traceCoverage, densify, pointsToPath, type Pt,
} from '../src/exercises/logic/traceMath';

test('pathToPolylines: M/L absolute', () => {
  const lines = pathToPolylines('M 10 20 L 30 40 L 50 20');
  assert.equal(lines.length, 1);
  assert.deepEqual(lines[0], [{ x: 10, y: 20 }, { x: 30, y: 40 }, { x: 50, y: 20 }]);
});

test('pathToPolylines: relative, H, V and implicit lineto', () => {
  const lines = pathToPolylines('M10 10 20 10 h 5 v 5');
  assert.deepEqual(lines[0], [{ x: 10, y: 10 }, { x: 20, y: 10 }, { x: 25, y: 10 }, { x: 25, y: 15 }]);
});

test('pathToPolylines: curves end at their endpoint and multiple M make sub-paths', () => {
  const lines = pathToPolylines('M 0 0 Q 50 100 100 0 M 0 50 C 0 100 100 100 100 50');
  assert.equal(lines.length, 2);
  const q = lines[0]!;
  assert.deepEqual(q[q.length - 1], { x: 100, y: 0 });
  const c = lines[1]!;
  assert.deepEqual(c[c.length - 1], { x: 100, y: 50 });
  assert.ok(q.length > 10);
});

test('pathToPolylines: Z closes and garbage does not throw', () => {
  const lines = pathToPolylines('M 0 0 L 10 0 L 10 10 Z');
  assert.deepEqual(lines[0]![lines[0]!.length - 1], { x: 0, y: 0 });
  assert.doesNotThrow(() => pathToPolylines('A 5 5 0 0 1 10 10 banana'));
  assert.deepEqual(pathToPolylines(''), []);
});

test('resample spaces points evenly and keeps endpoints', () => {
  const pts = resample([{ x: 0, y: 0 }, { x: 100, y: 0 }], 10);
  assert.equal(pts.length, 11);
  assert.deepEqual(pts[0], { x: 0, y: 0 });
  assert.deepEqual(pts[pts.length - 1], { x: 100, y: 0 });
});

test('traceCoverage: perfect, empty, partial and scribble', () => {
  const strokes = ['M 50 50 L 250 50'];
  const guide = sampleStrokes(strokes, 5);
  const perfect = densify([{ x: 50, y: 50 }, { x: 250, y: 50 }]);
  assert.ok(traceCoverage(guide, perfect) > 0.99);
  assert.equal(traceCoverage(guide, []), 0);
  const half = densify([{ x: 50, y: 50 }, { x: 150, y: 50 }]);
  const c = traceCoverage(guide, half);
  assert.ok(c > 0.4 && c < 0.65, `half coverage was ${c}`);
  // Scribble all over the box (far from the line mostly) must not pass.
  const scribble: Pt[] = [];
  for (let y = 0; y <= 330; y += 10) scribble.push(...densify([{ x: 0, y }, { x: 300, y }]));
  assert.ok(traceCoverage(guide, scribble) < 0.6);
  // Offset by 10 units still counts; offset by 80 does not.
  assert.ok(traceCoverage(guide, densify([{ x: 50, y: 60 }, { x: 250, y: 60 }])) > 0.95);
  assert.equal(traceCoverage(guide, densify([{ x: 50, y: 130 }, { x: 250, y: 130 }])), 0);
});

test('every bundled letter_trace exercise: tracing its own strokes passes, a blank/short drawing fails', () => {
  let checked = 0;
  for (const pack of ALL_PACKS)
    for (const course of pack.courses)
      for (const level of course.levels)
        for (const unit of level.units)
          for (const lesson of unit.lessons)
            for (const ex of lesson.exercises) {
              if (ex.type !== 'letter_trace') continue;
              const t = ex as LetterTraceExercise;
              const guide = sampleStrokes(t.strokes, 6);
              assert.ok(guide.length > 10, `${t.id} has sample points`);
              assert.ok(strokesLength(t.strokes) > 100, `${t.id} has length`);
              assert.equal(strokeStarts(t.strokes).length, t.strokes.length, `${t.id} start dots`);
              const drawn: Pt[] = [];
              for (const d of t.strokes) for (const line of pathToPolylines(d)) drawn.push(...densify(line, 4));
              assert.ok(traceCoverage(guide, drawn) >= 0.95, `${t.id} self-trace`);
              // A single dot in the corner covers almost nothing.
              assert.ok(traceCoverage(guide, [{ x: 5, y: 5 }]) < 0.1, `${t.id} dot`);
              // Only the first stroke of a multi-stroke letter should not pass when others are long.
              checked++;
            }
  assert.ok(checked >= 6, `checked ${checked} trace exercises`);
});

test('pointsToPath', () => {
  assert.equal(pointsToPath([]), '');
  assert.equal(pointsToPath([{ x: 1, y: 2 }, { x: 3.14159, y: 4 }]), 'M 1 2 L 3.1 4');
  assert.ok(pointsToPath([{ x: 1, y: 2 }]).startsWith('M 1 2'));
});
