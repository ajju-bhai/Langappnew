import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_PACKS, courseFor, coursesForTrack, flattenLessons, getCourse, gradeAnswer, gradeContext, tamilPack, learnableLanguages, placement,
  placementBankFor, sessionReducer, startSession, ttsLocaleFor, validatePack, type Course, type Exercise,
} from '../src/core';
import { correctAnswer } from './helpers';

const IDS = ['ta-kids', 'ta-teen', 'ta-adult'] as const;
const courses = IDS.map((id) => getCourse(id)!);
const VOWELS = 'அ ஆ இ ஈ உ ஊ எ ஏ ஐ ஒ ஓ ஔ'.split(' ');
const CONSONANTS = 'க ங ச ஞ ட ண த ந ப ம ய ர ல வ ழ ள ற ன'.split(' ');
const MATRAS = ['கா', 'கி', 'கீ', 'கு', 'கூ', 'கெ', 'கே', 'கை', 'கொ', 'கோ', 'கௌ', 'க்'];

test('Tamil ships for every track, after the other languages, and speaks Tamil', () => {
  assert.ok(ALL_PACKS.includes(tamilPack));
  assert.deepEqual(validatePack(tamilPack).errors, []);
  assert.deepEqual(validatePack(tamilPack).warnings, []);
  for (const track of ['kids', 'teen', 'adult'] as const) {
    assert.equal(coursesForTrack(track)[0]!.targetLang, 'en', 'English stays the default');
    assert.equal(courseFor(track, 'ta')!.id, `ta-${track}`);
  }
  assert.deepEqual(learnableLanguages().map((l) => l.code), ['en', 'fr', 'hi', 'ta', 'de', 'ja']);
  for (const c of courses) {
    assert.equal(c.targetLang, 'ta');
    assert.equal(ttsLocaleFor(c), 'ta-IN');
    for (const l of c.levels) assert.ok(l.id.startsWith(`${c.id}.`));
  }
});

const firstLevelExercises = (c: Course): Exercise[] => c.levels[0]!.units.flatMap((u) => u.lessons).flatMap((l) => l.exercises);

test('every Tamil course, adults too, starts from the letters', () => {
  for (const c of courses) {
    const first = c.levels[0]!;
    assert.equal(first.status, 'available');
    const taught = new Set(firstLevelExercises(c).flatMap((e) => (e.type === 'phonics_sound' ? [e.grapheme] : [])));
    for (const ch of [...VOWELS, ...CONSONANTS]) assert.ok(taught.has(ch), `${c.id}: letter ${ch} in the first level`);
    const graphemes = new Set((c.phonics ?? []).map((p) => p.grapheme));
    for (const g of MATRAS) assert.ok(graphemes.has(g), `${c.id}: sign ${g}`);
  }
});

test('the vowel signs come straight after the letters', () => {
  const kids = getCourse('ta-kids')!;
  const signs = kids.levels[1]!.units.flatMap((u) => u.lessons).flatMap((l) => l.exercises);
  const taught = new Set(signs.flatMap((e) => (e.type === 'phonics_sound' ? [e.grapheme] : [])));
  for (const g of MATRAS) assert.ok(taught.has(g), `ta-kids K2 teaches ${g}`);
  for (const c of [getCourse('ta-teen')!, getCourse('ta-adult')!]) {
    const titles = c.levels[0]!.units.map((u) => u.title.toLowerCase()).join(' | ');
    assert.match(titles, /sign/, `${c.id} teaches the signs in its first level`);
  }
});

test('Tamil typed answers take Tamil script or English letters', () => {
  for (const c of courses.filter((x) => x.track !== 'kids')) {
    const ctx = gradeContext(c, c.track);
    const typed = flattenLessons(c).flatMap((l) => l.exercises).filter((e) => e.type === 'type_answer' || e.type === 'dictation');
    assert.ok(typed.length > 20, `${c.id} has typing practice`);
    for (const e of typed) {
      const accepted = (e as unknown as { acceptedAnswers: string[] }).acceptedAnswers;
      assert.ok(accepted.some((a) => /[\u0B80-\u0BFF]/.test(a)), `${e.id} accepts Tamil script`);
      assert.ok(accepted.some((a) => /^[a-z0-9 ?'.,]+$/i.test(a)), `${e.id} accepts English letters`);
      for (const a of accepted) assert.ok(gradeAnswer(e, { kind: 'text', text: a }, ctx).correct, `${e.id}: "${a}" is accepted`);
    }
  }
});

test('Tamil courses have real volume', () => {
  const min: Record<string, [number, number]> = { 'ta-kids': [35, 300], 'ta-teen': [50, 500], 'ta-adult': [50, 500] };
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

test('Tamil placement: items grade, and a strong learner reaches the top stage', () => {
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

test('a wrong Tamil answer is still marked wrong', () => {
  const c = getCourse('ta-adult')!;
  const ctx = gradeContext(c, c.track);
  const e = flattenLessons(c).flatMap((l) => l.exercises).find((x) => x.type === 'type_answer')!;
  assert.equal(gradeAnswer(e, { kind: 'text', text: 'xyzzy' }, ctx).correct, false);
});
