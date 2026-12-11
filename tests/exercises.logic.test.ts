import { test } from 'node:test';
import assert from 'node:assert/strict';
import { answer, gradeAnswer } from '../src/core/engine/grade';
import type { Course, Exercise, LetterTraceExercise } from '../src/core/content/types';
import { ALL_TYPE_EXERCISES } from './fixtures/allTypes';
import { pathToPolylines, sampleStrokes, strokeStarts, traceCoverage, densify, type Pt } from '../src/exercises/logic/traceMath';
import { makeTiles, placeTile, placedLabels, removeTile, bankTiles } from '../src/exercises/logic/tiles';
import { splitCloze } from '../src/exercises/logic/cloze';
import { parseMarkdown } from '../src/exercises/logic/markdown';
import { conversationCursor } from '../src/exercises/logic/conversation';
import { makePairBoard, emptyAssignment, connect, disconnect, toMatches, holderOf, pairCorrectness, slotOf, PAIR_SLOTS } from '../src/exercises/logic/pairs';
import { diffWords, bestDiff, summarizeDiff } from '../src/exercises/logic/dictation';
import { missedSyllableText, syllabify, syllableText } from '../src/exercises/logic/syllables';
import { segmentText, countParagraphs, lengthState, topSeverity } from '../src/exercises/logic/highlight';
import { ladderAfter, buildStartOptions, alternativesFrom, effectiveRate, usesSelfAssess, SLOW_RATE } from '../src/exercises/logic/speak';
import { feedbackKind, excludedTypes, minutesSince, toPercent, isTeachingCard, mistakeIds, describeExercise } from '../src/exercises/logic/flow';
import { findExercise } from '../src/exercises/logic/find';

test('traceMath copy: tracing the strokes exactly passes, a dot does not', () => {
  const t = ALL_TYPE_EXERCISES[0] as LetterTraceExercise;
  const guide = sampleStrokes(t.strokes, 6);
  const drawn: Pt[] = [];
  for (const d of t.strokes) for (const line of pathToPolylines(d)) drawn.push(...densify(line, 4));
  assert.ok(traceCoverage(guide, drawn) >= 0.95);
  assert.ok(traceCoverage(guide, [{ x: 5, y: 5 }]) < 0.1);
  assert.equal(strokeStarts(t.strokes).length, 2);
  assert.equal(gradeAnswer(t, answer.trace(traceCoverage(guide, drawn))).correct, true);
});

test('tiles: bank and answer move tiles one by one; duplicates keep unique ids', () => {
  const tiles = makeTiles(['the', 'cat', 'the'], ['dog'], 7);
  assert.equal(tiles.length, 4);
  assert.equal(new Set(tiles.map((t) => t.id)).size, 4);
  let placed: string[] = [];
  for (const t of tiles.filter((x) => x.label !== 'dog')) placed = placeTile(placed, t.id);
  assert.equal(placedLabels(tiles, placed).length, 3);
  assert.deepEqual(bankTiles(tiles, placed).map((t) => t.label), ['dog']);
  assert.equal(removeTile(placed, placed[0]!).length, 2);
  assert.deepEqual(splitCloze('She ___ home.'), { before: 'She ', after: ' home.' });
  assert.equal(parseMarkdown('**Hi** there\n\n- a\n- b').length, 2);
  assert.equal(conversationCursor([{ speaker: 'npc' }, { speaker: 'user', choices: [{}] }], 0).pendingChoiceTurn, 1);
});

test('pairs: board keeps the content order on the left, shuffles the right, and maps back to engine indices', () => {
  const pairs: Array<[string, string]> = [['big', 'large'], ['quick', 'fast'], ['happy', 'glad'], ['begin', 'start']];
  const board = makePairBoard(pairs, ['slow'], 'ex1');
  assert.deepEqual(board.left.map((l) => l.label), ['big', 'quick', 'happy', 'begin']);
  assert.equal(board.right.length, 5);
  assert.deepEqual([...board.right.map((r) => r.index)].sort(), [0, 1, 2, 3, 4]);
  assert.notDeepEqual(board.right.slice(0, 4).map((r) => r.index), [0, 1, 2, 3]);
  assert.deepEqual(makePairBoard(pairs, ['slow'], 'ex1'), board, 'deterministic');
  let a = emptyAssignment(4);
  assert.equal(toMatches(a), null);
  a = connect(a, 0, 0);
  a = connect(a, 1, 0); // steals right 0 from left 0
  assert.equal(a[0], undefined);
  assert.equal(holderOf(a, 0), 1);
  a = connect(connect(connect(a, 0, 1), 2, 2), 3, 3);
  assert.deepEqual(toMatches(a), [1, 0, 2, 3]);
  assert.deepEqual(pairCorrectness(a), [false, false, true, true]);
  assert.equal(toMatches(disconnect(a, 2)), null);
  assert.equal(slotOf(PAIR_SLOTS + 2), 2);
  // engine agrees with the mapping
  const ex: Exercise = { id: 'p', type: 'synonym_match', pairs, distractors: ['slow'] };
  assert.equal(gradeAnswer(ex, answer.pairs([0, 1, 2, 3])).correct, true);
  assert.equal(gradeAnswer(ex, answer.pairs([1, 0, 2, 3])).correct, false);
});

