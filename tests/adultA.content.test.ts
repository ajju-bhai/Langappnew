import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validatePack, gradeAnswer, gradeWritingSync, taskFromExercise, countWords, isAutoGradable, type Exercise, type Level, type ContentPack } from '../src/core';
import { level as a1, glossary as a1g } from '../src/core/content/packs/en/adult/a1';
import { level as a2, glossary as a2g } from '../src/core/content/packs/en/adult/a2';
import { bank } from '../src/core/content/packs/en/placement/adult';
import { correctAnswer, wrongAnswer } from './helpers';

const levels: Level[] = [a1, a2];
const glossary = [...a1g, ...a2g];

const pack: ContentPack = {
  manifest: { id: 'en-adult-ab', version: 1, title: 'adult A1-A2' },
  languages: [{ code: 'en', name: 'English', nativeName: 'English', ttsLocale: 'en-US' }],
  courses: [{ id: 'en-adult', title: 'English for Adults', track: 'adult', sourceLang: 'any', targetLang: 'en', levels, glossary, placementBankId: bank.id }],
  placementBanks: [bank],
};

const lessons = levels.flatMap((l) => l.units.flatMap((u) => u.lessons));
const exercises = lessons.flatMap((l) => l.exercises);
const placementExercises = bank.stages.flatMap((s) => s.items.map((i) => i.exercise));

test('en-adult A1/A2 + placement: validatePack has 0 errors and 0 warnings', () => {
  const r = validatePack(pack);
  assert.deepEqual(r.errors, []);
  assert.deepEqual(r.warnings, []);
});

test('levels are available, with can-do statements and units of the right shape', () => {
  for (const l of levels) {
    assert.equal(l.status, 'available');
    assert.ok(l.canDo.length >= 5, `${l.code} canDo`);
    assert.ok(l.units.length >= 11, `${l.code} units`);
    for (const u of l.units) {
      assert.equal(u.status, 'available');
      assert.ok(u.lessons.length >= 3, `${u.id} has ${u.lessons.length} lessons`);
    }
  }
});

test('every lesson has 8-14 exercises', () => {
  for (const l of lessons) assert.ok(l.exercises.length >= 8 && l.exercises.length <= 14, `${l.id}: ${l.exercises.length}`);
});

test('grammar units open with a grammar_note lesson', () => {
  for (const l of levels) {
    for (const u of l.units.filter((x) => x.kind === 'core')) {
      assert.equal(u.lessons[0]!.exercises.some((e) => e.type === 'grammar_note') || u.lessons.some((x) => x.exercises.some((e) => e.type === 'grammar_note')), true, u.id);
      const first = u.lessons[0]!;
      assert.ok(first.exercises.slice(0, 2).some((e) => e.type === 'grammar_note') || first.skill === 'vocabulary', `${u.id}: first lesson should open with a note`);
    }
  }
});

test('every goal tag is covered at each level', () => {
  const tags = (l: Level) => new Set(l.units.filter((u) => u.kind === 'goal').flatMap((u) => u.goalTags));
  for (const t of ['everyday', 'travel', 'work']) assert.ok(tags(a1).has(t as never), `A1 ${t}`);
  for (const t of ['everyday', 'travel', 'work', 'exam']) assert.ok(tags(a2).has(t as never), `A2 ${t}`);
});

test('skills strands exist at both levels', () => {
  for (const l of levels) {
    const types = new Set(l.units.flatMap((u) => u.lessons.flatMap((x) => x.exercises.map((e) => e.type))));
    for (const t of ['listening_comprehension', 'dictation', 'speak_sentence', 'conversation_scenario', 'reading_comprehension', 'guided_writing', 'essay']) assert.ok(types.has(t as never), `${l.code} ${t}`);
  }
});

test('listening scripts are 120 words or fewer', () => {
  for (const e of [...exercises, ...placementExercises]) {
    if (e.type !== 'listening_comprehension') continue;
    const words = e.script.map((s) => s.text).join(' ').split(/\s+/).filter(Boolean).length;
    assert.ok(words <= 120, `${e.id}: ${words} words`);
  }
});

test('lesson words all have glossary entries', () => {
  const have = new Set(glossary.map((g) => g.word.toLowerCase()));
  for (const l of lessons) for (const w of l.words ?? []) assert.ok(have.has(w.toLowerCase()), `missing glossary: ${w}`);
});

test('writing: model answers are in range and score >= 75 with the rule-based grader', () => {
  const tasks = exercises.filter((e): e is Extract<Exercise, { type: 'guided_writing' | 'essay' }> => e.type === 'guided_writing' || e.type === 'essay');
  assert.ok(tasks.length >= 6, `writing tasks: ${tasks.length}`);
  assert.ok(tasks.filter((t) => t.type === 'essay').length >= 3);
  for (const t of tasks) {
    const words = countWords(t.modelAnswer);
    assert.ok(words >= t.minWords && words <= t.maxWords, `${t.id}: ${words} words not in ${t.minWords}-${t.maxWords}`);
    const report = gradeWritingSync(taskFromExercise(t), t.modelAnswer);
    assert.ok(report.score >= 75, `${t.id}: score ${report.score} ${JSON.stringify(report.issues.map((i) => i.rule))}`);
    if (t.type === 'essay') {
      let blocks = t.modelAnswer.split(/\n\s*\n/).filter(Boolean);
      if (t.genre.startsWith('email')) {
        if (/^(hi|dear|hello)\b/i.test(blocks[0]!) && countWords(blocks[0]!) <= 4) blocks = blocks.slice(1);
        if (blocks.length > 1 && countWords(blocks[blocks.length - 1]!) <= 6) blocks = blocks.slice(0, -1);
      }
      const paras = blocks.length;
      assert.ok(paras >= t.paragraphs[0] && paras <= t.paragraphs[1], `${t.id}: ${paras} paragraphs`);
    }
  }
});

