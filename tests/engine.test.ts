import { test } from 'node:test';
import { correctAnswer } from './helpers';
import assert from 'node:assert/strict';
import {
  answer, gradeAnswer, normalizeText, levenshtein, sessionReducer, initialSession, currentExercise,
  type Exercise, type Lesson, type SessionState, getCourse, flattenLessons, gradeConversationChoice, sessionProgress,
} from '../src/core';

const ex = <T extends Exercise>(e: T) => e;

test('picture_match / listen_tap / sound_discrimination / multiple_choice graders', () => {
  const opts = [{ imageId: 'sun', label: 'sun' }, { imageId: 'pig', label: 'pig' }];
  const pm = ex({ id: '1', type: 'picture_match', promptWord: 'pig', audioText: 'pig', options: opts, answerIndex: 1 });
  assert.equal(gradeAnswer(pm, answer.index(1)).correct, true);
  const wrong = gradeAnswer(pm, answer.index(0));
  assert.equal(wrong.correct, false);
  assert.equal(wrong.correctAnswer, 'pig');
  assert.equal(gradeAnswer(pm, answer.index(9)).correct, false);
  assert.equal(gradeAnswer(pm, answer.text('pig')).correct, false);
  const lt = ex({ id: '2', type: 'listen_tap', audioText: 'sun', options: opts, answerIndex: 0 });
  assert.equal(gradeAnswer(lt, answer.index(0)).correct, true);
  const sd = ex({ id: '3', type: 'sound_discrimination', audioText: 'cat', options: ['cot', 'cat'], answerIndex: 1, hint: 'c-a-t' });
  assert.equal(gradeAnswer(sd, answer.index(1)).correct, true);
  assert.match(gradeAnswer(sd, answer.index(0)).feedback, /c-a-t/);
  const mc = ex({ id: '4', type: 'multiple_choice', prompt: 'p', options: ['a', 'b'], answerIndex: 0, explanation: 'because' });
  assert.equal(gradeAnswer(mc, answer.index(0)).correct, true);
  const w = gradeAnswer(mc, answer.index(1));
  assert.equal(w.correct, false);
  assert.match(w.feedback, /because/);
});

test('letter_trace grader uses coverage threshold', () => {
  const t = ex({ id: 't', type: 'letter_trace', letter: 'S', strokes: ['M 0 0 L 1 1'], word: 'sun', imageId: 'sun' });
  assert.equal(gradeAnswer(t, answer.trace(0.9)).correct, true);
  assert.equal(gradeAnswer(t, answer.trace(0.6)).correct, true);
  assert.equal(gradeAnswer(t, answer.trace(0.3)).correct, false);
});

test('translate_tiles grader compares token order', () => {
  const t = ex({ id: 'tt', type: 'translate_tiles', source: 's', answer: ['My', 'name', 'is', 'Anna'], distractors: ['am'] });
  assert.equal(gradeAnswer(t, answer.tiles(['My', 'name', 'is', 'Anna'])).correct, true);
  assert.equal(gradeAnswer(t, answer.tiles(['my', 'name', 'is', 'anna'])).correct, true);
  const w = gradeAnswer(t, answer.tiles(['name', 'My', 'is', 'Anna']));
  assert.equal(w.correct, false);
  assert.equal(w.correctAnswer, 'My name is Anna');
  assert.equal(gradeAnswer(t, answer.tiles(['My', 'name', 'is'])).correct, false);
});

test('cloze grader (typed and tapped)', () => {
  const typed = ex({ id: 'c1', type: 'cloze', sentenceWithBlank: 'She ___ in an office.', answer: 'works' });
  assert.equal(gradeAnswer(typed, answer.text('Works')).correct, true);
  assert.equal(gradeAnswer(typed, answer.text('work')).correct, false);
  const tapped = ex({ id: 'c2', type: 'cloze', sentenceWithBlank: 'I ___ fine.', answer: 'am', options: ['am', 'is'] });
  assert.equal(gradeAnswer(tapped, answer.text('am')).correct, true);
  assert.equal(gradeAnswer(tapped, answer.text('is')).correct, false);
});

