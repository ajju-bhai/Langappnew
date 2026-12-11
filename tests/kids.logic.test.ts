import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getCourse } from '../src/core';
import { lessonForGrapheme, nodeState, nodeX, soundsOrder, trailPath } from '../src/features/kids/logic';

const kids = getCourse('en-kids')!;

test('lessonForGrapheme: letters, digraphs and unknowns', () => {
  assert.equal(lessonForGrapheme(kids, 's')!.id, 'en-kids.k1.u1.l1');
  assert.equal(lessonForGrapheme(kids, 'q')!.id, 'en-kids.k1.u4.l4');
  assert.ok(lessonForGrapheme(kids, 'sh')!.id.startsWith('en-kids.k2.u6'));
  assert.equal(lessonForGrapheme(kids, '?'), undefined);
  for (const p of kids.phonics!) assert.ok(lessonForGrapheme(kids, p.grapheme), p.grapheme);
});

test('map helpers', () => {
  for (let i = 0; i < 50; i++) assert.ok(nodeX(i) >= 0.19 && nodeX(i) <= 0.81);
  assert.equal(trailPath([{ x: 1, y: 1 }]), '');
  assert.ok(trailPath([{ x: 1, y: 1 }, { x: 5, y: 9 }]).startsWith('M 1 1 C'));
  assert.equal(nodeState({ done: true, isCurrent: true, access: 'blocked' }), 'done');
  assert.equal(nodeState({ done: false, isCurrent: true, access: 'open' }), 'current');
  assert.equal(nodeState({ done: false, isCurrent: false, access: 'soft_locked' }), 'locked');
  assert.deepEqual(soundsOrder(['a', 'b', 'sh']), { letters: ['a', 'b'], digraphs: ['sh'] });
});
