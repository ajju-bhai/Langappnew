import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseMarkdown, parseInline } from '../src/ui/adult/logic/markdown';
import { makeTiles, placeTile, removeTile, placedLabels, bankTiles } from '../src/ui/adult/logic/tiles';
import { splitCloze, fillCloze } from '../src/ui/adult/logic/cloze';
import { conversationCursor, choiceTurnCount } from '../src/ui/adult/logic/conversation';
import {
  cefrLadder, orderedOpenLessons, currentUnitIndex, lessonsToday, dailyTargetLessons, last7Days, nextIntervalLabel, conversationScenarios,
  findFocusLesson, overallAccuracy,
} from '../src/ui/adult/logic/path';
import { getCourse, flattenUnits, emptyProgress, isUnitUnlocked, createCard, DAY_MS, type Progress } from '../src/core';

const NOW = Date.UTC(2026, 5, 10, 12, 0, 0);

test('markdown: headings, bold, bullets, paragraphs, tables', () => {
  const blocks = parseMarkdown('## Title\n\nSome **bold** and *it* text\ncontinues.\n\n- one\n- **two**\n\n| A | B |\n|---|---|\n| x | y |\n| z | w |');
  assert.deepEqual(blocks.map((b) => b.kind), ['heading', 'paragraph', 'bullets', 'table']);
  const p = blocks[1]!;
  assert.ok(p.kind === 'paragraph');
  assert.deepEqual(p.inlines.map((i) => [i.text, !!i.bold, !!i.italic]), [['Some ', false, false], ['bold', true, false], [' and ', false, false], ['it', false, true], [' text continues.', false, false]]);
  const t = blocks[3]!;
  assert.ok(t.kind === 'table');
  assert.equal(t.header.length, 2);
  assert.equal(t.rows.length, 2);
  assert.equal(t.rows[1]![0]![0]!.text, 'z');
  const b = blocks[2]!;
  assert.ok(b.kind === 'bullets' && b.items.length === 2 && b.items[1]![0]!.bold === true);
});

test('markdown: plain and empty input', () => {
  assert.deepEqual(parseMarkdown(''), []);
  assert.deepEqual(parseInline('plain'), [{ text: 'plain' }]);
});

test('tiles: shuffle is deterministic, complete, and move logic works', () => {
  const a = makeTiles(['I', 'am', 'Anna'], ['is'], 42);
  const b = makeTiles(['I', 'am', 'Anna'], ['is'], 42);
  assert.deepEqual(a, b);
  assert.equal(a.length, 4);
  assert.equal(new Set(a.map((t) => t.id)).size, 4);
  const dup = makeTiles(['the', 'the'], [], 1);
  assert.equal(new Set(dup.map((t) => t.id)).size, 2);
  let placed: string[] = [];
  placed = placeTile(placed, a[2]!.id);
  placed = placeTile(placed, a[0]!.id);
  placed = placeTile(placed, a[0]!.id); // no duplicate
  assert.equal(placed.length, 2);
  assert.deepEqual(placedLabels(a, placed), [a[2]!.label, a[0]!.label]);
  assert.equal(bankTiles(a, placed).length, 2);
  assert.deepEqual(removeTile(placed, a[2]!.id), [a[0]!.id]);
});

test('cloze split/fill', () => {
  assert.deepEqual(splitCloze('Good ___!'), { before: 'Good ', after: '!' });
  assert.equal(fillCloze('Good ___!', 'morning'), 'Good morning!');
  assert.deepEqual(splitCloze('no blank'), { before: 'no blank', after: '' });
});

test('conversation cursor', () => {
  const turns = [
    { speaker: 'npc' as const },
    { speaker: 'user' as const, choices: [1, 2] },
    { speaker: 'npc' as const },
    { speaker: 'user' as const, choices: [1] },
    { speaker: 'npc' as const },
  ];
  assert.equal(choiceTurnCount(turns), 2);
  assert.deepEqual(conversationCursor(turns, 0), { visible: 2, pendingChoiceTurn: 1, done: false });
  assert.deepEqual(conversationCursor(turns, 1), { visible: 4, pendingChoiceTurn: 3, done: false });
  assert.deepEqual(conversationCursor(turns, 2), { visible: 5, pendingChoiceTurn: null, done: true });
});

