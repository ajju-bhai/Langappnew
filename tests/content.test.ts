import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_PACKS, validatePack, flattenLessons, findLesson, findUnit, findLevel, getCourse, coursesForTrack, ttsLocaleFor, EXERCISE_TYPES,
  PICTURES, PICTURE_IDS, isEmojiSupported, hasPicture, getPicture, locateLesson, prerequisiteUnit, lessonAfter, glossaryEntry, flattenUnits,
  levelIndexByCode, courseStats, mergeGlossary, getLang,
} from '../src/core';
import { IRREGULAR_VERBS, MISSPELLINGS } from '../src/core/lang/en';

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

function packWith(exercise: unknown, courseExtra: Record<string, unknown> = {}) {
  return {
    manifest: { id: 't', version: 1, title: 't' },
    languages: [],
    courses: [{
      id: 'c', title: 'c', track: 'adult', sourceLang: 'any', targetLang: 'en', ...courseExtra,
      levels: [{
        id: 'l', code: 'A1', cefr: 'A1', title: 'l', description: 'd', canDo: ['x'], status: 'available',
        units: [{ id: 'u', title: 'u', description: 'd', objectives: ['o'], skills: ['grammar'], goalTags: [], kind: 'core', status: 'available',
          lessons: [{ id: 'ls', title: 's', objectives: ['o'], skill: 'grammar', kind: 'practice', estMinutes: 3, exercises: [exercise] }] }],
      }],
    }],
  };
}

test('unknown exercise types are warnings, not errors', () => {
  const r = validatePack(packWith({ id: 'e1', type: 'hologram_quiz' }));
  assert.equal(r.ok, true);
  assert.equal(r.errors.length, 0);
  assert.equal(r.warnings.length, 1);
});

test('validator catches bad answerIndex, cloze marker, missing strokes (old types)', () => {
  assert.ok(!validatePack(packWith({ id: 'a', type: 'multiple_choice', prompt: 'p', options: ['a', 'b'], answerIndex: 5 })).ok);
  assert.ok(!validatePack(packWith({ id: 'a', type: 'cloze', sentenceWithBlank: 'no blank', answer: 'x' })).ok);
  assert.ok(!validatePack(packWith({ id: 'a', type: 'letter_trace', letter: 'S', strokes: [], word: 'sun', imageId: 'sun' })).ok);
  assert.ok(!validatePack(packWith({ id: 'a', type: 'cloze', sentenceWithBlank: 'a ___', answer: 'x', options: ['y', 'z'] })).ok);
});

const goodQ = { prompt: 'p', options: ['a', 'b'], answerIndex: 0 };
const VALID: Record<string, unknown> = {
  phonics_sound: { type: 'phonics_sound', grapheme: 's', mode: 'pick', options: ['s', 'm'], answerIndex: 0 },
  speak_word: { type: 'speak_word', target: 'cat', acceptAlso: ['kat'], minScore: 0.6 },
  speak_sentence: { type: 'speak_sentence', target: 'I see a cat.', audioFirst: true },
  spell_word: { type: 'spell_word', word: 'cat', imageId: 'cat', letters: ['x', 'z'] },
  synonym_match: { type: 'synonym_match', pairs: [['big', 'large'], ['small', 'tiny'], ['fast', 'quick']], distractors: ['slow'] },
  antonym_match: { type: 'antonym_match', pairs: [['hot', 'cold'], ['up', 'down'], ['open', 'shut']] },
  tense_transform: { type: 'tense_transform', sentence: 'I walk.', from: 'present_simple', to: 'past_simple', instruction: 'Make it past.', acceptedAnswers: ['I walked.'], options: ['I walked.', 'I walk.'] },
  preposition_choice: { type: 'preposition_choice', sentenceWithBlank: 'The cat is ___ the box.', options: ['in', 'on'], answerIndex: 0 },
  sentence_order: { type: 'sentence_order', tokens: ['I', 'like', 'tea'], distractors: ['likes'] },
  error_spotting: { type: 'error_spotting', tokens: ['She', 'go', 'home'], errorIndex: 1, correction: 'goes', explanation: 'Add -es.' },
  reading_comprehension: { type: 'reading_comprehension', title: 't', passage: 'p', questions: [goodQ] },
  listening_comprehension: { type: 'listening_comprehension', script: [{ speaker: 'A', text: 'Hi' }], questions: [goodQ], transcriptAfter: true, rate: 0.9 },
  dictation: { type: 'dictation', audioText: 'Hello there', acceptedAnswers: ['Hello there'] },
  guided_writing: { type: 'guided_writing', prompt: 'p', starters: ['I like'], minWords: 20, maxWords: 60, modelAnswer: 'm', checklist: ['c'] },
  essay: { type: 'essay', genre: 'opinion', register: 'neutral', prompt: 'p', minWords: 100, maxWords: 200, paragraphs: [3, 5], planTips: ['t'], modelAnswer: 'm', checklist: ['c'], expectedTense: 'present_simple' },
};