test('email essays use email genres', () => {
  const essays = exercises.filter((e) => e.type === 'essay');
  assert.ok(essays.some((e) => e.type === 'essay' && e.genre === 'email_informal'));
});

test('error_spotting: index in range, token differs from the correction', () => {
  const items = exercises.filter((e) => e.type === 'error_spotting');
  assert.ok(items.length >= 30);
  for (const e of items) {
    if (e.type !== 'error_spotting') continue;
    assert.ok(e.errorIndex >= 0 && e.errorIndex < e.tokens.length, e.id);
    assert.notEqual(e.tokens[e.errorIndex], e.correction, e.id);
    assert.ok(e.explanation.length > 10, e.id);
  }
});

test('tense_transform: tenses differ, accepted answers differ from the source and grade correct', () => {
  const items = exercises.filter((e) => e.type === 'tense_transform');
  assert.ok(items.length >= 8);
  for (const e of items) {
    if (e.type !== 'tense_transform') continue;
    assert.notEqual(e.from, e.to, e.id);
    assert.ok(!e.acceptedAnswers.some((a) => a.toLowerCase() === e.sentence.toLowerCase()), `${e.id}: answer equals source`);
    if (e.options) assert.ok(e.options.includes(e.acceptedAnswers[0]!), e.id);
  }
});

test('every exercise grades correct with its right answer; wrong answers are not accepted', () => {
  for (const e of [...exercises, ...placementExercises]) {
    if (e.type === 'guided_writing' || e.type === 'essay') continue;
    const ok = gradeAnswer(e, correctAnswer(e), { lang: 'en', track: 'adult' });
    if (e.type === 'grammar_note') continue;
    assert.ok(ok.correct, `${e.id} (${e.type}) rejects its correct answer: ${ok.feedback}`);
  }
  for (const e of exercises) {
    if (['speak_word', 'speak_sentence', 'guided_writing', 'essay', 'grammar_note', 'dictation', 'type_answer', 'cloze'].includes(e.type)) continue;
    const bad = gradeAnswer(e, wrongAnswer(e), { lang: 'en', track: 'adult' });
    assert.equal(bad.correct, false, `${e.id} (${e.type}) accepts a wrong answer`);
  }
});

test('multiple choice answer positions are varied', () => {
  const pos = new Set<number>();
  for (const e of exercises) if (e.type === 'multiple_choice') pos.add(e.answerIndex);
  assert.ok(pos.size >= 3);
});

test('exercise ids are unique across lessons and placement', () => {
  const ids = [...exercises.map((e) => e.id), ...placementExercises.map((e) => e.id), ...bank.stages.flatMap((s) => s.items.map((i) => i.id))];
  assert.equal(new Set(ids).size, ids.length);
});

test('placement bank: 5 stages x 12 auto-gradable items across the four skills, no lesson duplicates', () => {
  assert.deepEqual(bank.stages.map((s) => s.levelCode), ['A1', 'A2', 'B1', 'B2', 'C1']);
  for (const s of bank.stages) {
    assert.equal(s.items.length, 12, s.levelCode);
    const skills = new Set(s.items.map((i) => i.skill));
    for (const sk of ['grammar', 'vocabulary', 'reading', 'listening']) assert.ok(skills.has(sk as never), `${s.levelCode} ${sk}`);
    for (const i of s.items) assert.ok(isAutoGradable(i.exercise), i.id);
  }
  const key = (e: Exercise) => JSON.stringify({ ...e, id: '' });
  const lessonKeys = new Set(exercises.map(key));
  for (const e of placementExercises) assert.ok(!lessonKeys.has(key(e)), `${e.id} duplicates a lesson exercise`);
  const prompts = new Set(exercises.map((e) => ('prompt' in e ? e.prompt : 'sentenceWithBlank' in e ? e.sentenceWithBlank : '')).filter(Boolean));
  for (const e of placementExercises) {
    const p = 'prompt' in e ? e.prompt : 'sentenceWithBlank' in e ? e.sentenceWithBlank : '';
    if (p) assert.ok(!prompts.has(p), `${e.id}: prompt repeats a lesson prompt`);
  }
});

test('volume: lessons, exercises and writing tasks', () => {
  assert.ok(lessons.length >= 70, `lessons ${lessons.length}`);
  assert.ok(exercises.length >= 700, `exercises ${exercises.length}`);
  const writing = exercises.filter((e) => e.type === 'guided_writing' || e.type === 'essay').length;
  assert.ok(writing >= 6, `writing ${writing}`);
});