test('type_answer normalisation: case, punctuation, spaces, curly quotes, contractions', () => {
  const t = ex({ id: 'ta', type: 'type_answer', prompt: 'p', acceptedAnswers: ["you're welcome", 'no problem'] });
  for (const input of ["You're welcome!", '  you’re   WELCOME. ', 'you are welcome', 'No problem.', 'no  problem  ']) {
    assert.equal(gradeAnswer(t, answer.text(input)).correct, true, input);
  }
  assert.equal(gradeAnswer(t, answer.text('welcome')).correct, false);
  assert.equal(gradeAnswer(t, answer.text('')).correct, false);
  assert.equal(normalizeText("Don't  worry, I'm fine!"), 'do not worry i am fine');
  assert.equal(normalizeText('Can’t'), 'can not');
  assert.equal(normalizeText("won't"), 'will not');
  assert.equal(normalizeText('¿Cómo estás?'), 'cómo estás');
});

test('type_answer typo tolerance: distance 1 only for answers longer than 5 chars', () => {
  const long = ex({ id: 'l', type: 'type_answer', prompt: 'p', acceptedAnswers: ['coffee'] });
  assert.equal(gradeAnswer(long, answer.text('cofee')).correct, true);
  assert.equal(gradeAnswer(long, answer.text('cofee')).near, true);
  assert.equal(gradeAnswer(long, answer.text('coffe')).correct, true);
  assert.equal(gradeAnswer(long, answer.text('cofe')).correct, false); // distance 2
  const short = ex({ id: 's', type: 'type_answer', prompt: 'p', acceptedAnswers: ['bill'] });
  assert.equal(gradeAnswer(short, answer.text('bil')).correct, false);
  const five = ex({ id: 'f', type: 'type_answer', prompt: 'p', acceptedAnswers: ['hello'] });
  assert.equal(gradeAnswer(five, answer.text('helo')).correct, false); // length 5 is not > 5
  const exact = ex({ id: 'x', type: 'type_answer', prompt: 'p', acceptedAnswers: ['studied'], exact: true });
  assert.equal(gradeAnswer(exact, answer.text('studyed')).correct, false);
  assert.equal(gradeAnswer(exact, answer.text('studied')).correct, true);
  const es = ex({ id: 'e', type: 'type_answer', prompt: 'p', acceptedAnswers: ['cómo estás'] });
  const r = gradeAnswer(es, answer.text('como estas'));
  assert.equal(r.correct, true);
  assert.equal(r.near, true);
  assert.equal(levenshtein('kitten', 'sitting'), 3);
});

test('conversation_scenario grader', () => {
  const conv = ex({
    id: 'cv', type: 'conversation_scenario', title: 't',
    turns: [
      { speaker: 'npc', text: 'Hi' },
      { speaker: 'user', text: '', choices: [{ text: 'a', correct: false, feedback: 'no a' }, { text: 'b', correct: true, feedback: 'yes b' }] },
      { speaker: 'npc', text: 'Bye' },
      { speaker: 'user', text: '', choices: [{ text: 'c', correct: true, feedback: 'yes c' }, { text: 'd', correct: false, feedback: 'no d' }] },
    ],
  });
  assert.equal(gradeAnswer(conv, answer.picks([1, 0])).correct, true);
  const r = gradeAnswer(conv, answer.picks([1, 1]));
  assert.equal(r.correct, false);
  assert.equal(r.feedback, 'no d');
  assert.equal(r.correctAnswer, 'c');
  assert.equal(gradeAnswer(conv, answer.picks([1])).correct, false);
  assert.equal(gradeConversationChoice(conv, 0, 1).correct, true);
  assert.equal(gradeConversationChoice(conv, 0, 0).feedback, 'no a');
});

test('grammar_note is always acknowledged', () => {
  assert.equal(gradeAnswer(ex({ id: 'g', type: 'grammar_note', title: 't', markdown: 'm' }), answer.ack()).correct, true);
});

const lesson: Lesson = {
  id: 'L', title: 'L', objectives: ['o'], skill: 'grammar', kind: 'practice', estMinutes: 3,
  exercises: [
    { id: 'g', type: 'grammar_note', title: 't', markdown: 'm' },
    { id: 'm1', type: 'multiple_choice', prompt: 'p', options: ['a', 'b'], answerIndex: 0 },
    { id: 'future', type: 'hologram_quiz' } as unknown as Exercise,
    { id: 'm2', type: 'multiple_choice', prompt: 'p', options: ['a', 'b'], answerIndex: 1 },
  ],
};