test('validator accepts a valid example of every new exercise type and rejects broken ones', () => {
  for (const t of EXERCISE_TYPES) {
    if (!(t in VALID)) continue;
    const r = validatePack(packWith({ id: 'e', ...(VALID[t] as object) }));
    assert.deepEqual(r.errors, [], t);
  }
  const bad = (patch: Record<string, unknown>, t: string) => validatePack(packWith({ id: 'e', ...(VALID[t] as object), ...patch })).ok;
  assert.equal(bad({ mode: 'pick', answerIndex: 1 }, 'phonics_sound'), false);
  assert.equal(bad({ minScore: 2 }, 'speak_word'), false);
  assert.equal(bad({ letters: 'x' }, 'spell_word'), false);
  assert.equal(bad({ pairs: [['a', 'b']] }, 'synonym_match'), false);
  assert.equal(bad({ pairs: [['a', 'b'], ['c', 'b'], ['d', 'e']] }, 'antonym_match'), false);
  assert.equal(bad({ to: 'future_soon' }, 'tense_transform'), false);
  assert.equal(bad({ options: ['I walk.', 'x'] }, 'tense_transform'), false);
  assert.equal(bad({ sentenceWithBlank: 'no blank' }, 'preposition_choice'), false);
  assert.equal(bad({ errorIndex: 9 }, 'error_spotting'), false);
  assert.equal(bad({ questions: [] }, 'reading_comprehension'), false);
  assert.equal(bad({ transcriptAfter: 'yes' }, 'listening_comprehension'), false);
  assert.equal(bad({ acceptedAnswers: [] }, 'dictation'), false);
  assert.equal(bad({ minWords: 90, maxWords: 10 }, 'guided_writing'), false);
  assert.equal(bad({ genre: 'poem' }, 'essay'), false);
  assert.equal(bad({ paragraphs: [4, 2] }, 'essay'), false);
});

test('validator: statuses, coming_soon stubs, glossary, phonics, emoji, unknown picture', () => {
  const p = packWith({ id: 'e', type: 'grammar_note', title: 't', markdown: 'm' });
  const level = p.courses[0]!.levels[0]! as unknown as { status: string; units: unknown[] };
  level.status = 'coming_soon';
  level.units = [];
  assert.ok(validatePack(p).ok, 'coming_soon level may have no units');
  level.status = 'available';
  assert.ok(!validatePack(p).ok, 'available level needs units');

  const withGloss = packWith({ id: 'e', type: 'grammar_note', title: 't', markdown: 'm' }, { glossary: [{ word: 'cat', pos: 'noun', meaning: 'm', example: 'e' }, { word: 'Cat', pos: 'noun', meaning: 'm', example: 'e' }] });
  assert.ok(validatePack(withGloss).errors.some((e) => e.includes('duplicate glossary')));
  const badPos = packWith({ id: 'e', type: 'grammar_note', title: 't', markdown: 'm' }, { glossary: [{ word: 'cat', pos: 'thing', meaning: 'm', example: 'e' }] });
  assert.ok(!validatePack(badPos).ok);

  const emoji = validatePack(packWith({ id: 'e', type: 'grammar_note', title: 't', markdown: 'A juice box 🧃 and a chair 🪑' }));
  assert.ok(emoji.ok);
  assert.equal(emoji.warnings.length, 1);
  assert.ok(emoji.warnings[0]!.includes('Unicode 11'));
  assert.equal(validatePack(packWith({ id: 'e', type: 'grammar_note', title: 't', markdown: 'A cat 🐱 and an apple 🍎' })).warnings.length, 0);

  const pic = validatePack(packWith({ id: 'e', type: 'spell_word', word: 'cat', imageId: 'no_such_picture', letters: [] }));
  assert.ok(pic.ok);
  assert.ok(pic.warnings.some((w) => w.includes('unknown picture')));

  const ph = packWith({ id: 'e', type: 'phonics_sound', grapheme: 'q', mode: 'learn' }, { phonics: [{ grapheme: 's', ipa: 's', ttsSound: 'sss', letterName: 'ess', anchor: 'sun', anchorImage: 'sun', mouthHint: 'h', acceptAlso: ['s'] }] });
  assert.ok(validatePack(ph).warnings.some((w) => w.includes('phonics table')));
});