test('dictation diff marks wrong, missing and extra words and ignores case and punctuation', () => {
  assert.deepEqual(summarizeDiff(diffWords('I have a cat.', 'i have a cat')), { same: 4, wrong: 0, missing: 0, extra: 0 });
  const d = diffWords('She goes to school every day.', 'She go to school day');
  const s = summarizeDiff(d);
  assert.equal(s.wrong, 1);
  assert.equal(s.missing, 1);
  assert.equal(d.find((x) => x.kind === 'wrong')?.expected, 'goes');
  assert.equal(d.find((x) => x.kind === 'missing')?.expected, 'every');
  assert.equal(summarizeDiff(diffWords('a b', 'a x b')).extra, 1);
  assert.equal(bestDiff(['I am here', 'I am there'], 'I am there').items.every((i) => i.kind === 'same'), true);
  assert.equal(diffWords('', '').length, 0);
});

test('syllables', () => {
  const cases: Array<[string, string]> = [
    ['banana', 'ba·na·na'],
    ['apple', 'ap·ple'],
    ['table', 'ta·ble'],
    ['hello', 'hel·lo'],
    ['computer', 'com·pu·ter'],
    ['pencil', 'pen·cil'],
    ['rabbit', 'rab·bit'],
    ['monster', 'mon·ster'],
    ['teacher', 'tea·cher'],
    ['cat', 'cat'],
    ['name', 'name'],
    ['Banana', 'Ba·na·na'],
    ['engineer', 'en·gi·neer'],
    ['beautiful', 'beau·ti·ful'],
    ['hotel', 'ho·tel'],
    ['Chennai', 'Chen·nai'],
    ['singer', 'sin·ger'],
    ['pocket', 'pock·et'],
  ];
  for (const [w, want] of cases) assert.equal(syllableText(w), want, w);
  assert.equal(syllableText('big apple'), 'big ap·ple');
  assert.deepEqual(syllabify('1234'), ['1234']);
  assert.equal(syllabify('banana').join(''), 'banana');
});

test('highlight segments cover the text exactly and report overlaps', () => {
  const text = 'i like cats. They is nice';
  const segs = segmentText(text, [
    { id: 0, start: 0, end: 1, severity: 'error' },
    { id: 1, start: 13, end: 20, severity: 'warn' },
    { id: 2, start: 18, end: 20, severity: 'tip' },
  ]);
  assert.equal(segs.map((s) => s.text).join(''), text);
  assert.deepEqual(segs[0]!.ids, [0]);
  const overlap = segs.find((s) => s.start === 18)!;
  assert.deepEqual(overlap.ids, [1, 2]);
  assert.equal(topSeverity([1, 2], [{ id: 1, start: 0, end: 1, severity: 'warn' }, { id: 2, start: 0, end: 1, severity: 'tip' }]), 'warn');
  assert.equal(segmentText('', []).length, 0);
  // zero-length and out-of-range spans are clipped, never throw
  const odd = segmentText('abc', [{ id: 9, start: 3, end: 3 }, { id: 8, start: -4, end: 99 }]);
  assert.equal(odd.map((s) => s.text).join(''), 'abc');
  assert.equal(countParagraphs('One.\n\nTwo.\nThree.\n'), 3);
  assert.equal(lengthState(0, 50, 80), 'empty');
  assert.equal(lengthState(30, 50, 80), 'under');
  assert.equal(lengthState(60, 50, 80), 'ok');
  assert.equal(lengthState(90, 50, 80), 'over');
});