function play(l: Lesson, picks: Array<0 | 1 | 'ack'>): SessionState {
  let s = sessionReducer(initialSession, { type: 'start', lesson: l });
  for (const p of picks) {
    s = sessionReducer(s, { type: 'answer', answer: p === 'ack' ? answer.ack() : answer.index(p) });
    s = sessionReducer(s, { type: 'next' });
  }
  return s;
}

test('session: skips unknown types, grammar not scored, perfect = 3 stars + bonus xp', () => {
  const start = sessionReducer(initialSession, { type: 'start', lesson });
  assert.equal(start.status, 'active');
  if (start.status === 'active') {
    assert.equal(start.exercises.length, 3);
    assert.equal(start.skipped, 1);
  }
  assert.equal(currentExercise(start)?.id, 'g');
  const end = play(lesson, ['ack', 0, 1]);
  assert.equal(end.status, 'finished');
  if (end.status === 'finished') {
    assert.equal(end.summary.entries?.length, 3);
    assert.deepEqual({ ...end.summary, entries: undefined }, { entries: undefined, total: 2, correct: 2, accuracy: 1, xp: 30, stars: 3, skipped: 1, mistakes: [] });
  }
});

test('session: mistakes reduce stars, answers are ignored out of phase, finish works', () => {
  const end = play(lesson, ['ack', 1, 0]);
  assert.equal(end.status, 'finished');
  if (end.status === 'finished') {
    assert.equal(end.summary.correct, 0);
    assert.equal(end.summary.stars, 0);
    assert.equal(end.summary.xp, 0);
    assert.deepEqual(end.summary.mistakes, ['m1', 'm2']);
  }
  let s = sessionReducer(initialSession, { type: 'start', lesson });
  s = sessionReducer(s, { type: 'answer', answer: answer.ack() });
  const again = sessionReducer(s, { type: 'answer', answer: answer.ack() });
  assert.equal(again, s); // second answer during feedback ignored
  assert.equal(sessionReducer(s, { type: 'finish' }).status, 'finished');
  assert.equal(sessionReducer(initialSession, { type: 'next' }), initialSession);
});

test('session: half right gives 1 star (50%)', () => {
  const end = play(lesson, ['ack', 0, 0]);
  if (end.status !== 'finished') throw new Error('not finished');
  assert.equal(end.summary.accuracy, 0.5);
  assert.equal(end.summary.stars, 1);
  assert.equal(end.summary.xp, 10);
});

/** Writing exercises are graded asynchronously (phase 'pending'); deliver a passing result so the lesson can move on. */
function settleWriting(s: SessionState): SessionState {
  return s.status === 'active' && s.phase === 'pending' ? sessionReducer(s, { type: 'answerGraded', result: { correct: true, score: 1, feedback: 'ok' } }) : s;
}

test('every bundled lesson can be played perfectly with correct answers', () => {
  for (const id of ['en-kids', 'en-teen', 'en-adult']) {
    for (const l of flattenLessons(getCourse(id)!)) {
      let s = sessionReducer(initialSession, { type: 'start', lesson: l });
      while (s.status === 'active') {
        const e = currentExercise(s)!;
        s = sessionReducer(s, { type: 'answer', answer: correctAnswer(e) });
        s = settleWriting(s);
        if (s.status === 'active' && !s.lastResult!.correct) assert.fail(`${e.id}: ${s.lastResult!.feedback}`);
        s = sessionReducer(s, { type: 'next' });
      }
      assert.equal(s.status, 'finished');
      if (s.status === 'finished') assert.equal(s.summary.stars, 3, l.id);
    }
  }
});

// ---------------------------------------------------------------- v2: grading of the new exercise types

import {
  AUTO_GRADABLE_TYPES, isAutoGradable, isScored, scoreOf, startSession, gradeContext, EXERCISE_TYPES, flattenLessons as flat2, type GradeContext,
} from '../src/core';
import { wrongAnswer } from './helpers';

