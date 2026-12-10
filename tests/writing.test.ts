import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_RULE_IDS, RuleBasedGrader, bandFor, countWords, getGrader, gradeWritingSync, registerGrader, taskFromExercise, analyzeText,
  lengthFactor, gradeAnswerAsync, answer, sessionReducer, initialSession, type WritingGrader, type WritingReport, type EssayExercise, type WritingTask,
} from '../src/core';
import {
  goodEssay, poorEssay, uniformTask, emailTask, goodFormalEmail, badFormalEmail, mismatchEmail, narrativeTask, mixedTenseNarrative,
  longIntroTask, longIntroEssay, overLongTask, overLongText, offTopicTask, offTopicText,
} from './fixtures/essays';

const rulesOf = (r: WritingReport) => new Set(r.issues.map((i) => i.rule));

test('good essay scores >= 75 and reads as Good/Excellent; poor essay scores <= 40', () => {
  const good = gradeWritingSync(uniformTask, goodEssay);
  const poor = gradeWritingSync(uniformTask, poorEssay);
  assert.ok(good.score >= 75, `good = ${good.score} ${JSON.stringify(good.criteria.map((c) => [c.id, c.score]))} ${JSON.stringify(good.issues.map((i) => i.rule))}`);
  assert.ok(poor.score <= 40, `poor = ${poor.score} ${JSON.stringify(poor.criteria.map((c) => [c.id, c.score]))}`);
  assert.ok(['Good', 'Excellent'].includes(good.band));
  assert.equal(poor.band, 'Needs work');
  assert.equal(good.graderId, 'rules');
  assert.equal(good.criteria.length, 5);
  assert.equal(Math.round(good.criteria.reduce((s, c) => s + c.max, 0)), 100);
  assert.ok(good.criteria.every((c) => c.score >= 0 && c.score <= c.max && c.comments.length > 0));
  assert.equal(good.issues.filter((i) => i.severity === 'error').length, 0, JSON.stringify(good.issues));
  assert.ok(good.stats.paragraphs === 5 && good.stats.words >= 200);
});

test('the model-style essay beats the poor essay on every criterion', () => {
  const good = gradeWritingSync(uniformTask, goodEssay);
  const poor = gradeWritingSync(uniformTask, poorEssay);
  for (let i = 0; i < 5; i++) assert.ok(good.criteria[i]!.score > poor.criteria[i]!.score, good.criteria[i]!.id);
});

test('every writing rule fires at least once across the fixtures', () => {
  const reports: WritingReport[] = [
    gradeWritingSync(uniformTask, poorEssay),
    gradeWritingSync(emailTask('email_formal'), badFormalEmail),
    gradeWritingSync(emailTask('formal_letter'), mismatchEmail),
    gradeWritingSync(narrativeTask, mixedTenseNarrative),
    gradeWritingSync(longIntroTask, longIntroEssay),
    gradeWritingSync(overLongTask, overLongText),
    gradeWritingSync(offTopicTask, offTopicText),
  ];
  const fired = new Set(reports.flatMap((r) => [...rulesOf(r)]));
  const missing = ALL_RULE_IDS.filter((id) => !fired.has(id));
  assert.deepEqual(missing, []);
});

test('rules: specific messages, suggestions and spans', () => {
  const r = gradeWritingSync(uniformTask, poorEssay);
  const spell = r.issues.find((i) => i.rule === 'misspelling' && poorEssay.slice(...i.span!) === 'becuase')!;
  assert.equal(spell.suggestion, 'because');
  assert.equal(spell.severity, 'error');
  const lowerI = r.issues.filter((i) => i.rule === 'lowercase_i');
  assert.ok(lowerI.length >= 1 && lowerI.every((i) => i.suggestion === 'I'));
  const aan = r.issues.find((i) => i.rule === 'a_an')!;
  assert.equal(aan.suggestion, 'a');
  assert.equal(poorEssay.slice(...aan.span!), 'an');
  assert.ok(r.issues.some((i) => i.rule === 'weak_word' && /good/.test(i.message)));
  assert.ok(r.issues.every((i) => !i.span || (i.span[0] >= 0 && i.span[1] <= poorEssay.length && i.span[0] < i.span[1])));
});

