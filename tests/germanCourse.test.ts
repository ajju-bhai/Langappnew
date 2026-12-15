import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_PACKS, courseFor, coursesForTrack, flattenLessons, germanPack, getCourse, gradeAnswer, gradeContext, learnableLanguages, placement,
  placementBankFor, sessionReducer, startSession, ttsLocaleFor, validatePack, type Course,
} from '../src/core';
import { correctAnswer } from './helpers';

const IDS = ['de-kids', 'de-teen', 'de-adult'] as const;
const courses = IDS.map((id) => getCourse(id)!);
const ALPHABET = 'abcdefghijklmnopqrstuvwxyz'.split('');

test('German ships for every track, after the other languages, and speaks German', () => {
  assert.ok(ALL_PACKS.includes(germanPack));
  assert.deepEqual(validatePack(germanPack).errors, []);
  assert.deepEqual(validatePack(germanPack).warnings, []);
  for (const track of ['kids', 'teen', 'adult'] as const) {
    assert.equal(coursesForTrack(track)[0]!.targetLang, 'en', 'English stays the default');
    assert.equal(courseFor(track, 'de')!.id, `de-${track}`);
    assert.equal(courseFor(track, 'en')!.id, `en-${track}`);
    assert.equal(courseFor(track, 'xx')!.id, `en-${track}`, 'unknown language falls back to the first course');
  }
  assert.deepEqual(learnableLanguages().map((l) => l.code), ['en', 'fr', 'hi', 'ta', 'de', 'ja']);
  for (const c of courses) {
    assert.equal(c.targetLang, 'de');
    assert.equal(ttsLocaleFor(c), 'de-DE');
    for (const l of c.levels) assert.ok(l.id.startsWith(`${c.id}.`));
  }
});

test('every German course, adults too, starts from the alphabet', () => {
  for (const c of courses) {
    const first = c.levels[0]!;
    assert.equal(first.status, 'available');
    const exs = first.units.flatMap((u) => u.lessons).flatMap((l) => l.exercises);
    const lettersHeard = new Set(exs.flatMap((e) => (e.type === 'phonics_sound' ? [e.grapheme] : e.type === 'sound_discrimination' && e.audioText.length === 1 ? [e.audioText] : [])));
    for (const ch of ALPHABET) assert.ok(lettersHeard.has(ch), `${c.id}: letter ${ch} in the first level`);
    const graphemes = new Set((c.phonics ?? []).map((p) => p.grapheme));
    for (const g of ['ä', 'ö', 'ü', 'ß', 'ei', 'ie', 'eu', 'au', 'sch', 'ch', 'sp', 'st']) assert.ok(graphemes.has(g), `${c.id}: sound ${g}`);
  }
});

test('German courses have real volume', () => {
  const min: Record<string, [number, number]> = { 'de-kids': [35, 300], 'de-teen': [50, 500], 'de-adult': [50, 500] };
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

test('German placement: items grade, and a strong learner reaches the top stage', () => {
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

test('German typed answers also take ae, oe, ue and ss', () => {
  const c = getCourse('de-adult')!;
  const ctx = gradeContext(c, c.track);
  const typed = flattenLessons(c).flatMap((l) => l.exercises).filter((e) => e.type === 'type_answer' || e.type === 'dictation');
  assert.ok(typed.length > 20, 'adults have typing practice');
  for (const e of typed) {
    const accepted = (e as unknown as { acceptedAnswers: string[] }).acceptedAnswers;
    for (const a of accepted) {
      const plain = a.replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/Ä/g, 'Ae').replace(/Ö/g, 'Oe').replace(/Ü/g, 'Ue');
      assert.ok(gradeAnswer(e, { kind: 'text', text: plain }, ctx).correct, `${e.id}: "${plain}" is accepted`);
    }
  }
});

test('a wrong German answer is still marked wrong', () => {
  const c = getCourse('de-adult')!;
  const ctx = gradeContext(c, c.track);
  const e = flattenLessons(c).flatMap((l) => l.exercises).find((x) => x.type === 'type_answer')!;
  assert.equal(gradeAnswer(e, { kind: 'text', text: 'xyzzy' }, ctx).correct, false);
});