test('phonics_sound: learn is an unscored acknowledgement, pick grades the chosen grapheme', () => {
  const learn = ex({ id: 'p1', type: 'phonics_sound', grapheme: 's', mode: 'learn' });
  assert.equal(isScored(learn), false);
  assert.equal(gradeAnswer(learn, answer.ack()).correct, true);
  const pick = ex({ id: 'p2', type: 'phonics_sound', grapheme: 's', mode: 'pick', options: ['m', 's', 't'], answerIndex: 1 });
  assert.equal(isScored(pick), true);
  assert.equal(gradeAnswer(pick, answer.index(1)).correct, true);
  const w = gradeAnswer(pick, answer.index(0));
  assert.equal(w.correct, false);
  assert.equal(w.correctAnswer, 's');
  assert.equal(gradeAnswer(pick, answer.text('s')).correct, false);
});

test('spell_word: letters in order, case-insensitive, wrong order fails', () => {
  const sw = ex({ id: 'sw', type: 'spell_word', word: 'cat', imageId: 'cat', letters: ['x', 'o'] });
  assert.equal(gradeAnswer(sw, answer.tiles(['c', 'a', 't'])).correct, true);
  assert.equal(gradeAnswer(sw, answer.tiles(['C', 'A', 'T'])).correct, true);
  const w = gradeAnswer(sw, answer.tiles(['c', 't', 'a']));
  assert.equal(w.correct, false);
  assert.equal(w.correctAnswer, 'cat');
  assert.equal(gradeAnswer(sw, answer.tiles(['c', 'a'])).correct, false);
});

test('synonym_match / antonym_match: partial credit, correct only when every pair is right', () => {
  const sm = ex({ id: 'sm', type: 'synonym_match', pairs: [['big', 'large'], ['small', 'tiny'], ['fast', 'quick'], ['happy', 'glad']], distractors: ['slow'] });
  const all = gradeAnswer(sm, answer.pairs([0, 1, 2, 3]));
  assert.ok(all.correct && all.score === 1);
  const half = gradeAnswer(sm, answer.pairs([0, 1, 3, 2]));
  assert.equal(half.correct, false);
  assert.equal(half.score, 0.5);
  assert.deepEqual(half.detail?.perItem, [true, true, false, false]);
  assert.equal(gradeAnswer(sm, answer.pairs([0, 1])).correct, false);
  const am = ex({ id: 'am', type: 'antonym_match', pairs: [['hot', 'cold'], ['up', 'down'], ['open', 'shut']] });
  assert.equal(gradeAnswer(am, answer.pairs([0, 1, 2])).correct, true);
  assert.equal(gradeAnswer(am, answer.index(0)).correct, false);
});

test('tense_transform: typed (exact after normalisation, no typo tolerance) and pick mode', () => {
  const typed = ex({ id: 'tt', type: 'tense_transform', sentence: 'I walk to school.', from: 'present_simple', to: 'past_simple', instruction: 'Make it past.', acceptedAnswers: ['I walked to school.', 'I walked to the school.'] });
  assert.equal(gradeAnswer(typed, answer.text('i walked to school')).correct, true);
  assert.equal(gradeAnswer(typed, answer.text('I walked to the school.')).correct, true);
  const w = gradeAnswer(typed, answer.text('I walkd to school'));
  assert.equal(w.correct, false);
  assert.equal(w.correctAnswer, 'I walked to school.');
  const pick = ex({ id: 'tp', type: 'tense_transform', sentence: 'She eats.', from: 'present_simple', to: 'past_simple', instruction: 'Past.', acceptedAnswers: ['She ate.'], options: ['She eated.', 'She ate.', 'She eats.'] });
  assert.equal(gradeAnswer(pick, answer.index(1)).correct, true);
  assert.equal(gradeAnswer(pick, answer.index(0)).correct, false);
  assert.equal(gradeAnswer(pick, answer.index(7)).correct, false);
});

test('preposition_choice, sentence_order, error_spotting', () => {
  const pc = ex({ id: 'pc', type: 'preposition_choice', sentenceWithBlank: 'The cat is ___ the box.', options: ['in', 'on', 'under'], answerIndex: 0 });
  assert.equal(gradeAnswer(pc, answer.index(0)).correct, true);
  assert.equal(gradeAnswer(pc, answer.index(2)).correctAnswer, 'in');
  const so = ex({ id: 'so', type: 'sentence_order', tokens: ['She', 'likes', 'tea', '.'], distractors: ['like'] });
  assert.equal(gradeAnswer(so, answer.tiles(['She', 'likes', 'tea', '.'])).correct, true);
  assert.equal(gradeAnswer(so, answer.tiles(['She', 'tea', 'likes'])).correct, false);
  assert.equal(gradeAnswer(so, answer.tiles(['She', 'like', 'tea'])).correct, false);
  const es = ex({ id: 'es', type: 'error_spotting', tokens: ['She', 'go', 'to', 'school'], errorIndex: 1, correction: 'goes', explanation: 'With she, add -es.' });
  const ok = gradeAnswer(es, answer.index(1));
  assert.ok(ok.correct);
  const no = gradeAnswer(es, answer.index(3));
  assert.equal(no.correct, false);
  assert.equal(no.correctAnswer, 'goes');
  assert.match(no.feedback, /go/);
  assert.equal(gradeAnswer(es, answer.index(99)).correct, false);
});

