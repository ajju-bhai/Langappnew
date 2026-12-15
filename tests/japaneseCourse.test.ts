import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_PACKS, courseFor, coursesForTrack, flattenLessons, getCourse, gradeAnswer, gradeContext, japanesePack, learnableLanguages, placement,
  placementBankFor, sessionReducer, startSession, ttsLocaleFor, validatePack, type Course, type Exercise,
} from '../src/core';
import { correctAnswer } from './helpers';

const IDS = ['ja-kids', 'ja-teen', 'ja-adult'] as const;
const courses = IDS.map((id) => getCourse(id)!);
const HIRAGANA = 'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん'.split('');
const KATAKANA = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワン'.split('');
const SIGNS = ['が', 'ぱ', 'っ', 'しゃ', 'きょ', 'ー'];
const KANJI = '一二三人口目手日月山川木火水'.split('');

const taughtIn = (c: Course, levelIndex: number): Set<string> =>
  new Set(c.levels[levelIndex]!.units.flatMap((u) => u.lessons).flatMap((l) => l.exercises).flatMap((e: Exercise) => (e.type === 'phonics_sound' ? [e.grapheme] : [])));

test('Japanese ships for every track, after the other languages, and speaks Japanese', () => {
  assert.ok(ALL_PACKS.includes(japanesePack));
  assert.deepEqual(validatePack(japanesePack).errors, []);
  assert.deepEqual(validatePack(japanesePack).warnings, []);
  for (const track of ['kids', 'teen', 'adult'] as const) {
    assert.equal(coursesForTrack(track)[0]!.targetLang, 'en', 'English stays the default');
    assert.equal(courseFor(track, 'ja')!.id, `ja-${track}`);
  }
  assert.deepEqual(learnableLanguages().map((l) => l.code), ['en', 'fr', 'hi', 'ta', 'de', 'ja']);
  for (const c of courses) {
    assert.equal(c.targetLang, 'ja');
    assert.equal(ttsLocaleFor(c), 'ja-JP');
    for (const l of c.levels) assert.ok(l.id.startsWith(`${c.id}.`));
  }
});

test('every Japanese course, adults too, starts with hiragana, then katakana, then kanji', () => {
  for (const c of courses) {
    assert.equal(c.levels[0]!.status, 'available');
    const first = taughtIn(c, 0);
    for (const ch of HIRAGANA) assert.ok(first.has(ch), `${c.id}: hiragana ${ch} in the first level`);
    for (const ch of SIGNS.filter((s) => s !== 'ー')) assert.ok(first.has(ch), `${c.id}: ${ch} in the first level`);
    const second = taughtIn(c, 1);
    for (const ch of KATAKANA) assert.ok(second.has(ch), `${c.id}: katakana ${ch} in the second level`);
    const graphemes = new Set((c.phonics ?? []).map((p) => p.grapheme));
    for (const g of [...HIRAGANA, ...KATAKANA, ...SIGNS, ...KANJI]) assert.ok(graphemes.has(g), `${c.id}: phonics for ${g}`);
  }
  const kidsKanji = taughtIn(getCourse('ja-kids')!, 4);
  for (const k of '一二三日月山木火水人口目手'.split('')) assert.ok(kidsKanji.has(k), `ja-kids K5 teaches ${k}`);
  for (const id of ['ja-teen', 'ja-adult']) {
    const second = taughtIn(getCourse(id)!, 1);
    for (const k of KANJI) assert.ok(second.has(k), `${id} teaches ${k} after katakana`);
  }
});