test('speak ladder, recogniser options and self-assess rules', () => {
  assert.deepEqual(ladderAfter(0), { canRetry: true, autoSlow: false, showSyllables: false, offerEscape: false });
  assert.deepEqual(ladderAfter(1), { canRetry: true, autoSlow: false, showSyllables: false, offerEscape: false });
  assert.deepEqual(ladderAfter(2), { canRetry: true, autoSlow: true, showSyllables: true, offerEscape: false });
  assert.deepEqual(ladderAfter(3), { canRetry: false, autoSlow: false, showSyllables: true, offerEscape: true });
  const one = buildStartOptions({ lang: 'en-US', target: 'moon', onDeviceOnly: true, onDeviceSupported: true });
  assert.equal(one.androidIntentOptions.EXTRA_LANGUAGE_MODEL, 'web_search');
  assert.equal(one.requiresOnDeviceRecognition, true);
  assert.equal(one.maxAlternatives, 5);
  assert.equal(one.androidIntentOptions.EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS, 1200);
  assert.deepEqual(one.contextualStrings, ['moon']);
  const many = buildStartOptions({ lang: 'en-GB', target: 'I like red apples', onDeviceOnly: true, onDeviceSupported: false });
  assert.equal(many.androidIntentOptions.EXTRA_LANGUAGE_MODEL, 'free_form');
  assert.equal(many.requiresOnDeviceRecognition, false);
  assert.deepEqual(alternativesFrom([{ transcript: ' Moon ' }, { transcript: 'moon' }, { transcript: '' }, { transcript: 'mood' }, {}]), ['Moon', 'mood']);
  assert.equal(effectiveRate(0.85), 0.85);
  assert.equal(effectiveRate(1, true), SLOW_RATE);
  assert.equal(effectiveRate(NaN), 1);
  assert.equal(effectiveRate(9), 1.5);
  assert.equal(usesSelfAssess('auto', 'ready'), false);
  assert.equal(usesSelfAssess('auto', 'denied'), true);
  assert.equal(usesSelfAssess('auto', 'no-native'), true);
  assert.equal(usesSelfAssess('self', 'ready'), true);
  assert.equal(usesSelfAssess('auto', 'checking'), false);
});

test('player flow helpers', () => {
  assert.equal(feedbackKind({ correct: true }), 'correct');
  assert.equal(feedbackKind({ correct: true, near: true }), 'near');
  assert.equal(feedbackKind({ correct: false }), 'incorrect');
  assert.deepEqual(excludedTypes({ speakingMode: 'auto' }), []);
  assert.deepEqual(excludedTypes({ speakingMode: 'off' }), ['speak_word', 'speak_sentence']);
  assert.deepEqual(excludedTypes({ speakingMode: 'auto', speakingEnabled: false }), ['speak_word', 'speak_sentence']);
  assert.equal(minutesSince(0, 10_000), 1);
  assert.equal(minutesSince(0, 5 * 60_000), 5);
  assert.equal(minutesSince(0, 999 * 60_000), 60);
  assert.equal(toPercent(0.876), 88);
  assert.equal(toPercent(2), 100);
  assert.equal(mistakeIds([{ exerciseId: 'a', correct: false, scored: true, score: 0 }, { exerciseId: 'b', correct: true, scored: true, score: 1 }, { exerciseId: 'c', correct: false, scored: false, score: 1 }]).join(), 'a');
});

test('describeExercise and findExercise cover every exercise type', () => {
  const course = { id: 'c', title: 'c', track: 'adult', sourceLang: 'any', targetLang: 'en', levels: [{ id: 'l', code: 'A1', title: 't', description: '', canDo: [], status: 'available', units: [{ id: 'u', title: 'u', description: '', objectives: [], skills: [], goalTags: [], kind: 'core', status: 'available', lessons: [{ id: 'ls', title: 'ls', objectives: [], skill: 'grammar', kind: 'practice', estMinutes: 5, exercises: ALL_TYPE_EXERCISES }] }] }] } as Course;
  assert.equal(new Set(ALL_TYPE_EXERCISES.map((e) => e.type)).size, 25);
  for (const ex of ALL_TYPE_EXERCISES) {
    const d = describeExercise(ex);
    assert.equal(typeof d.prompt, 'string');
    assert.equal(typeof d.answer, 'string');
    assert.ok(d.prompt.length > 0, ex.type);
    assert.equal(findExercise(course, ex.id)?.exercise, ex);
    assert.equal(findExercise(course, ex.id)?.lesson.id, 'ls');
  }
  assert.equal(isTeachingCard(ALL_TYPE_EXERCISES[9]!), true);
  assert.equal(isTeachingCard(ALL_TYPE_EXERCISES[1]!), false);
  assert.equal(gradeAnswer(ALL_TYPE_EXERCISES[9]!, answer.ack()).correct, true);
  assert.equal(findExercise(course, 'nope'), undefined);
});

test('missed-word syllables only list the words that were missed and have more than one syllable', () => {
  const words = [
    { target: 'i', status: 'ok' },
    { target: 'am', status: 'missed' },
    { target: 'an', status: 'ok' },
    { target: 'engineer', status: 'missed' },
    { target: 'hotel', status: 'close' },
  ];
  assert.equal(missedSyllableText(words), 'en·gi·neer  ho·tel');
  assert.equal(missedSyllableText([{ target: 'engineer', status: 'ok' }]), '');
});