test('reading / listening comprehension: per-question partial credit, correct at >= 60%', () => {
  const qs = [0, 1, 2, 3, 4].map((i) => ({ prompt: `q${i}`, options: ['a', 'b', 'c'], answerIndex: i % 3, explanation: `why ${i}` }));
  const rc = ex({ id: 'rc', type: 'reading_comprehension', title: 't', passage: 'p', questions: qs });
  const lc = ex({ id: 'lc', type: 'listening_comprehension', script: [{ text: 'hi' }], questions: qs, transcriptAfter: true });
  const perfect = qs.map((q) => q.answerIndex);
  assert.ok(gradeAnswer(rc, answer.picks(perfect)).correct);
  const three = gradeAnswer(rc, answer.picks([0, 1, 2, 1, 0]));
  assert.equal(three.score, 0.6);
  assert.equal(three.correct, true);
  assert.deepEqual(three.detail?.perItem, [true, true, true, false, false]);
  const two = gradeAnswer(lc, answer.picks([0, 1, 0, 1, 0]));
  assert.equal(two.score, 0.4);
  assert.equal(two.correct, false);
  assert.match(two.feedback, /2 of 5/);
  assert.equal(gradeAnswer(lc, answer.picks([0, 1])).correct, false);
  assert.equal(gradeAnswer(lc, answer.picks([0, 1])).score, 0);
});

test('dictation: exact, accepted alternatives, one typo is near-correct, partial credit otherwise', () => {
  const d = ex({ id: 'd', type: 'dictation', audioText: "I can't come on Friday.", acceptedAnswers: ["I can't come on Friday.", 'I cannot come on Friday.'] });
  assert.ok(gradeAnswer(d, answer.text('i cannot come on friday')).correct);
  assert.ok(gradeAnswer(d, answer.text("I can't come on Friday")).correct);
  const near = gradeAnswer(d, answer.text('I cannot come on Fridey'));
  assert.ok(near.correct && near.near);
  const part = gradeAnswer(d, answer.text('I come on Friday'));
  assert.equal(part.correct, false);
  assert.ok(part.score! > 0.3 && part.score! < 0.8, String(part.score));
  assert.equal(gradeAnswer(d, answer.text('banana')).score, 0);
});

test('guided_writing / essay: gradeAnswer returns pending, empty text is rejected', () => {
  const gw = ex({ id: 'gw', type: 'guided_writing', prompt: 'p', starters: ['I like'], minWords: 5, maxWords: 50, modelAnswer: 'm', checklist: ['c'] });
  const r = gradeAnswer(gw, answer.writing('I like tea very much.'));
  assert.equal(r.pending, true);
  assert.equal(gradeAnswer(gw, answer.writing('   ')).pending, undefined);
  assert.equal(gradeAnswer(gw, answer.text('x')).correct, false);
  assert.equal(isAutoGradable(gw), false);
});

test('auto-gradable set excludes teaching, speaking and writing', () => {
  for (const t of ['grammar_note', 'speak_word', 'speak_sentence', 'guided_writing', 'essay'] as const) assert.ok(!AUTO_GRADABLE_TYPES.includes(t), t);
  for (const t of ['multiple_choice', 'reading_comprehension', 'dictation', 'synonym_match', 'letter_trace'] as const) assert.ok(AUTO_GRADABLE_TYPES.includes(t), t);
  assert.equal(AUTO_GRADABLE_TYPES.length, EXERCISE_TYPES.length - 5);
  assert.equal(isAutoGradable(ex({ id: 'pl', type: 'phonics_sound', grapheme: 's', mode: 'learn' })), false);
});

