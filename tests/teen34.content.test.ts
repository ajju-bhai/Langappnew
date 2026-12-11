import { test } from 'node:test';
import assert from 'node:assert/strict';
import { englishPack } from '../src/core/content/packs/en';
import { validatePack } from '../src/core/content/validate';
import { gradeWritingSync, taskFromExercise, countWords } from '../src/core';
import type { Exercise, Lesson, Level } from '../src/core';
import { level as t3 } from '../src/core/content/packs/en/teen/t3';
import { level as t4 } from '../src/core/content/packs/en/teen/t4';
import { correctAnswer } from './helpers';
import { gradeAnswer } from '../src/core';

const levels: Level[] = [t3, t4];
const lessons: Lesson[] = levels.flatMap((l) => l.units.flatMap((u) => u.lessons));
const exercises: Exercise[] = lessons.flatMap((l) => l.exercises);

test('en-teen pack validates with no errors', () => {
  const teen = englishPack.courses.find((c) => c.id === 'en-teen')!;
  const r = validatePack({ ...englishPack, courses: [teen] });
  const mine = (m: string) => /levels\[[23]\]/.test(m);
  assert.deepEqual(r.errors.filter(mine), []);
  assert.deepEqual(r.warnings.filter(mine), []);
});

test('T3 volume and unit availability', () => {
  assert.equal(t3.status, 'available');
  assert.equal(t3.units.length, 11);
  const available = t3.units.filter((u) => u.status === 'available');
  assert.ok(available.length >= 8);
  for (const u of available) assert.ok(u.lessons.length >= 3, u.title);
  for (const u of t3.units.concat(t4.units)) {
    assert.ok(u.title && u.description && u.objectives.length > 0, u.id);
    if (u.status === 'coming_soon') assert.equal(u.lessons.length, 0);
  }
  assert.ok(lessons.length >= 28, `lessons ${lessons.length}`);
  assert.ok(exercises.length >= 320, `exercises ${exercises.length}`);
  for (const l of lessons) assert.ok(l.exercises.length >= 8 && l.exercises.length <= 14, `${l.id} has ${l.exercises.length}`);
  assert.equal(t4.status, 'coming_soon');
});

test('grammar units open with a grammar_note', () => {
  for (const u of t3.units.filter((x) => x.status === 'available' && x.skills.includes('grammar'))) {
    assert.equal(u.lessons[0]!.exercises[0]!.type, 'grammar_note', u.id);
  }
});

test('tense_transform answers differ from the source; error_spotting is consistent', () => {
  for (const e of exercises) {
    if (e.type === 'tense_transform') {
      for (const a of e.acceptedAnswers) assert.notEqual(a.trim().toLowerCase(), e.sentence.trim().toLowerCase(), e.id);
      if (e.options) assert.ok(e.options.includes(e.acceptedAnswers[0]!), e.id);
    }
    if (e.type === 'error_spotting') {
      assert.ok(e.errorIndex >= 0 && e.errorIndex < e.tokens.length, e.id);
      assert.notEqual(e.correction, e.tokens[e.errorIndex], e.id);
    }
    if (e.type === 'cloze' && e.options) assert.ok(e.options.includes(e.answer), e.id);
    if (e.type === 'synonym_match' || e.type === 'antonym_match') {
      const all = [...e.pairs.map((p) => p[1]), ...(e.distractors ?? [])];
      assert.equal(new Set(all).size, all.length, e.id);
      assert.equal(new Set(e.pairs.map((p) => p[0])).size, e.pairs.length, e.id);
      for (const [a, b] of e.pairs) assert.notEqual(a, b, e.id);
    }
  }
});

test('every auto-gradable exercise accepts its own correct answer', () => {
  const ctx = { track: 'teen' as const, lang: 'en' };
  for (const e of exercises) {
    if (['guided_writing', 'essay', 'speak_word', 'speak_sentence'].includes(e.type)) continue;
    const r = gradeAnswer(e, correctAnswer(e), ctx as never);
    assert.ok(r.correct, `${e.id} ${e.type} ${JSON.stringify(r)}`);
  }
});

test('writing tasks: counts, word ranges and model answers score >= 75', () => {
  const essays = exercises.filter((e) => e.type === 'essay');
  const guided = exercises.filter((e) => e.type === 'guided_writing');
  assert.ok(essays.length >= 4, `essays ${essays.length}`);
  assert.ok(guided.length >= 4, `guided ${guided.length}`);
  for (const e of [...essays, ...guided]) {
    if (e.type !== 'essay' && e.type !== 'guided_writing') continue;
    const words = countWords(e.modelAnswer);
    assert.ok(words >= e.minWords && words <= e.maxWords, `${e.id} has ${words} words (${e.minWords}-${e.maxWords})`);
    const r = gradeWritingSync(taskFromExercise(e), e.modelAnswer);
    assert.ok(r.score >= 75, `${e.id} scored ${r.score}: ${JSON.stringify(r.criteria.map((c) => [c.id, c.score, c.max]))} ${JSON.stringify(r.issues.map((i) => i.rule + ':' + i.message))}`);
    if (e.type === 'essay') {
      const paras = e.modelAnswer.split(/\n\s*\n/).length;
      assert.ok(paras >= e.paragraphs[0] && paras <= e.paragraphs[1], `${e.id} paragraphs ${paras}`);
    }
  }
});
