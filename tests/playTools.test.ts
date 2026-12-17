import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ICONS } from '../src/icons/names';
import {
  KIDS_MATCH_GOAL,
  gridRows,
  isNewBest,
  kidsGames,
  lockedLine,
  matchAccuracy,
  matchResultView,
  matchStars,
  matchTileLabel,
  practiceTools,
  secondsLeft,
  strengthChip,
  timerWarning,
} from '../src/features/play/logic';

test('timer: seconds round up, warning only in the last 10 s and never for kids', () => {
  assert.equal(secondsLeft(60_000), 60);
  assert.equal(secondsLeft(9_001), 10);
  assert.equal(secondsLeft(1), 1);
  assert.equal(secondsLeft(0), 0);
  assert.equal(secondsLeft(-50), 0);
  assert.equal(timerWarning(10_001, false), false);
  assert.equal(timerWarning(10_000, false), true);
  assert.equal(timerWarning(500, false), true);
  assert.equal(timerWarning(0, false), false, 'no warning once the round is over');
  assert.equal(timerWarning(5_000, true), false, 'kids have no pressure tone');
});

test('stars: kids by matches only, pro by matches and accuracy', () => {
  assert.equal(matchStars(3, 0, true), 0);
  assert.equal(matchStars(4, 50, true), 1, 'misses never count for kids');
  assert.equal(matchStars(8, 0, true), 2);
  assert.equal(matchStars(12, 9, true), 3);
  assert.equal(matchStars(5, 0, false), 0);
  assert.equal(matchStars(6, 0, false), 1);
  assert.equal(matchStars(12, 0, false), 2);
  assert.equal(matchStars(18, 4, false), 3);
  assert.equal(matchStars(18, 5, false), 2, 'a third star needs 80% right');
});

test('accuracy hides misses for kids', () => {
  assert.equal(matchAccuracy(6, 2, false), 0.75);
  assert.equal(matchAccuracy(0, 0, false), 0);
  assert.equal(matchAccuracy(6, 20, true), 1);
});

test('new best only beats the previous best and never at zero', () => {
  assert.equal(isNewBest(0, 0), false);
  assert.equal(isNewBest(1, 0), true);
  assert.equal(isNewBest(10, 10), false);
  assert.equal(isNewBest(11, 10), true);
});

test('result view: kids "You matched 14!" with a ring toward the goal, pro percent right and a New best banner', () => {
  const k = matchResultView({ matches: 14, misses: 6, bestCombo: 4, prevBest: 9, kids: true });
  assert.equal(k.headline, 'You matched 14!');
  assert.equal(k.big, '14');
  assert.equal(k.ring, 1);
  assert.equal(k.accuracy, 1);
  assert.equal(k.banner?.title, 'New best!');
  assert.ok(!k.label.includes('%'), 'kids never hear about misses');
  const half = matchResultView({ matches: KIDS_MATCH_GOAL / 2, misses: 0, bestCombo: 0, prevBest: 20, kids: true });
  assert.equal(half.ring, 0.5);
  assert.equal(half.banner, undefined);
  const p = matchResultView({ matches: 9, misses: 3, bestCombo: 5, prevBest: 0, kids: false });
  assert.equal(p.small, '75% right');
  assert.equal(p.ring, 0.75);
  assert.equal(p.stars, 1);
  assert.equal(p.banner?.tone, 'success');
  assert.equal(matchResultView({ matches: 0, misses: 0, bestCombo: 0, prevBest: 0, kids: true }).headline, 'Good try!');
});

test('locked line counts words to learn', () => {
  assert.equal(lockedLine(3, false), 'Learn 3 more words to unlock');
  assert.equal(lockedLine(1, true), 'Learn 1 more word to unlock');
  assert.equal(lockedLine(0, true), 'Learn 1 more word to unlock', 'never "0 more"');
});

test('tile labels say which column and whether picked', () => {
  assert.equal(matchTileLabel('chat', { side: 'left', selected: false, kids: false }), 'Word: chat');
  assert.equal(matchTileLabel('cat', { side: 'right', selected: true, kids: false }), 'Meaning: cat, selected');
  assert.equal(matchTileLabel('cat', { side: 'right', selected: true, kids: true }), 'Picture: cat, picked');
});

test('grid rows of two', () => {
  assert.deepEqual(gridRows([1, 2, 3, 4]), [[1, 2], [3, 4]]);
  assert.deepEqual(gridRows([1, 2, 3]), [[1, 2], [3]]);
  assert.deepEqual(gridRows([]), []);
  assert.deepEqual(gridRows([1, 2, 3], 0), [[1], [2], [3]]);
});

test('practice tools: four tiles in order with status lines; locked speed round says how many words', () => {
  const tiles = practiceTools({ spelling: { due: 2, known: 5, total: 40 }, speed: { ready: false, need: 3, best: 0 }, words: { count: 12, weak: 0 }, mistakes: 7 });
  assert.deepEqual(tiles.map((t) => t.key), ['spelling', 'speed', 'words', 'mistakes']);
  assert.equal(tiles[0]!.caption, '2 words to redo');
  assert.equal(tiles[1]!.caption, 'Learn 3 more words to unlock');
  assert.equal(tiles[1]!.muted, true);
  assert.equal(tiles[2]!.caption, '12 words');
  assert.equal(tiles[3]!.caption, '7 mistakes to fix');
  for (const t of tiles) assert.ok(t.icon in ICONS, `${t.icon} exists`);
  const ready = practiceTools({ spelling: { due: 0, known: 5, total: 40 }, speed: { ready: true, need: 0, best: 14 }, words: { count: 12, weak: 1 }, mistakes: 0 });
  assert.equal(ready[0]!.caption, '5 of 40 known');
  assert.equal(ready[1]!.caption, 'Best: 14 matches');
  assert.equal(ready[2]!.caption, '1 weak word');
  assert.equal(ready[3]!.caption, 'Nothing to fix');
  assert.equal(ready[3]!.muted, true);
  const noSpelling = practiceTools({ spelling: { due: 0, known: 0, total: 0 }, speed: { ready: true, need: 0, best: 0 }, words: { count: 0, weak: 0 }, mistakes: 0 });
  assert.deepEqual(noSpelling.map((t) => t.key), ['speed', 'words', 'mistakes']);
});

test('strength chips use the four tones', () => {
  assert.deepEqual(strengthChip('new'), { label: 'New', tone: 'neutral' });
  assert.deepEqual(strengthChip('learning'), { label: 'Learning', tone: 'warning' });
  assert.deepEqual(strengthChip('strong'), { label: 'Strong', tone: 'info' });
  assert.deepEqual(strengthChip('known'), { label: 'Known', tone: 'success' });
});

test('kids games row: spelling then Quick match, locked with the words still needed', () => {
  assert.deepEqual(kidsGames({ hasSpelling: true, canMatch: false, need: 3 }), [
    { key: 'spelling', locked: false, need: 0 },
    { key: 'match', locked: true, need: 3 },
  ]);
  assert.deepEqual(kidsGames({ hasSpelling: false, canMatch: true, need: 0 }), [{ key: 'match', locked: false, need: 0 }]);
});