test('every exercise type: a correct answer passes and a wrong answer does not (where one exists)', () => {
  const samples: Exercise[] = [
    ex({ id: '1', type: 'multiple_choice', prompt: 'p', options: ['a', 'b'], answerIndex: 0 }),
    ex({ id: '2', type: 'preposition_choice', sentenceWithBlank: 'x ___', options: ['in', 'on'], answerIndex: 1 }),
    ex({ id: '3', type: 'phonics_sound', grapheme: 'a', mode: 'pick', options: ['a', 'b'], answerIndex: 0 }),
    ex({ id: '4', type: 'error_spotting', tokens: ['a', 'b'], errorIndex: 0, correction: 'c', explanation: 'e' }),
    ex({ id: '5', type: 'synonym_match', pairs: [['a', 'b'], ['c', 'd'], ['e', 'f']] }),
    ex({ id: '6', type: 'sentence_order', tokens: ['a', 'b'] }),
    ex({ id: '7', type: 'spell_word', word: 'cat', imageId: 'cat', letters: [] }),
    ex({ id: '8', type: 'tense_transform', sentence: 's', from: 'present_simple', to: 'past_simple', instruction: 'i', acceptedAnswers: ['x y'] }),
    ex({ id: '9', type: 'reading_comprehension', title: 't', passage: 'p', questions: [{ prompt: 'q', options: ['a', 'b'], answerIndex: 1 }] }),
    ex({ id: '10', type: 'letter_trace', letter: 'S', strokes: ['M 0 0'], word: 'sun', imageId: 'sun' }),
    ex({ id: '11', type: 'speak_word', target: 'hello' }),
  ];
  for (const s of samples) {
    assert.equal(gradeAnswer(s, correctAnswer(s)).correct, true, s.type);
    assert.equal(gradeAnswer(s, wrongAnswer(s)).correct, false, s.type);
  }
});

// ---------------------------------------------------------------- v2: session

const mcL = (n: number): Lesson => ({
  id: 'ML', title: 'ML', objectives: ['o'], skill: 'grammar', kind: 'practice', estMinutes: 2,
  exercises: Array.from({ length: n }, (_, i) => ({ id: `m${i}`, type: 'multiple_choice' as const, prompt: 'p', options: ['a', 'b'], answerIndex: 0 })),
});

test('session v2: partial scores feed accuracy and xp', () => {
  const l: Lesson = {
    ...mcL(0),
    exercises: [
      ex({ id: 'm', type: 'multiple_choice', prompt: 'p', options: ['a', 'b'], answerIndex: 0 }),
      ex({ id: 'rc', type: 'reading_comprehension', title: 't', passage: 'p', questions: [0, 1, 2, 3, 4].map(() => ({ prompt: 'q', options: ['a', 'b'], answerIndex: 0 })) }),
    ],
  };
  let s = startSession(l);
  s = sessionReducer(s, { type: 'answer', answer: answer.index(0) });
  s = sessionReducer(s, { type: 'next' });
  s = sessionReducer(s, { type: 'answer', answer: answer.picks([0, 0, 0, 1, 1]) }); // 3/5 = 0.6: counts as correct
  assert.equal(s.status === 'active' && s.lastResult?.score, 0.6);
  s = sessionReducer(s, { type: 'next' });
  assert.equal(s.status, 'finished');
  if (s.status === 'finished') {
    assert.equal(s.summary.total, 2);
    assert.equal(s.summary.correct, 2);
    assert.ok(Math.abs(s.summary.accuracy - 0.8) < 1e-9);
    assert.equal(s.summary.stars, 2);
    assert.equal(s.summary.xp, 16 + 10); // round(10*1) + round(10*0.6) + perfect bonus (all correct)
    assert.equal(s.summary.entries![1]!.score, 0.6);
  }
});