test('Japanese typed answers take kana, romaji and kanji, with or without spaces', () => {
  for (const c of courses.filter((x) => x.track !== 'kids')) {
    const ctx = gradeContext(c, c.track);
    const typed = flattenLessons(c).flatMap((l) => l.exercises).filter((e) => e.type === 'type_answer' || e.type === 'dictation');
    assert.ok(typed.length > 20, `${c.id} has typing practice`);
    for (const e of typed) {
      const accepted = (e as unknown as { acceptedAnswers: string[] }).acceptedAnswers;
      assert.ok(accepted.some((a) => /[぀-ヿ一-鿿]/.test(a)), `${e.id} accepts Japanese script`);
      assert.ok(accepted.some((a) => /^[a-z0-9 ?'.,]+$/i.test(a)), `${e.id} accepts romaji`);
      for (const a of accepted) {
        assert.ok(gradeAnswer(e, { kind: 'text', text: a }, ctx).correct, `${e.id}: "${a}" is accepted`);
        assert.ok(gradeAnswer(e, { kind: 'text', text: a.replace(/\s+/g, '') }, ctx).correct, `${e.id}: "${a}" without spaces is accepted`);
      }
    }
  }
});

test('common romaji spellings grade the same', () => {
  const c = getCourse('ja-adult')!;
  const ctx = gradeContext(c, c.track);
  const e = { id: 'x', type: 'type_answer', prompt: 'p', acceptedAnswers: ['ありがとう', 'arigatou'] } as unknown as Exercise;
  for (const t of ['arigato', 'arigatō', 'Arigatou!', 'ありがとう。']) assert.ok(gradeAnswer(e, { kind: 'text', text: t }, ctx).correct, t);
  const p = { id: 'y', type: 'type_answer', prompt: 'p', acceptedAnswers: ['わたしは がくせいです', 'watashi wa gakusei desu'] } as unknown as Exercise;
  for (const t of ['watashi ha gakusei desu', 'watashiwa gakuseidesu', 'わたしはがくせいです']) assert.ok(gradeAnswer(p, { kind: 'text', text: t }, ctx).correct, t);
  assert.equal(gradeAnswer(p, { kind: 'text', text: 'わたしの がくせいです' }, ctx).correct, false);
});

test('Japanese courses have real volume', () => {
  const min: Record<string, [number, number]> = { 'ja-kids': [40, 350], 'ja-teen': [55, 550], 'ja-adult': [55, 550] };
  for (const c of courses) {
    const lessons = flattenLessons(c);
    const exs = lessons.flatMap((l) => l.exercises);
    const [ml, me] = min[c.id]!;
    assert.ok(lessons.length >= ml, `${c.id} lessons ${lessons.length}`);
    assert.ok(exs.length >= me, `${c.id} exercises ${exs.length}`);
    for (const l of lessons) assert.ok(l.exercises.length >= 5 && l.exercises.length <= 16, `${l.id} has ${l.exercises.length} exercises`);
  }
});

function playAll(c: Course) {
  const ctx = gradeContext(c, c.track);
  for (const lesson of flattenLessons(c)) {
    let s = startSession(lesson, { ctx });
    while (s.status === 'active') {
      const e = s.exercises[s.index]!;
      s = sessionReducer(s, { type: 'answer', answer: correctAnswer(e) });
      if (s.status === 'active') assert.ok(s.lastResult!.correct, `${e.id} (${e.type}): ${s.lastResult!.feedback}`);
      s = sessionReducer(s, { type: 'next' });
    }
    assert.equal(s.status === 'finished' && s.summary.stars, 3, lesson.id);
  }
}

for (const id of IDS) test(`${id}: every lesson plays to 3 stars`, () => playAll(getCourse(id)!));

test('Japanese placement: items grade, and a strong learner reaches the top stage', () => {
  for (const c of courses) {
    const bank = placementBankFor(c)!;
    assert.ok(bank, `${c.id} has a placement bank`);
    const codes = c.levels.map((l) => l.code);
    for (const st of bank.stages) {
      assert.ok(codes.includes(st.levelCode), `${c.id}: stage ${st.levelCode} is a level`);
      assert.ok(st.items.length >= 6, `${c.id} ${st.levelCode} items`);
      for (const it of st.items) assert.ok(gradeAnswer(it.exercise, correctAnswer(it.exercise), gradeContext(c, c.track)).correct, it.id);
    }
    let s = placement.createPlacement(bank, 7);
    while (!placement.isDone(s)) {
      const item = placement.nextItem(s)!;
      s = placement.submit(s, gradeAnswer(item.exercise, correctAnswer(item.exercise), gradeContext(c, c.track)));
    }
    assert.equal(placement.result(s).levelCode, bank.stages[bank.stages.length - 1]!.levelCode);
  }
});

test('a wrong Japanese answer is still marked wrong', () => {
  const c = getCourse('ja-adult')!;
  const ctx = gradeContext(c, c.track);
  const e = flattenLessons(c).flatMap((l) => l.exercises).find((x) => x.type === 'type_answer')!;
  assert.equal(gradeAnswer(e, { kind: 'text', text: 'xyzzy' }, ctx).correct, false);
});