test('a/an exceptions: an hour, a university, an MBA, a one-off', () => {
  const t: WritingTask = { ...uniformTask, minWords: 1, maxWords: 100, paragraphs: undefined };
  const ok = gradeWritingSync(t, 'It took an hour to reach a university where an MBA is taught. It was a one-off event. She is an honest person with a unique idea.');
  assert.equal(ok.issues.filter((i) => i.rule === 'a_an').length, 0);
  const bad = gradeWritingSync(t, 'It took a hour to reach an university. He has a MBA and an unique idea.');
  assert.equal(bad.issues.filter((i) => i.rule === 'a_an').length, 4);
});

test('mechanics: punctuation spacing, repeated punctuation, double spaces, capitals', () => {
  const t: WritingTask = { ...uniformTask, minWords: 1, maxWords: 100, paragraphs: undefined };
  const r = gradeWritingSync(t, 'hello , world.This is  great!! Is it?? I like tea.');
  const rules = rulesOf(r);
  for (const id of ['capital_start', 'punct_spacing', 'repeated_punct', 'double_space']) assert.ok(rules.has(id), id);
  const clean = gradeWritingSync(t, 'Hello, world. This is great! Prices rose 3.5% on 10:30 a.m. trading. Mr. Lee agreed.');
  assert.equal(clean.issues.filter((i) => i.severity === 'error').length, 0, JSON.stringify(clean.issues));
});

test('email conventions: greeting, closing, name/closing mismatch, formal register', () => {
  const good = gradeWritingSync(emailTask('email_formal'), goodFormalEmail);
  assert.ok(good.issues.every((i) => !['missing_greeting', 'missing_closing', 'greeting_closing_mismatch', 'formal_contraction', 'formal_slang'].includes(i.rule)), JSON.stringify(good.issues));
  assert.ok(good.score >= 70, String(good.score));
  const bad = gradeWritingSync(emailTask('email_formal'), badFormalEmail);
  const rules = rulesOf(bad);
  for (const id of ['missing_greeting', 'missing_closing', 'formal_contraction', 'formal_slang']) assert.ok(rules.has(id), id);
  const mm = gradeWritingSync(emailTask('formal_letter'), mismatchEmail);
  assert.equal(mm.issues.find((i) => i.rule === 'greeting_closing_mismatch')!.suggestion, 'Yours faithfully,');
  const named = gradeWritingSync(emailTask('formal_letter'), mismatchEmail.replace('Dear Sir or Madam', 'Dear Ms Rao'));
  assert.equal(named.issues.some((i) => i.rule === 'greeting_closing_mismatch'), false);
  const faithfully = gradeWritingSync(emailTask('formal_letter'), mismatchEmail.replace('Yours sincerely', 'Yours faithfully'));
  assert.equal(faithfully.issues.some((i) => i.rule === 'greeting_closing_mismatch'), false);
  const named2 = gradeWritingSync(emailTask('formal_letter'), mismatchEmail.replace('Dear Sir or Madam', 'Dear Mr Smith').replace('Yours sincerely', 'Yours faithfully'));
  assert.ok(named2.issues.some((i) => i.rule === 'greeting_closing_mismatch'));
  // informal emails may use contractions
  const informal = gradeWritingSync(emailTask('email_informal'), `Hi Sam,\n\nI'm so sorry, but I can't come on Friday. I'm ill and my doctor says I must rest.\n\nBest wishes,\nAnna`);
  assert.equal(informal.issues.some((i) => i.rule === 'formal_contraction'), false);
  assert.ok(informal.stats.paragraphs === 1);
});

test('tense heuristics are warnings only and honour expectedTense', () => {
  const r = gradeWritingSync(narrativeTask, mixedTenseNarrative);
  const tense = r.issues.filter((i) => i.rule === 'tense_consistency');
  assert.ok(tense.length >= 1 && tense.length <= 3);
  assert.ok(tense.every((i) => i.severity === 'warn'));
  const consistent = gradeWritingSync(narrativeTask, 'Yesterday I walked to the beach with my sister. We found a small boat near the rocks. Then I bought two ice creams. After lunch we swam in the sea and played on the sand.');
  assert.equal(consistent.issues.filter((i) => i.rule === 'tense_consistency').length, 0);
  // no expected tense: dominant past, one present sentence is flagged
  const free = gradeWritingSync({ ...narrativeTask, expectedTense: undefined }, 'We walked home. We talked a lot. She laughed at my joke. I bought some bread. They are very tired now. We cooked dinner together.');
  assert.equal(free.issues.filter((i) => i.rule === 'tense_consistency').length, 1);
});

