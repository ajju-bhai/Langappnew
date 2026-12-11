import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validatePack, gradeAnswer, gradeWritingSync, taskFromExercise, countWords, mergeGlossary, isAutoGradable } from '../src/core';
import type { Exercise, EssayExercise, GuidedWritingExercise, Level, Lesson, Unit } from '../src/core';
import { level as b1, glossary as b1g } from '../src/core/content/packs/en/adult/b1';
import { level as b2, glossary as b2g } from '../src/core/content/packs/en/adult/b2';
import { level as c1, glossary as c1g } from '../src/core/content/packs/en/adult/c1';
import { correctAnswer, wrongAnswer } from './helpers';

const levels: Level[] = [b1, b2, c1];
const availableUnits = (l: Level): Unit[] => l.units.filter((u) => u.status === 'available');
const allLessons = (): Lesson[] => levels.flatMap((l) => l.units.flatMap((u) => u.lessons));
const allExercises = (): Exercise[] => allLessons().flatMap((l) => l.exercises);

test('validatePack: B1, B2 and C1 (en-adult) have no errors or warnings', () => {
  const pack = {
    manifest: { id: 'en-adult-b', version: 2, title: 'Adult B/C' },
    languages: [{ code: 'en', name: 'English', nativeName: 'English', ttsLocale: 'en-US' }],
    courses: [{ id: 'en-adult', title: 'English for Adults', track: 'adult', sourceLang: 'any', targetLang: 'en', levels, glossary: mergeGlossary([b1g, b2g, c1g]) }],
  };
  const r = validatePack(pack);
  assert.deepEqual(r.errors, []);
  assert.deepEqual(r.warnings, []);
});

test('level metadata: status, canDo, glossary', () => {
  for (const l of levels) {
    assert.equal(l.status, 'available');
    assert.ok(l.canDo.length >= 2, l.code);
  }
  assert.ok(b1g.length >= 40 && b2g.length >= 12 && c1g.length >= 5);
  assert.equal(b1.units.filter((u) => u.status === 'available').length, 11);
});

test('B1 covers every goal tag and the required topics', () => {
  const tags = new Set(b1.units.flatMap((u) => u.goalTags));
  for (const t of ['everyday', 'work', 'travel', 'exam']) assert.ok(tags.has(t as never), t);
  const titles = b1.units.map((u) => u.title.toLowerCase()).join(' | ');
  for (const k of ['present perfect', 'conditionals', 'must', 'passive', 'relative', 'reported', 'complaints', 'presentations', 'booking', 'reading strategies', 'formal']) assert.ok(titles.includes(k), k);
  assert.ok(b1.units.some((u) => u.kind === 'goal' && u.goalTags.includes('travel')));
  assert.ok(b1.units.some((u) => u.kind === 'writing'));
});

test('B2 core units 1-4 and opinion essay unit are available; the rest are coming soon with metadata', () => {
  assert.deepEqual(b2.units.slice(0, 5).map((u) => u.status), Array(5).fill('available'));
  for (const u of b2.units.slice(5)) {
    assert.equal(u.status, 'coming_soon');
    assert.ok(u.title && u.description && u.objectives.length > 0);
  }
  assert.equal(c1.units[0]!.status, 'available');
  assert.ok(c1.units.slice(1).every((u) => u.status === 'coming_soon'));
});

test('every available unit has at least 3 lessons; lessons have 8-15 exercises', () => {
  for (const l of levels) {
    for (const u of availableUnits(l)) {
      assert.ok(u.lessons.length >= 3, `${u.id} has ${u.lessons.length} lessons`);
      for (const ls of u.lessons) assert.ok(ls.exercises.length >= 8 && ls.exercises.length <= 15, `${ls.id} has ${ls.exercises.length} exercises`);
    }
  }
});

test('grammar units open with a grammar_note', () => {
  for (const l of levels) for (const u of availableUnits(l).filter((x) => x.kind === 'core')) assert.equal(u.lessons[0]!.exercises[0]!.type, 'grammar_note', u.id);
});

test('volume and skills strands', () => {
  const lessons = allLessons();
  const exs = allExercises();
  assert.ok(lessons.length >= 55, `lessons ${lessons.length}`);
  assert.ok(exs.length >= 600, `exercises ${exs.length}`);
  const types = new Set(exs.map((e) => e.type));
  for (const t of ['listening_comprehension', 'dictation', 'speak_sentence', 'conversation_scenario', 'reading_comprehension', 'error_spotting', 'tense_transform', 'cloze', 'sentence_order', 'synonym_match', 'guided_writing', 'essay']) assert.ok(types.has(t as never), t);
  const writing = exs.filter((e) => e.type === 'guided_writing' || e.type === 'essay');
  assert.ok(writing.length >= 9, `writing tasks ${writing.length}`);
  const genres = new Set(exs.filter((e): e is EssayExercise => e.type === 'essay').map((e) => e.genre));
  for (const g of ['email_formal', 'formal_letter', 'opinion']) assert.ok(genres.has(g as never), g);
});