function progressWith(ids: string[], accuracy = 1, at = NOW): Progress {
  const p = emptyProgress();
  for (const id of ids) p.completedLessons[id] = { stars: 3, accuracy, attempts: 1, completedAt: at };
  return p;
}

test('path: ladder, ordering by goal, current unit', () => {
  const course = getCourse('en-adult')!;
  const units = flattenUnits(course);
  const fresh = emptyProgress();
  const ladder = cefrLadder(course, fresh);
  assert.equal(ladder.length, 7);
  assert.equal(ladder.find((r) => r.cefr === 'A1')!.status, 'current');
  assert.equal(ladder.find((r) => r.cefr === 'B2')!.hasContent, false);

  const flags = units.map((_, i) => isUnitUnlocked(units, i, fresh));
  assert.deepEqual(flags.slice(0, 2), [true, false]);
  const open = orderedOpenLessons(units, flags, fresh, 'work');
  assert.equal(open.length, units[0]!.lessons.length); // only unit 0 unlocked, goal doesn't match
  assert.equal(currentUnitIndex(units, flags, fresh), 0);

  const allIds = units.flatMap((u) => u.lessons.map((l) => l.id));
  const all = progressWith(allIds);
  const done = cefrLadder(course, all);
  assert.equal(done.find((r) => r.cefr === 'A1')!.status, 'done');
  assert.equal(done.find((r) => r.cefr === 'A2')!.status, 'done');
  assert.equal(done.filter((r) => r.status === 'current').length, 0);

  // Unlock everything by good accuracy: goal order puts travel unit first.
  const good = progressWith(units[0]!.lessons.map((l) => l.id));
  const flags2 = units.map((_, i) => isUnitUnlocked(units, i, good));
  const open2 = orderedOpenLessons(units, flags2, good, 'travel');
  assert.ok(open2.length > 0);
  assert.ok(open2[0]!.goalMatch);
  assert.ok(units[open2[0]!.unitIndex]!.goalTags.includes('travel'));
  assert.ok(findFocusLesson(units, open2, 'speaking'));
});

test('path: today counts, daily target, last 7 days, accuracy', () => {
  const p = progressWith(['a', 'b']);
  p.completedLessons['c'] = { stars: 1, accuracy: 0.5, attempts: 1, completedAt: NOW - 2 * DAY_MS };
  assert.equal(lessonsToday(p, NOW, 0), 2);
  assert.equal(dailyTargetLessons(15), 3);
  assert.equal(dailyTargetLessons(undefined), 2);
  assert.equal(dailyTargetLessons(1), 1);
  const bars = last7Days(p, NOW, 0);
  assert.equal(bars.length, 7);
  assert.equal(bars[6]!.count, 2);
  assert.equal(bars[6]!.isToday, true);
  assert.equal(bars[4]!.count, 1);
  // 2026-06-10 is a Wednesday
  assert.equal(bars[6]!.label, 'W');
  assert.ok(Math.abs(overallAccuracy(p) - 5 / 6) < 1e-9);
});

test('path: SRS interval labels and scenarios', () => {
  const c = createCard('x', NOW);
  assert.equal(nextIntervalLabel(c, 'again', NOW), '10 min');
  assert.equal(nextIntervalLabel(c, 'good', NOW), '1 d');
  assert.equal(nextIntervalLabel(c, 'easy', NOW), '3 d');
  const units = flattenUnits(getCourse('en-adult')!);
  const sc = conversationScenarios(units);
  assert.ok(sc.length >= 1);
  assert.ok(sc.every((s) => s.turns > 0));
});