test('validator: placement banks need auto-gradable items and known course bank ids', () => {
  const pack = packWith({ id: 'e', type: 'grammar_note', title: 't', markdown: 'm' }, { placementBankId: 'nope' }) as Record<string, unknown>;
  assert.ok(!validatePack(pack).ok);
  const bank = (exercise: unknown) => ({ id: 'b', track: 'adult', stages: [{ levelCode: 'A1', items: [{ id: 'p1', levelCode: 'A1', skill: 'grammar', exercise }] }] });
  const ok = packWith({ id: 'e', type: 'grammar_note', title: 't', markdown: 'm' }, { placementBankId: 'b' }) as Record<string, unknown>;
  ok.placementBanks = [bank({ id: 'px', type: 'multiple_choice', prompt: 'p', options: ['a', 'b'], answerIndex: 0 })];
  assert.deepEqual(validatePack(ok).errors, []);
  ok.placementBanks = [bank({ id: 'px', type: 'essay', ...(VALID.essay as object) })];
  assert.ok(validatePack(ok).errors.some((e) => e.includes('auto-graded')));
});

test('content coverage: courses, levels, ids, query helpers', () => {
  const kids = getCourse('en-kids')!;
  const teen = getCourse('en-teen')!;
  const adult = getCourse('en-adult')!;
  assert.equal(getCourse('es-adult'), undefined);
  assert.deepEqual(kids.levels.map((l) => l.code), ['K1', 'K2', 'K3', 'K4']);
  assert.deepEqual(teen.levels.map((l) => l.code), ['T1', 'T2', 'T3', 'T4']);
  assert.deepEqual(adult.levels.map((l) => l.code), ['A1', 'A2', 'B1', 'B2', 'C1']);
  assert.equal(teen.track, 'teen');
  assert.deepEqual(coursesForTrack('teen').map((c) => c.id), ['en-teen', 'fr-teen', 'hi-teen', 'ta-teen', 'de-teen', 'ja-teen'], 'English first, then French, Hindi, Tamil, German and Japanese');
  assert.equal(ttsLocaleFor(adult), 'en-US');
  for (const c of [kids, teen, adult]) for (const l of c.levels) assert.ok(l.id.startsWith(c.id + '.'));

  const l = findLesson(kids, 'en-kids.k2.u1.l1')!;
  assert.equal(l.title, 'cat, hat and map');
  assert.equal(findLesson(kids, 'nope'), undefined);
  assert.equal(findUnit(adult, 'en-adult.a1.u2')!.title, 'Present simple: daily life');
  assert.equal(findLevel(adult, 'B1')!.id, 'en-adult.b1');
  assert.equal(findLevel(adult, 'en-adult.b1')!.code, 'B1');
  assert.equal(levelIndexByCode(adult, 'A2'), 1);
  const loc = locateLesson(adult, 'en-adult.a1.u3.l2')!;
  assert.equal(loc.level.code, 'A1');
  assert.equal(loc.unit.id, 'en-adult.a1.u3');
  assert.equal(loc.unitIndex, 2);
  assert.equal(loc.lessonIndex, 1);
  assert.equal(prerequisiteUnit(adult, 'en-adult.a1.u2')!.id, 'en-adult.a1.u1');
  assert.equal(prerequisiteUnit(adult, 'en-adult.a1.u1'), undefined);
  assert.equal(lessonAfter(adult, 'en-adult.a1.u1.l2')!.lessonId, 'en-adult.a1.u1.l3');
  const allAdult = flattenLessons(adult);
  assert.equal(lessonAfter(adult, allAdult[allAdult.length - 1]!.id), undefined, 'nothing follows the last lesson of the course');
  const a1 = adult.levels[0]!.units.filter((u) => u.lessons.length);
  const a1Last = a1[a1.length - 1]!;
  assert.ok(lessonAfter(adult, a1Last.lessons[a1Last.lessons.length - 1]!.id)!.lessonId.startsWith('en-adult.a2.'), 'A1 flows into A2');
  assert.equal(glossaryEntry(adult, 'Bill')?.pos, 'noun');
  assert.ok(flattenUnits(adult).length >= 4);
  assert.ok(courseStats(kids).lessons >= 11);
  // every lesson word used by the carried-over lessons has a glossary entry
  for (const course of [kids, adult]) {
    const missing = flattenLessons(course).flatMap((x) => x.words ?? []).filter((w) => !glossaryEntry(course, w));
    assert.deepEqual(missing, [], course.id);
  }
});

