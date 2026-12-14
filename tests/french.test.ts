import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validatePack, flattenLessons, getCourse, getLanguage, ttsLocaleFor, startSession, sessionReducer, gradeAnswer, answer, gradeContext, normalizeText, numeralsToWords, scorePronunciation, getLang, registerLang, hasLang, matchAnswer, type Exercise } from '../src/core';
import { frenchPack } from './fixtures/frenchMini';
import { correctAnswer } from './helpers';

const course = frenchPack.courses[0]!;
const ctx = gradeContext(course, 'adult');

test('French pack validates with 0 errors and 0 warnings and is found through the pack-aware helpers', () => {
  const r = validatePack(frenchPack);
  assert.deepEqual(r.errors, []);
  assert.deepEqual(r.warnings, []);
  assert.equal(getCourse('fr-adult', [frenchPack])!.targetLang, 'fr');
  assert.equal(getLanguage('fr', [frenchPack])!.ttsLocale, 'fr-FR');
  assert.equal(ttsLocaleFor(course, [frenchPack]), 'fr-FR');
  assert.equal(getCourse('fr-adult')!.levels[0]!.code, 'F1', 'the shipped French course, not this test fixture');
});

test('French lesson plays to 3 stars: only core/lang/fr.ts is language specific', () => {
  const lesson = flattenLessons(course)[0]!;
  let s = startSession(lesson, { ctx });
  while (s.status === 'active') {
    const e = s.exercises[s.index]!;
    s = sessionReducer(s, { type: 'answer', answer: correctAnswer(e) });
    if (s.status === 'active') assert.ok(s.lastResult!.correct, `${e.type}: ${s.lastResult!.feedback}`);
    s = sessionReducer(s, { type: 'next' });
  }
  assert.equal(s.status === 'finished' && s.summary.stars, 3);
});

test('French normalisation: elisions, accents, numerals', () => {
  assert.equal(normalizeText("J'ai un chat !", 'fr'), 'je ai un chat');
  assert.equal(normalizeText("L'été", 'fr'), 'le été');
  assert.equal(numeralsToWords('J\'ai 5 chats', 'fr'), "J'ai cinq chats");
  const typed = { id: 't', type: 'type_answer', prompt: 'p', acceptedAnswers: ["J'ai un chien"] } as Exercise;
  assert.ok(gradeAnswer(typed, answer.text('je ai un chien'), ctx).correct);
  const accents = gradeAnswer({ id: 'a', type: 'type_answer', prompt: 'p', acceptedAnswers: ['été'] } as Exercise, answer.text('ete'), ctx);
  assert.ok(accents.correct && accents.near);
  assert.equal(matchAnswer('ete', ['été'], false, 'fr').kind, 'accent');
});

test('French speech scoring uses the French phonetic key and numerals; English defaults are untouched', () => {
  assert.ok(scorePronunciation('cinq', ['5'], { lang: 'fr' }).passed);
  assert.ok(scorePronunciation('je mappelle anna', ["je m'appelle anna"], { lang: 'fr' }).passed);
  // French keys ignore silent final consonants: "petit" ~ "petits"
  assert.ok(scorePronunciation('petit', ['petits'], { lang: 'fr' }).passed);
  assert.equal(scorePronunciation('petit', ['petits'], { lang: 'en' }).passed, false);
  assert.equal(scorePronunciation('hello', ['hello']).passed, true);
});

test('a language with no registered data falls back to generic rules; registerLang adds data without code changes', () => {
  assert.equal(hasLang('xx'), false);
  const fallback = getLang('xx');
  assert.equal(fallback.code, 'xx');
  assert.equal(normalizeText('Hello, World!', 'xx'), 'hello world');
  assert.ok(gradeAnswer({ id: 'x', type: 'type_answer', prompt: 'p', acceptedAnswers: ['hola'] } as Exercise, answer.text('Hola!'), { lang: 'xx' }).correct);
  registerLang({ ...fallback, code: 'xx', numberWords: ['nul', 'een', 'twee'] });
  assert.equal(numeralsToWords('2 en 1', 'xx'), 'twee en een');
  assert.equal(hasLang('xx'), true);
});
