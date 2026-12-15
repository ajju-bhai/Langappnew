import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_PACKS, courseFor, coursesForTrack, flattenLessons, getCourse, gradeAnswer, gradeContext, hindiPack, learnableLanguages, placement,
  placementBankFor, sessionReducer, startSession, ttsLocaleFor, validatePack, type Course, type Exercise,
} from '../src/core';
import { correctAnswer } from './helpers';

const IDS = ['hi-kids', 'hi-teen', 'hi-adult'] as const;
const courses = IDS.map((id) => getCourse(id)!);
const VOWELS = 'अ आ इ ई उ ऊ ऋ ए ऐ ओ औ अं'.split(' ');
const CONSONANTS = 'क ख ग घ ङ च छ ज झ ञ ट ठ ड ढ ण त थ द ध न प फ ब भ म य र ल व श ष स ह क्ष त्र ज्ञ'.split(' ');
const MATRAS = ['का', 'कि', 'की', 'कु', 'कू', 'के', 'कै', 'को', 'कौ', 'कं'];

test('Hindi ships for every track, after English and French, and speaks Hindi', () => {
  assert.ok(ALL_PACKS.includes(hindiPack));
  assert.deepEqual(validatePack(hindiPack).errors, []);
  assert.deepEqual(validatePack(hindiPack).warnings, []);
  for (const track of ['kids', 'teen', 'adult'] as const) {
    assert.equal(coursesForTrack(track)[0]!.targetLang, 'en', 'English stays the default');
    assert.equal(courseFor(track, 'hi')!.id, `hi-${track}`);
  }
  assert.deepEqual(learnableLanguages().map((l) => l.code), ['en', 'fr', 'hi', 'ta', 'de', 'ja']);
  for (const c of courses) {
    assert.equal(c.targetLang, 'hi');
    assert.equal(ttsLocaleFor(c), 'hi-IN');
    for (const l of c.levels) assert.ok(l.id.startsWith(`${c.id}.`));
  }
});

const firstLevelExercises = (c: Course): Exercise[] => c.levels[0]!.units.flatMap((u) => u.lessons).flatMap((l) => l.exercises);

test('every Hindi course, adults too, starts from the letters', () => {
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
  const kids = getCourse('hi-kids')!;
  const signs = kids.levels[1]!.units.flatMap((u) => u.lessons).flatMap((l) => l.exercises);
  const taught = new Set(signs.flatMap((e) => (e.type === 'phonics_sound' ? [e.grapheme] : [])));
  for (const g of MATRAS) assert.ok(taught.has(g), `hi-kids K2 teaches ${g}`);
  for (const c of [getCourse('hi-teen')!, getCourse('hi-adult')!]) {
    const titles = c.levels[0]!.units.map((u) => u.title.toLowerCase()).join(' | ');
    assert.match(titles, /matra|sign/, `${c.id} teaches the signs in its first level`);
  }
});

test('Hindi typed answers take Devanagari or English letters', () => {
  for (const c of courses.filter((x) => x.track !== 'kids')) {
    const ctx = gradeContext(c, c.track);
    const typed = flattenLessons(c).flatMap((l) => l.exercises).filter((e) => e.type === 'type_answer' || e.type === 'dictation');
    assert.ok(typed.length > 20, `${c.id} has typing practice`);
    for (const e of typed) {
      const accepted = (e as unknown as { acceptedAnswers: string[] }).acceptedAnswers;
      assert.ok(accepted.some((a) => /[ऀ-ॿ]/.test(a)), `${e.id} accepts Devanagari`);
      assert.ok(accepted.some((a) => /^[a-z0-9 ?'.,]+$/i.test(a)), `${e.id} accepts English letters`);
      for (const a of accepted) assert.ok(gradeAnswer(e, { kind: 'text', text: a }, ctx).correct, `${e.id}: "${a}" is accepted`);
    }
  }
});

test('Hindi courses have real volume', () => {
  const min: Record<string, [number, number]> = { 'hi-kids': [35, 300], 'hi-teen': [50, 500], 'hi-adult': [50, 500] };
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

test('Hindi placement: items grade, and a strong learner reaches the top stage', () => {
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

test('a wrong Hindi answer is still marked wrong', () => {
  const c = getCourse('hi-adult')!;
  const ctx = gradeContext(c, c.track);
  const e = flattenLessons(c).flatMap((l) => l.exercises).find((x) => x.type === 'type_answer')!;
  assert.equal(gradeAnswer(e, { kind: 'text', text: 'xyzzy' }, ctx).correct, false);
});
