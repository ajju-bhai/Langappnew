import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ALL_PACKS, validatePack, flattenLessons, findLesson, getCourse, ILLUSTRATION_IDS, coursesForTrack, ttsLocaleFor } from '../src/core';

for (const pack of ALL_PACKS) {
  test(`validatePack: ${pack.manifest.id} has 0 errors and 0 warnings`, () => {
    const r = validatePack(pack);
    assert.deepEqual(r.errors, []);
    assert.deepEqual(r.warnings, []);
    assert.equal(r.ok, true);
  });
}

test('validatePack reports structural errors', () => {
  const r = validatePack({ manifest: { id: 'x', version: 0, title: '' }, languages: [], courses: [] });
  assert.equal(r.ok, false);
  assert.ok(r.errors.some((e) => e.includes('manifest.version')));
  assert.ok(r.errors.some((e) => e.startsWith('courses')));
  assert.equal(validatePack(null).ok, false);
});

function packWith(exercise: unknown) {
  return {
    manifest: { id: 't', version: 1, title: 't' },
    languages: [],
    courses: [{
      id: 'c', title: 'c', track: 'adult', sourceLang: 'any', targetLang: 'en',
      levels: [{ id: 'l', cefr: 'A1', title: 'l', units: [{ id: 'u', title: 'u', goalTags: [], lessons: [{ id: 'ls', title: 's', exercises: [exercise] }] }] }],
    }],
  };
}

test('unknown exercise types are warnings, not errors', () => {
  const r = validatePack(packWith({ id: 'e1', type: 'hologram_quiz' }));
  assert.equal(r.ok, true);
  assert.equal(r.errors.length, 0);
  assert.equal(r.warnings.length, 1);
});

test('validator catches bad answerIndex, cloze marker, missing strokes', () => {
  assert.ok(!validatePack(packWith({ id: 'a', type: 'multiple_choice', prompt: 'p', options: ['a', 'b'], answerIndex: 5 })).ok);
  assert.ok(!validatePack(packWith({ id: 'a', type: 'cloze', sentenceWithBlank: 'no blank', answer: 'x' })).ok);
  assert.ok(!validatePack(packWith({ id: 'a', type: 'letter_trace', letter: 'S', strokes: [], word: 'sun', imageId: 'sun' })).ok);
  assert.ok(!validatePack(packWith({ id: 'a', type: 'cloze', sentenceWithBlank: 'a ___', answer: 'x', options: ['y', 'z'] })).ok);
});

test('duplicate ids are errors', () => {
  const p = packWith({ id: 'dup', type: 'grammar_note', title: 't', markdown: 'm' });
  (p.courses[0]!.levels[0]!.units[0]!.lessons[0]!.exercises as unknown[]).push({ id: 'dup', type: 'grammar_note', title: 't', markdown: 'm' });
  assert.ok(validatePack(p).errors.some((e) => e.includes('duplicate')));
});

test('content coverage: required kids units, letters and words exist', () => {
  const kids = getCourse('en-kids')!;
  assert.equal(kids.track, 'kids');
  const pre = kids.levels.find((l) => l.cefr === 'PRE_A1')!;
  assert.deepEqual(pre.units.map((u) => u.title), ['Sounds & Letters', 'First Words', 'Colours & Numbers']);
  assert.ok(kids.levels.find((l) => l.cefr === 'A1')!.units.some((u) => u.title === 'Little Reader'));
  const letters = flattenLessons(kids).flatMap((l) => l.exercises).filter((e) => e.type === 'letter_trace').map((e) => (e as { letter: string }).letter);
  assert.deepEqual(letters.sort(), ['A', 'I', 'N', 'P', 'S', 'T']);
  const adult = getCourse('en-adult')!;
  const a1 = adult.levels.find((l) => l.cefr === 'A1')!;
  assert.deepEqual(a1.units.map((u) => u.goalTags[0]), ['everyday', 'travel', 'work']);
  const types = new Set(flattenLessons(adult).flatMap((l) => l.exercises.map((e) => e.type)));
  for (const t of ['conversation_scenario', 'grammar_note', 'cloze', 'multiple_choice', 'translate_tiles', 'type_answer', 'sound_discrimination']) assert.ok(types.has(t as never), t);
  assert.equal(getCourse('es-adult')!.targetLang, 'es');
  assert.equal(ttsLocaleFor(getCourse('es-adult')!), 'es-ES');
  assert.equal(coursesForTrack('teen').length, 2);
  assert.equal(findLesson(kids, 'ek.u2.l1')?.title, 'cat and dog');
  assert.equal(findLesson(kids, 'nope'), undefined);
  assert.ok(ILLUSTRATION_IDS.includes('owl'));
});
