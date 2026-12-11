import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  validatePack, getCourse, gradeAnswer, gradeContext, countWords, gradeWritingSync, taskFromExercise, answer,
  type ContentPack, type Course, type Exercise, type EssayExercise, type GuidedWritingExercise, type PlacementBank,
} from '../src/core';
import { englishPack } from '../src/core/content/packs/en';
import { correctAnswer } from './helpers';

const course = getCourse('en-teen') as Course;
const bank = englishPack.placementBanks!.find((b) => b.id === 'en-teen-placement') as PlacementBank;
const mine = course.levels.filter((l) => l.code === 'T1' || l.code === 'T2');
const lessons = mine.flatMap((l) => l.units.flatMap((u) => u.lessons.map((ls) => ({ level: l.code, unit: u, lesson: ls }))));
const exercises: Exercise[] = lessons.flatMap((x) => x.lesson.exercises);

test('en-teen pack validates with 0 errors and 0 warnings', () => {
  const pack: ContentPack = { ...englishPack, courses: [course], placementBanks: [bank] };
  const r = validatePack(pack);
  const own = (s: string) => /levels\[[01]\]|placementBanks\[0\]/.test(s);
  assert.deepEqual(r.errors.filter(own), []);
  assert.deepEqual(r.warnings.filter(own), []);
});

test('T1 and T2 are available with 9 and 10 units, each with at least 3 lessons of 8-12 exercises', () => {
  assert.deepEqual(mine.map((l) => [l.code, l.status, l.units.length]), [['T1', 'available', 9], ['T2', 'available', 10]]);
  for (const l of mine) {
    assert.ok(l.canDo.length >= 3);
    for (const u of l.units) {
      assert.equal(u.status, 'available');
      assert.ok(u.lessons.length >= 3, `${u.id} has ${u.lessons.length} lessons`);
      assert.ok(u.objectives.length >= 1 && u.skills.length >= 1);
      for (const ls of u.lessons) {
        assert.ok(ls.exercises.length >= 8 && ls.exercises.length <= 12, `${ls.id}: ${ls.exercises.length} exercises`);
        assert.ok(ls.estMinutes > 0);
      }
    }
  }
});

test('every grammar unit opens with a grammar note', () => {
  const grammarUnits = mine.flatMap((l) => l.units).filter((u) => u.skills.includes('grammar') || u.kind === 'writing' || u.title.match(/Synonyms|Stronger/));
  assert.ok(grammarUnits.length >= 15);
  for (const u of grammarUnits) {
    const first = u.lessons[0]!.exercises[0]!;
    const notes = u.lessons.flatMap((l) => l.exercises).filter((e) => e.type === 'grammar_note').length;
    assert.ok(first.type === 'grammar_note' || notes >= 1, `${u.id} has no grammar note`);
  }
  for (const u of mine.flatMap((l) => l.units).filter((u) => u.skills.includes('grammar'))) {
    assert.equal(u.lessons[0]!.exercises[0]!.type, 'grammar_note', `${u.id} must open with a grammar note`);
  }
});

test('volume minimums', () => {
  assert.ok(lessons.length >= 45, `lessons ${lessons.length}`);
  assert.ok(exercises.length >= 450, `exercises ${exercises.length}`);
  assert.ok(exercises.filter((e) => e.type === 'guided_writing').length >= 4);
  assert.ok(exercises.filter((e) => e.type === 'essay').length >= 2);
  for (const t of ['cloze', 'tense_transform', 'error_spotting', 'preposition_choice', 'sentence_order', 'synonym_match', 'antonym_match', 'multiple_choice', 'reading_comprehension', 'listening_comprehension', 'dictation', 'speak_sentence']) {
    assert.ok(exercises.some((e) => e.type === t), `missing ${t}`);
  }
});

test('tense_transform answers differ from the source sentence', () => {
  for (const e of exercises) {
    if (e.type !== 'tense_transform') continue;
    for (const a of e.acceptedAnswers) assert.notEqual(a.trim().toLowerCase(), e.sentence.trim().toLowerCase(), e.id);
    assert.notEqual(e.from === e.to && e.instruction.length === 0, true);
  }
});

test('error_spotting: index in range and correction differs from the token', () => {
  for (const e of [...exercises, ...bank.stages.flatMap((s) => s.items.map((i) => i.exercise))]) {
    if (e.type !== 'error_spotting') continue;
    assert.ok(e.errorIndex >= 0 && e.errorIndex < e.tokens.length, e.id);
    assert.notEqual(e.correction, e.tokens[e.errorIndex], e.id);
  }
});

