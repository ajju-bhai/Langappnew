import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mapColumns, mapFocus, snakeHeight, snakePoints, snakeTrail } from '../src/features/kids/logic';
import { quickSwitchNeedsGate, switcherOrder } from '../src/features/profiles/logic/learners';
import { fontScaleCap, a11y } from '../src/design/tokens';

test('kids map uses 4 stones a row, 3 on very narrow screens', () => {
  assert.equal(mapColumns(358), 4);
  assert.equal(mapColumns(280), 3);
});

test('snake layout runs left to right, then back, without gaps', () => {
  const pts = snakePoints(7, 320, 4, 84, 6);
  assert.equal(pts.length, 7);
  assert.deepEqual(pts.slice(0, 4).map((p) => p.x), [40, 120, 200, 280]);
  assert.deepEqual(pts.slice(4).map((p) => p.x), [280, 200, 120]);
  assert.equal(pts[0]!.y, 6 + 42);
  assert.equal(pts[4]!.y, 6 + 84 + 42);
  assert.equal(snakeHeight(7, 4, 84), 168);
  assert.equal(snakeHeight(4, 4, 84), 84);
  assert.equal(snakeHeight(0, 4, 84), 0);
});

test('a seven-lesson unit fits in two rows, about a third of the old height', () => {
  const oldHeight = 7 * 112;
  assert.ok(snakeHeight(7, 4, 84) < oldHeight / 3);
});

test('snake trail goes straight along rows and bends at row ends', () => {
  const pts = snakePoints(6, 320, 4, 84);
  const d = snakeTrail(pts);
  assert.ok(d.startsWith('M 40 42'));
  assert.equal((d.match(/ L /g) ?? []).length, 4);
  assert.equal((d.match(/ C /g) ?? []).length, 1);
  assert.ok(d.includes('C 308 42 308 126 280 126'));
  assert.equal(snakeTrail(pts.slice(0, 1)), '');
});

test('map opens on the unit holding the next lesson', () => {
  const lv = (id: string, units: Array<{ id: string; lessons: string[]; open: boolean }>) => ({
    id,
    units: units.map((u) => ({ open: u.open, unit: { id: u.id, lessons: u.lessons.map((x) => ({ id: x })) } })),
  });
  const levels = [
    lv('K1', [{ id: 'u1', lessons: ['a', 'b'], open: true }, { id: 'u2', lessons: ['c'], open: true }]),
    lv('K2', [{ id: 'u3', lessons: ['d'], open: false }]),
  ];
  assert.deepEqual(mapFocus(levels, 'c'), { levelId: 'K1', unitId: 'u2' });
  assert.deepEqual(mapFocus(levels, 'd'), { levelId: 'K2', unitId: 'u3' });
  assert.deepEqual(mapFocus(levels, undefined), { levelId: 'K1', unitId: 'u1' });
  assert.deepEqual(mapFocus([lv('K1', [{ id: 'u1', lessons: [], open: false }])], 'zz'), { levelId: 'K1', unitId: 'u1' });
});

test('a child needs a grown-up to switch to an older learner', () => {
  assert.equal(quickSwitchNeedsGate('kids', 'kids'), false);
  assert.equal(quickSwitchNeedsGate('kids', 'adult'), true);
  assert.equal(quickSwitchNeedsGate('kids', 'all'), true);
  assert.equal(quickSwitchNeedsGate('adult', 'kids'), false);
  assert.equal(quickSwitchNeedsGate('teen', 'all'), false);
});

test('large phone text is capped per role, tighter for big headings and on kids', () => {
  assert.ok(fontScaleCap('display') <= 1.1);
  assert.ok(fontScaleCap('h1') <= 1.1);
  assert.ok(fontScaleCap('body') > fontScaleCap('h1'));
  for (const role of ['display', 'h1', 'h2', 'h3', 'title', 'body', 'bodySm', 'label', 'caption', 'overline', 'statLg', 'stat', 'statSm'] as const) {
    assert.ok(fontScaleCap(role) <= a11y.maxFontSizeMultiplier);
    assert.ok(fontScaleCap(role, true) <= 1.15);
  }
});

test('the switch learner list puts the current learner first', () => {
  const mk = (id: string, name: string, createdAt: number) => ({ id, name, createdAt });
  const list = [mk('c', 'Cara', 3), mk('a', 'Ann', 1), mk('b', 'Bo', 2)];
  assert.deepEqual(switcherOrder(list, 'b').map((p) => p.id), ['b', 'a', 'c']);
  assert.deepEqual(switcherOrder(list, 'a').map((p) => p.id), ['a', 'b', 'c']);
  assert.deepEqual(switcherOrder(list, 'zz').map((p) => p.id), ['a', 'b', 'c']);
});
