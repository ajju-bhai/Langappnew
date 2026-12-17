import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  getCourse, courseWordList, emptyProgress, speedDeck, speedReadiness, speedConfig, shortMeaning, startSpeed, tapSpeed, tickSpeed, speedXp, speedRemainingMs,
  SPEED_MIN_PAIRS, getPicture, type SpeedPair, type SpeedState,
} from '../src/core';

const fr = getCourse('fr-adult')!;
const frKids = getCourse('fr-kids')!;
const T0 = Date.UTC(2026, 5, 10, 9);
const knowAll = (c = fr) => ({ ...emptyProgress(), wordsKnown: courseWordList(c) });

test('deck from the French course: short meanings, no duplicate match text, shuffled by seed', () => {
  const deck = speedDeck(fr, knowAll(), 'adult', 7);
  assert.ok(deck.length >= SPEED_MIN_PAIRS);
  assert.ok(deck.every((p) => p.kind === 'text' && p.match.length <= 32 && p.match.length > 0));
  assert.equal(new Set(deck.map((p) => p.match.toLowerCase())).size, deck.length);
  assert.equal(new Set(deck.map((p) => p.word.toLowerCase())).size, deck.length);
  assert.deepEqual(speedDeck(fr, knowAll(), 'adult', 7), deck);
  assert.notDeepEqual(speedDeck(fr, knowAll(), 'adult', 8).map((p) => p.word), deck.map((p) => p.word));
});

test('kids decks use pictures only', () => {
  const deck = speedDeck(frKids, knowAll(frKids), 'kids', 1);
  assert.ok(deck.length >= SPEED_MIN_PAIRS);
  assert.ok(deck.every((p) => p.kind === 'picture' && !!getPicture(p.match)));
  assert.equal(new Set(deck.map((p) => p.match)).size, deck.length);
});

test('fewer than 8 met words: empty deck and how many more are needed', () => {
  const few = { ...emptyProgress(), wordsKnown: courseWordList(fr).slice(0, 3) };
  assert.deepEqual(speedDeck(fr, few, 'adult', 1), []);
  const r = speedReadiness(fr, few, 'adult');
  assert.equal(r.ready, false);
  assert.ok(r.need >= SPEED_MIN_PAIRS - 3);
  assert.equal(speedReadiness(fr, knowAll(), 'adult').ready, true);
  assert.equal(speedReadiness(fr, knowAll(), 'adult').need, 0);
});

test('shortMeaning keeps the first sense and cuts long text on a word boundary', () => {
  assert.equal(shortMeaning('hello; hi (informal)'), 'hello');
  assert.equal(shortMeaning('to go, to leave, to depart from a place'), 'to go', 'a long list keeps its first item');
  assert.equal(shortMeaning('to go, to leave'), 'to go, to leave', 'short text is kept whole');
  const long = shortMeaning('a very long explanation of a word that goes on and on without a break', 32);
  assert.ok(long.length <= 32);
  assert.ok(long.endsWith('…'));
  assert.equal(shortMeaning('cat'), 'cat');
});

const mini: SpeedPair[] = Array.from({ length: 8 }, (_, i) => ({ word: `w${i}`, match: `m${i}`, kind: 'text' }));
const pairOf = (s: SpeedState, side: 'left' | 'right', idx: number) => (side === 'left' ? s.left : s.right).indexOf(idx);

test('the board never starts solved', () => {
  for (let seed = 1; seed < 60; seed++) {
    const s = startSpeed(mini, { ...speedConfig('adult'), seed, now: T0 });
    assert.equal(s.left.length, 5);
    assert.ok(s.left.some((v, i) => v !== s.right[i]), `seed ${seed}`);
    assert.deepEqual([...s.left].sort(), [...s.right].sort());
  }
  assert.equal(speedConfig('kids').boardSize, 4);
  assert.equal(speedConfig('kids').durationMs, 90_000);
  assert.equal(speedConfig('teen').durationMs, 60_000);
});

test('match, miss, combo and refills cycle through the deck', () => {
  let s = startSpeed(mini, { boardSize: 4, durationMs: 60_000, seed: 3, now: T0 });
  const first = s.left[0]!;
  s = tapSpeed(s, 'left', 0, T0 + 10);
  assert.deepEqual(s.selected, { side: 'left', slot: 0 });
  assert.equal(tapSpeed(s, 'left', 0, T0 + 11).selected, null, 'tapping the selected tile again clears it');
  // miss
  const wrong = s.right.findIndex((v) => v !== first);
  const missed = tapSpeed(s, 'right', wrong, T0 + 20);
  assert.equal(missed.misses, 1);
  assert.equal(missed.combo, 0);
  assert.equal(missed.last?.kind, 'miss');
  // match
  s = tapSpeed(s, 'right', pairOf(s, 'right', first), T0 + 30);
  assert.equal(s.matches, 1);
  assert.equal(s.combo, 1);
  assert.equal(s.last?.kind, 'match');
  assert.ok(!s.left.includes(first), 'the matched pair leaves the board');
  assert.ok(s.left.includes(4), 'the next deck item comes in');
  assert.deepEqual([...s.left].sort(), [...s.right].sort());
  // keep matching: the deck cycles and the combo grows
  for (let k = 0; k < 10; k++) {
    const idx = s.left[0]!;
    s = tapSpeed(tapSpeed(s, 'left', 0, T0 + 100 + k), 'right', pairOf(s, 'right', idx), T0 + 100 + k);
    assert.deepEqual([...s.left].sort(), [...s.right].sort());
    assert.equal(new Set(s.left).size, 4);
  }
  assert.equal(s.matches, 11);
  assert.equal(s.bestCombo, 11);
});

test('time up ends the round and ignores taps', () => {
  let s = startSpeed(mini, { boardSize: 5, durationMs: 60_000, seed: 1, now: T0 });
  assert.equal(speedRemainingMs(s, T0 + 50_000), 10_000);
  assert.equal(tickSpeed(s, T0 + 59_999), s);
  s = tickSpeed(s, T0 + 60_000);
  assert.equal(s.done, true);
  assert.equal(speedRemainingMs(s, T0), 0);
  assert.equal(tapSpeed(s, 'left', 0, T0 + 61_000).selected, null);
  const late = tapSpeed(startSpeed(mini, { boardSize: 5, durationMs: 1000, seed: 1, now: T0 }), 'left', 0, T0 + 5000);
  assert.equal(late.done, true);
  assert.equal(startSpeed([], { boardSize: 5, durationMs: 1000, now: T0 }).done, true);
});

test('XP: one per match up to 20 a round, 60 a day', () => {
  assert.equal(speedXp(14, 0), 14);
  assert.equal(speedXp(35, 0), 20);
  assert.equal(speedXp(20, 50), 10);
  assert.equal(speedXp(5, 60), 0);
  assert.equal(speedXp(-3, 0), 0);
});