test('model answers are in range and score at least 75 with the rule-based grader', () => {
  const tasks = allExercises().filter((e): e is EssayExercise | GuidedWritingExercise => e.type === 'essay' || e.type === 'guided_writing');
  assert.ok(tasks.length >= 9);
  for (const e of tasks) {
    const words = countWords(e.modelAnswer);
    assert.ok(words >= e.minWords && words <= e.maxWords, `${e.id}: ${words} words not in ${e.minWords}-${e.maxWords}`);
    if (e.type === 'essay') {
      const paras = e.modelAnswer.split(/\n\s*\n/).filter((p) => p.trim()).length;
      assert.ok(paras >= e.paragraphs[0] && paras <= e.paragraphs[1] + 3, `${e.id}: ${paras} paragraphs`);
    }
    const report = gradeWritingSync(taskFromExercise(e, 'en'), e.modelAnswer);
    assert.ok(report.score >= 75, `${e.id} (${e.type}) scored ${report.score}: ${JSON.stringify(report.criteria.map((c) => [c.id, c.score, c.max]))}`);
  }
});

test('formal letters pair Dear Sir or Madam with Yours faithfully', () => {
  const letters = allExercises().filter((e): e is EssayExercise => e.type === 'essay' && e.genre === 'formal_letter');
  assert.ok(letters.length >= 1);
  for (const e of letters) {
    assert.match(e.modelAnswer, /^Dear Sir or Madam,/);
    assert.match(e.modelAnswer, /Yours faithfully,/);
    assert.doesNotMatch(e.modelAnswer, /Yours sincerely/);
  }
  for (const e of allExercises()) {
    if (e.type !== 'essay' && e.type !== 'guided_writing') continue;
    const m = e.modelAnswer;
    if (/Dear Sir or Madam/.test(m)) assert.match(m, /Yours faithfully/, e.id);
    if (/Yours faithfully/.test(m)) assert.match(m, /Dear Sir or Madam/, e.id);
    if (/Yours sincerely/.test(m)) assert.match(m, /Dear (Mr|Ms|Mrs|Dr) /, e.id);
  }
});

test('error_spotting sanity', () => {
  const items = allExercises().filter((e) => e.type === 'error_spotting');
  assert.ok(items.length >= 25);
  for (const e of items) {
    if (e.type !== 'error_spotting') continue;
    assert.ok(e.errorIndex >= 0 && e.errorIndex < e.tokens.length, e.id);
    assert.ok(e.tokens.every((t) => t.length > 0), e.id);
    assert.notEqual(e.tokens[e.errorIndex]!.replace(/[.,?!]/g, ''), e.correction, e.id);
    assert.ok(e.explanation.length > 10, e.id);
  }
});

test('tense_transform sanity', () => {
  const items = allExercises().filter((e) => e.type === 'tense_transform');
  assert.ok(items.length >= 15);
  for (const e of items) {
    if (e.type !== 'tense_transform') continue;
    assert.ok(e.acceptedAnswers.length >= 1 && e.instruction.length > 5, e.id);
    assert.notEqual(e.acceptedAnswers[0], e.sentence, e.id);
    if (e.options) assert.ok(e.options.includes(e.acceptedAnswers[0]!), e.id);
  }
});

test('no placeholder text and every auto-gradable exercise grades correctly', () => {
  for (const e of allExercises()) {
    assert.doesNotMatch(JSON.stringify(e), /lorem|todo|placeholder|sample sentence|example sentence/i, e.id);
    if (!isAutoGradable(e)) continue;
    assert.equal(gradeAnswer(e, correctAnswer(e)).correct, true, `${e.id} (${e.type}) correct answer rejected`);
    assert.equal(gradeAnswer(e, wrongAnswer(e)).correct, false, `${e.id} (${e.type}) wrong answer accepted`);
  }
});

test('multiple-choice answers are spread across positions', () => {
  const pos = [0, 0, 0, 0];
  for (const e of allExercises()) if (e.type === 'multiple_choice' && e.answerIndex < 4) pos[e.answerIndex]!++;
  for (const n of pos.slice(0, 3)) assert.ok(n >= 20, JSON.stringify(pos));
});