test('session v2: selfAssessed speech counts as correct and is flagged; unscored phonics learn does not count', () => {
  const l: Lesson = {
    ...mcL(0),
    exercises: [ex({ id: 'pl', type: 'phonics_sound', grapheme: 's', mode: 'learn' }), ex({ id: 'sp', type: 'speak_word', target: 'sun' })],
  };
  let s = startSession(l, { ctx: { track: 'kids' } });
  s = sessionReducer(s, { type: 'answer', answer: answer.ack() });
  s = sessionReducer(s, { type: 'next' });
  s = sessionReducer(s, { type: 'answer', answer: answer.speech([], true) });
  s = sessionReducer(s, { type: 'next' });
  assert.equal(s.status, 'finished');
  if (s.status === 'finished') {
    assert.equal(s.summary.total, 1);
    assert.equal(s.summary.correct, 1);
    assert.equal(s.summary.entries!.find((e) => e.exerciseId === 'sp')!.selfAssessed, true);
    assert.equal(s.summary.entries!.find((e) => e.exerciseId === 'pl')!.scored, false);
  }
});

test('session v2: speech is graded with the language and track of the context', () => {
  const l: Lesson = { ...mcL(0), exercises: [ex({ id: 'sp', type: 'speak_sentence', target: 'the big red bus' })] };
  const run = (ctx: GradeContext) => {
    let s = startSession(l, { ctx });
    s = sessionReducer(s, { type: 'answer', answer: answer.speech(['a big wed bus']) });
    return s.status === 'active' ? s.lastResult!.correct : undefined;
  };
  assert.equal(run({ track: 'kids' }), true);
  assert.equal(run({ track: 'adult' }), false);
  assert.deepEqual(gradeContext({ targetLang: 'fr' }, 'teen'), { lang: 'fr', track: 'teen' });
});

test('session v2: exclude option skips types (counted as skipped), all-excluded finishes at once', () => {
  const l: Lesson = {
    ...mcL(0),
    exercises: [ex({ id: 'sp', type: 'speak_word', target: 'sun' }), ex({ id: 'm', type: 'multiple_choice', prompt: 'p', options: ['a', 'b'], answerIndex: 0 }), ex({ id: 'ss', type: 'speak_sentence', target: 'a b c' })],
  };
  const s = startSession(l, { exclude: ['speak_word', 'speak_sentence'] });
  assert.ok(s.status === 'active' && s.exercises.length === 1 && s.skipped === 2);
  const all = startSession(l, { exclude: ['speak_word', 'speak_sentence', 'multiple_choice'] });
  assert.equal(all.status, 'finished');
  if (all.status === 'finished') assert.equal(all.summary.skipped, 3);
});

test('session v2: quiz mode records without feedback and advances immediately', () => {
  let s = startSession(mcL(3), { mode: 'quiz' });
  assert.ok(s.status === 'active' && s.mode === 'quiz');
  s = sessionReducer(s, { type: 'answer', answer: answer.index(0) });
  assert.ok(s.status === 'active' && s.phase === 'question' && s.index === 1 && s.lastResult === undefined);
  s = sessionReducer(s, { type: 'next' }); // no-op in quiz mode
  assert.ok(s.status === 'active' && s.index === 1);
  s = sessionReducer(s, { type: 'answer', answer: answer.index(1) });
  s = sessionReducer(s, { type: 'answer', answer: answer.index(0) });
  assert.equal(s.status, 'finished');
  if (s.status === 'finished') {
    assert.equal(s.mode, 'quiz');
    assert.equal(s.summary.correct, 2);
    assert.deepEqual(s.summary.mistakes, ['m1']);
  }
});

test('session v2: answerGraded is ignored outside the pending phase; sessionProgress counts answered items', () => {
  const s = startSession(mcL(2));
  assert.equal(sessionReducer(s, { type: 'answerGraded', result: { correct: true, feedback: 'x' } }), s);
  assert.equal(sessionProgress(s), 0);
  const a = sessionReducer(s, { type: 'answer', answer: answer.index(0) });
  assert.equal(sessionProgress(a), 0.5);
  assert.equal(scoreOf({ correct: true }), 1);
  assert.equal(scoreOf({ correct: false, score: 0.4 }), 0.4);
});

test('every carried-over lesson can be played to 3 stars with correct answers (also with the exclude option)', () => {
  for (const id of ['en-kids', 'en-adult']) {
    for (const l of flat2(getCourse(id)!)) {
      let s = startSession(l, { exclude: ['speak_word', 'speak_sentence'] });
      while (s.status === 'active') s = sessionReducer(settleWriting(sessionReducer(s, { type: 'answer', answer: correctAnswer(currentExercise(s)!) })), { type: 'next' });
      assert.equal(s.status === 'finished' && s.summary.stars, 3, l.id);
    }
  }
});