test('length factor and band thresholds', () => {
  assert.equal(lengthFactor(100, 100, 200), 1);
  assert.equal(lengthFactor(200, 100, 200), 1);
  assert.equal(lengthFactor(50, 100, 200), 0);
  assert.equal(lengthFactor(75, 100, 200), 0.5);
  assert.equal(lengthFactor(250, 100, 200), 0.5);
  assert.equal(lengthFactor(225, 100, 200), 0.75);
  assert.equal(lengthFactor(300, 100, 200), 0);
  assert.equal(lengthFactor(400, 100, 200), 0);
  assert.deepEqual([39, 40, 59, 60, 79, 80].map(bandFor), ['Needs work', 'Developing', 'Developing', 'Good', 'Good', 'Excellent']);
  assert.equal(gradeWritingSync(uniformTask, '').score, 0);
  assert.equal(countWords("It's a well-known fact: 3 cats."), 5);
});

test('analyze: paragraphs, sentences, greeting/closing/title detection', () => {
  const a = analyzeText(goodFormalEmail, 'email_formal');
  assert.ok(a.greeting && a.closing);
  assert.ok(a.closing!.text.includes('Daniel'));
  assert.equal(a.paragraphs.length, 3);
  const e = analyzeText('My Holiday\n\nWe went to the sea. It was fun.\n\nWe came home.', 'narrative');
  assert.equal(e.title?.text, 'My Holiday');
  assert.equal(e.paragraphs.length, 2);
  assert.equal(e.sentences.length, 3);
  assert.equal(analyzeText('Dr. Lee arrived at 3.30 today. He sat down.', 'paragraph').sentences.length, 2);
  assert.ok(a.stats.linkerGroups.includes('addition'));
});

test('grader registry: default rule-based grader, custom grader registration, taskFromExercise, async grading in the engine', async () => {
  assert.equal(getGrader().id, 'rules');
  assert.ok(getGrader('missing') instanceof RuleBasedGrader);
  const fake: WritingGrader = { id: 'fake', grade: async (_t, _x) => ({ ...gradeWritingSync(uniformTask, goodEssay), score: 42, graderId: 'fake' }) };
  registerGrader(fake);
  assert.equal(getGrader('fake').id, 'fake');
  assert.equal(getGrader().id, 'rules', 'registering does not change the default');
  const essay: EssayExercise = {
    id: 'ex.essay', type: 'essay', genre: 'opinion', register: 'neutral', prompt: uniformTask.prompt, minWords: 200, maxWords: 320, paragraphs: [4, 5],
    targetVocab: ['uniform', 'equality', 'identity'], expectedTense: 'present_simple', planTips: ['t'], modelAnswer: goodEssay, checklist: ['c'],
  };
  const task = taskFromExercise(essay, 'en');
  assert.equal(task.exerciseId, 'ex.essay');
  assert.deepEqual(task.paragraphs, [4, 5]);
  const res = await gradeAnswerAsync(essay, answer.writing(goodEssay));
  assert.ok(res.correct && res.score! >= 0.75 && !res.pending);
  assert.equal(res.detail!.writing!.graderId, 'rules');
  const poor = await gradeAnswerAsync(essay, answer.writing(poorEssay));
  assert.equal(poor.correct, false);
  // session: writing goes pending, then answerGraded completes it
  let s = sessionReducer(initialSession, { type: 'start', lesson: { id: 'L', exercises: [essay] } });
  s = sessionReducer(s, { type: 'answer', answer: answer.writing(goodEssay) });
  assert.equal(s.status === 'active' && s.phase, 'pending');
  s = sessionReducer(s, { type: 'answer', answer: answer.writing('ignored while pending') });
  assert.equal(s.status === 'active' && s.phase, 'pending');
  s = sessionReducer(s, { type: 'answerGraded', result: res });
  assert.equal(s.status === 'active' && s.phase, 'feedback');
  s = sessionReducer(s, { type: 'next' });
  assert.equal(s.status, 'finished');
  if (s.status === 'finished') {
    assert.ok(s.summary.accuracy >= 0.75);
    assert.equal(s.summary.mistakes.length, 0);
  }
});