test('only teen T4 is a coming_soon level; in other levels a unit without lessons is coming_soon', () => {
  for (const id of ['en-kids', 'en-teen', 'en-adult']) {
    for (const lv of getCourse(id)!.levels) {
      if (lv.id === 'en-teen.t4') {
        assert.equal(lv.status, 'coming_soon');
        assert.ok(lv.units.every((u) => u.lessons.length === 0));
        continue;
      }
      assert.equal(lv.status, 'available', lv.id);
      assert.ok(lv.units.some((u) => u.lessons.length > 0), lv.id);
      for (const u of lv.units) if (u.lessons.length === 0) assert.equal(u.status, 'coming_soon', u.id);
    }
  }
  assert.equal(getCourse('en-kids')!.placementBankId, 'en-kids-placement');
});

test('mergeGlossary de-duplicates by word and part of speech', () => {
  const a = { word: 'Run', pos: 'verb' as const, meaning: 'm1', example: 'e' };
  const merged = mergeGlossary([[a], [{ ...a, word: 'run', meaning: 'm2' }, { ...a, pos: 'noun' as const }]]);
  assert.equal(merged.length, 2);
  assert.equal(merged[0]!.meaning, 'm1');
});

test('picture registry: svg wins over emoji, all emoji are Unicode <= 11, >= 120 common pictures', () => {
  assert.ok(PICTURE_IDS.length >= 120);
  assert.deepEqual(getPicture('sun'), { kind: 'svg', svgId: 'sun', label: 'sun' });
  const apple = getPicture('apple')!;
  assert.equal(apple.kind, 'svg');
  const banana = getPicture('banana')!;
  assert.ok(banana.kind === 'emoji' && banana.glyph === '🍌' && banana.tint === 'sun' && banana.label === 'banana');
  assert.equal(getPicture('ice_cream')!.label, 'ice cream');
  assert.equal(hasPicture('zzz'), false);
  for (const [id, p] of Object.entries(PICTURES)) if (p.kind === 'emoji') assert.ok(isEmojiSupported(p.glyph), `${id} ${p.glyph}`);
  assert.equal(isEmojiSupported('🧃'), false);
  assert.equal(isEmojiSupported('🪑'), false);
  assert.equal(isEmojiSupported('🦒'), true);
  assert.equal(isEmojiSupported('🐛'), true);
});

test('English language data: >=150 irregular verbs, >=150 misspellings, number words 0-100', () => {
  assert.ok(IRREGULAR_VERBS.length >= 150, String(IRREGULAR_VERBS.length));
  assert.ok(Object.keys(MISSPELLINGS).length >= 150, String(Object.keys(MISSPELLINGS).length));
  const en = getLang('en');
  assert.equal(en.numberWords.length, 101);
  assert.equal(en.numberWords[21], 'twenty one');
  assert.equal(en.numberWords[100], 'one hundred');
  assert.ok(IRREGULAR_VERBS.some((v) => v.base === 'go' && v.past === 'went' && v.participle === 'gone'));
  assert.ok(en.minimalPairs.length >= 20);
  assert.ok(getLang('en-US') === en);
  assert.equal(getLang('xx').code, 'xx');
});
