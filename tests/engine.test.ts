import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  answer, gradeAnswer, normalizeText, levenshtein, sessionReducer, initialSession, currentExercise,
  type Exercise, type Lesson, type SessionState, getCourse, flattenLessons, gradeConversationChoice,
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
  id: 'L', title: 'L',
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
    assert.deepEqual({ ...end.summary }, { total: 2, correct: 2, accuracy: 1, xp: 30, stars: 3, skipped: 1, mistakes: [] });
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

test('every bundled lesson can be played perfectly with correct answers', () => {
  for (const id of ['en-kids', 'en-adult', 'es-adult']) {
    for (const l of flattenLessons(getCourse(id)!)) {
      let s = sessionReducer(initialSession, { type: 'start', lesson: l });
      while (s.status === 'active') {
        const e = currentExercise(s)!;
        let a;
        switch (e.type) {
          case 'letter_trace': a = answer.trace(1); break;
          case 'picture_match': case 'listen_tap': case 'sound_discrimination': case 'multiple_choice': a = answer.index(e.answerIndex); break;
          case 'translate_tiles': a = answer.tiles(e.answer); break;
          case 'cloze': a = answer.text(e.answer); break;
          case 'type_answer': a = answer.text(e.acceptedAnswers[0]!); break;
          case 'conversation_scenario': a = answer.picks(e.turns.filter((t) => t.choices).map((t) => t.choices!.findIndex((c) => c.correct))); break;
          case 'grammar_note': a = answer.ack(); break;
        }
        s = sessionReducer(s, { type: 'answer', answer: a });
        if (s.status === 'active' && !s.lastResult!.correct) assert.fail(`${e.id}: ${s.lastResult!.feedback}`);
        s = sessionReducer(s, { type: 'next' });
      }
      assert.equal(s.status, 'finished');
      if (s.status === 'finished') assert.equal(s.summary.stars, 3, l.id);
    }
  }
});
