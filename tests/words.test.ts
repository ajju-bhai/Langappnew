import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  getCourse, courseWordIds, courseWordList, courseCards, courseDueCards, isCourseWord, metWords, metEntries, wordStrength, courseWords, filterWords, weakCards, isWeak,
  createCard, review, emptyProgress, DAY_MS, type SrsCard,
} from '../src/core';
import { courseDueCount, courseWordsCount } from '../src/state/selectors';

const T0 = Date.UTC(2026, 5, 10, 9);
const fr = getCourse('fr-adult')!;
const en = getCourse('en-adult')!;

test('course words come from lesson word lists, deduplicated', () => {
  const list = courseWordList(fr);
  assert.ok(list.length > 50);
  assert.equal(new Set(list.map((w) => w.toLowerCase())).size, list.length);
  assert.equal(courseWordIds(fr).size, list.length);
  assert.ok(isCourseWord(fr, list[0]!.toUpperCase()));
  assert.ok(!isCourseWord(fr, 'good morning'));
});

test('review cards are scoped to the course, so other languages never count', () => {
  const frWord = courseWordList(fr)[0]!;
  const enWord = courseWordList(en)[0]!;
  const cards = [createCard(frWord, T0), createCard(enWord, T0), createCard('stray', T0)];
  assert.deepEqual(courseCards(cards, fr).map((c) => c.id), [frWord]);
  assert.deepEqual(courseCards(cards, en).map((c) => c.id), [enWord]);
  assert.equal(courseDueCards(cards, fr, T0).length, 1);
  assert.equal(courseDueCount(cards, fr, T0), 1);
  assert.equal(courseDueCount(cards, fr, T0 - 1), 0);
});

test('met words: this course only, in course order; entries need a glossary meaning', () => {
  const list = courseWordList(fr);
  const p = { ...emptyProgress(), wordsKnown: ['good morning', list[2]!, list[0]!] };
  assert.deepEqual(metWords(fr, p), [list[0], list[2]]);
  assert.equal(courseWordsCount(fr, p), 2);
  assert.equal(metWords(en, p).length, 1);
  const all = { ...emptyProgress(), wordsKnown: list };
  assert.ok(metEntries(fr, all).length > 0);
  assert.ok(metEntries(fr, all).length <= list.length);
  assert.ok(metEntries(fr, all).every((g) => typeof g.meaning === 'string'));
});

test('word strength: new, learning, strong, known', () => {
  let c: SrsCard = createCard('w', T0);
  assert.equal(wordStrength(undefined), 'new');
  assert.equal(wordStrength(c), 'new');
  c = review(c, 'good', T0);
  assert.equal(wordStrength(c), 'learning');
  c = review(c, 'good', c.due);
  assert.equal(wordStrength(c), 'strong');
  c = review(c, 'good', c.due);
  assert.equal(wordStrength(c), 'known');
  assert.equal(wordStrength(review(c, 'again', c.due)), 'learning');
});

test('my words list, search and filters', () => {
  const list = courseWordList(fr);
  const p = { ...emptyProgress(), wordsKnown: list.slice(0, 6) };
  let weak = review(createCard(list[1]!, T0), 'again', T0);
  weak = review(weak, 'good', T0 + 1);
  let known = createCard(list[2]!, T0);
  for (let i = 0; i < 3; i++) known = review(known, 'easy', known.due);
  const extra = createCard(list[10]!, T0); // a card for a lesson word not passed yet
  const rows = courseWords(fr, p, [weak, known, extra, createCard('good morning', T0)]);
  assert.equal(rows.length, 7);
  assert.equal(rows[1]!.strength, 'learning');
  assert.ok(isWeak(rows[1]!));
  assert.equal(rows[2]!.strength, 'known');
  assert.equal(rows[0]!.strength, 'new');
  assert.deepEqual(filterWords(rows, '', 'weak', 'fr').map((r) => r.word), [list[1]]);
  assert.deepEqual(filterWords(rows, '', 'known', 'fr').map((r) => r.word), [list[2]]);
  assert.equal(filterWords(rows, '', 'all', 'fr').length, 7);
  const target = rows.find((r) => r.meaning)!;
  assert.ok(filterWords(rows, target.word.toUpperCase(), 'all', 'fr').some((r) => r.word === target.word), 'search ignores case');
  assert.ok(filterWords(rows, target.meaning!.split(' ')[0]!, 'all', 'fr').some((r) => r.word === target.word), 'search matches meanings');
  assert.deepEqual(filterWords(rows, 'zzzz-no-such-word', 'all', 'fr'), []);
});

test('weakest cards: most lapses first, then shortest interval, then id', () => {
  const [a, b, c, d] = courseWordList(fr);
  const cards: SrsCard[] = [
    { ...createCard(a!, T0), lapses: 0, intervalDays: 1 },
    { ...createCard(b!, T0), lapses: 2, intervalDays: 3 },
    { ...createCard(c!, T0), lapses: 2, intervalDays: 1 },
    { ...createCard(d!, T0), lapses: 0, intervalDays: 1 },
    { ...createCard('good morning', T0), lapses: 9, intervalDays: 0, due: T0 - DAY_MS },
  ];
  const w = weakCards(cards, fr, 3).map((x) => x.id);
  assert.deepEqual(w, [c, b, [a!, d!].sort()[0]]);
  assert.equal(weakCards(cards, fr).length, 4);
});