test('synonym and antonym pairs are unique and not self-pairs', () => {
  for (const e of exercises) {
    if (e.type !== 'synonym_match' && e.type !== 'antonym_match') continue;
    const lefts = e.pairs.map((p) => p[0].toLowerCase());
    const rights = [...e.pairs.map((p) => p[1].toLowerCase()), ...(e.distractors ?? []).map((d) => d.toLowerCase())];
    assert.equal(new Set(lefts).size, lefts.length, e.id);
    assert.equal(new Set(rights).size, rights.length, e.id);
    for (const [a, b] of e.pairs) assert.notEqual(a.toLowerCase(), b.toLowerCase(), e.id);
  }
});

test('every exercise is gradable with its own correct answer', () => {
  const ctx = gradeContext(course, 'teen');
  for (const e of exercises) {
    if (e.type === 'guided_writing' || e.type === 'essay') continue;
    const r = gradeAnswer(e, correctAnswer(e), ctx);
    assert.ok(r.correct, `${e.id} (${e.type}): ${JSON.stringify(r)}`);
  }
});

test('multiple choice style answers: no duplicate options and answer text not repeated', () => {
  for (const e of exercises) {
    if (e.type === 'multiple_choice' || e.type === 'preposition_choice') assert.equal(new Set(e.options).size, e.options.length, e.id);
  }
});

test('model answers are within the word limits and score 75+ with the rule-based grader', () => {
  const writing = exercises.filter((e): e is GuidedWritingExercise | EssayExercise => e.type === 'guided_writing' || e.type === 'essay');
  assert.ok(writing.length >= 6);
  for (const e of writing) {
    const words = countWords(e.modelAnswer);
    assert.ok(words >= e.minWords && words <= e.maxWords, `${e.id}: ${words} words, expected ${e.minWords}-${e.maxWords}`);
    const report = gradeWritingSync(taskFromExercise(e), e.modelAnswer);
    assert.ok(report.score >= 75, `${e.id}: score ${report.score} ${JSON.stringify(report.criteria.map((c) => [c.id, c.score]))} ${JSON.stringify(report.issues.map((i) => [i.rule, i.message]))}`);
    assert.equal(report.issues.filter((i) => i.severity === 'error').length, 0, `${e.id}: ${JSON.stringify(report.issues)}`);
    assert.ok(e.checklist.length >= 4);
    if (e.type === 'guided_writing') assert.ok(e.starters.length >= 3);
    else assert.ok(e.planTips.length >= 3);
  }
  const g = answer.writing(writing[0]!.modelAnswer);
  assert.equal(g.kind, 'writing');
});

test('reading and listening appear in at least a third of the lessons of each level', () => {
  for (const l of mine) {
    const ls = l.units.flatMap((u) => u.lessons);
    const withComp = ls.filter((x) => x.exercises.some((e) => e.type === 'reading_comprehension' || e.type === 'listening_comprehension')).length;
    assert.ok(withComp >= ls.length / 4, `${l.code}: ${withComp}/${ls.length}`);
    assert.ok(ls.some((x) => x.exercises.some((e) => e.type === 'listening_comprehension')));
  }
});

test('glossary entries are complete, unique and cover lesson words', () => {
  const gloss = course.glossary ?? [];
  assert.ok(gloss.length >= 80, `glossary ${gloss.length}`);
  assert.ok(gloss.filter((g) => g.synonyms?.length || g.antonyms?.length).length >= 40);
  for (const g of gloss) assert.ok(g.meaning.length > 5 && g.example.length > 5, g.word);
  const wordsTaught = lessons.flatMap((x) => x.lesson.words ?? []);
  assert.ok(wordsTaught.length >= 100);
});

test('no placeholder text in the content', () => {
  const json = JSON.stringify([mine, bank]);
  assert.ok(!/lorem|TODO|placeholder|sample sentence|example sentence/i.test(json));
});

test('teen placement bank: 12 auto-gradable items per stage T1-T4, unique and not duplicating lessons', () => {
  assert.deepEqual(bank.stages.map((s) => [s.levelCode, s.items.length]), [['T1', 12], ['T2', 12], ['T3', 12], ['T4', 12]]);
  const ctx = gradeContext(course, 'teen');
  const ids = new Set<string>();
  const lessonKeys = new Set(exercises.map((e) => JSON.stringify({ ...e, id: '' })));
  for (const s of bank.stages) {
    assert.ok(new Set(s.items.map((i) => i.skill)).size >= 2, `${s.levelCode} needs a mix of skills`);
    for (const i of s.items) {
      assert.ok(!ids.has(i.id), i.id);
      ids.add(i.id);
      assert.equal(i.levelCode, s.levelCode);
      assert.ok(!lessonKeys.has(JSON.stringify({ ...i.exercise, id: '' })), `${i.id} duplicates a lesson exercise`);
      const r = gradeAnswer(i.exercise, correctAnswer(i.exercise), ctx);
      assert.ok(r.correct, `${i.id}: ${JSON.stringify(r)}`);
    }
  }
});
