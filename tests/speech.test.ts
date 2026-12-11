import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scorePronunciation, metaphone, phoneticKey, soundsAlike, pronunciationHint, gradeAnswer, answer, PRONUNCIATION_THRESHOLDS, type AgeTrack } from '../src/core';

interface Case {
  name: string;
  target: string;
  heard: string[];
  pass: boolean;
  track?: AgeTrack;
  acceptAlso?: string[];
  minScore?: number;
  min?: number; // score >= min
  max?: number; // score <= max
}

const CASES: Case[] = [
  // exact / formatting
  { name: 'exact sentence', target: 'I would like a coffee', heard: ['I would like a coffee'], pass: true, min: 1 },
  { name: 'case and punctuation ignored', target: 'Hello, World!', heard: ['hello world'], pass: true, min: 1 },
  { name: 'first alternative wrong, second right', target: 'Where is the station', heard: ['wear is the stage in', 'where is the station'], pass: true, min: 1 },
  // numerals
  { name: 'numeral 5 vs five', target: 'I have five apples', heard: ['I have 5 apples'], pass: true, min: 1 },
  { name: 'numeral 21', target: 'twenty one', heard: ['21'], pass: true, min: 1 },
  { name: 'numeral 100', target: 'one hundred', heard: ['100'], pass: true, min: 1 },
  { name: 'target written as numeral', target: 'Room 12', heard: ['room twelve'], pass: true, min: 1 },
  // contractions
  { name: "I'm vs I am", target: "I'm happy to see you", heard: ['I am happy to see you'], pass: true, min: 1 },
  { name: "don't vs do not", target: "Don't go", heard: ['do not go'], pass: true, min: 1 },
  { name: "it's vs it is", target: 'It is raining', heard: ["it's raining"], pass: true, min: 1 },
  // phonetic matches
  { name: 'night/knight', target: 'night', heard: ['knight'], pass: true },
  { name: 'there/their', target: 'their', heard: ['there'], pass: true },
  { name: 'phone/fone', target: 'phone', heard: ['fone'], pass: true },
  { name: 'tea/tee', target: 'tea', heard: ['tee'], pass: true },
  { name: 'sentence with homophone', target: 'I write a letter', heard: ['I right a letter'], pass: true },
  // near misses that should fail (single words use phonetic key only)
  { name: 'three/tree fails', target: 'three', heard: ['tree'], pass: false },
  { name: 'ship/sheep fails', target: 'ship', heard: ['sheep'], pass: false },
  { name: 'very/berry fails', target: 'very', heard: ['berry'], pass: false },
  { name: 'completely different word', target: 'banana', heard: ['window'], pass: false, max: 0.5 },
  { name: 'empty alternatives', target: 'hello', heard: [], pass: false, max: 0 },
  { name: 'blank alternatives', target: 'hello', heard: ['', '  '], pass: false, max: 0 },
  // single word with extra words: still accepted
  { name: 'single word inside a phrase', target: 'cat', heard: ['the cat'], pass: true },
  // letters / acceptAlso
  { name: 'letter name em', target: 'm', heard: ['em'], pass: true, acceptAlso: ['m', 'em', 'mmm', 'moon'], track: 'kids' },
  { name: 'letter sound mmm', target: 'm', heard: ['mmm'], pass: true, acceptAlso: ['m', 'em', 'mmm', 'moon'], track: 'kids' },
  { name: 'letter anchor word moon', target: 'm', heard: ['moon'], pass: true, acceptAlso: ['m', 'em', 'mmm', 'moon'], track: 'kids' },
  { name: 'wrong letter fails', target: 'm', heard: ['n'], pass: false, acceptAlso: ['m', 'em', 'mmm', 'moon'], track: 'kids' },
  { name: 'unrelated word for a letter fails', target: 's', heard: ['yes'], pass: false, acceptAlso: ['s', 'ess', 'sss', 'sun'], track: 'kids' },
  { name: 'acceptAlso multi-word phrase', target: 'good morning', heard: ['morning'], pass: true, acceptAlso: ['morning'] },
  // sentences: one wrong word among many passes, two wrong words fail for adults
  { name: 'one slip in a long sentence passes', target: 'I would like a coffee please', heard: ['I would like a copy please'], pass: true },
  { name: 'many wrong words fail', target: 'good morning everyone', heard: ['bad evening'], pass: false, max: 0.5 },
  { name: 'half the sentence missing', target: 'could I have the bill please', heard: ['could I have'], pass: false, track: 'adult' },
  // thresholds per track
  { name: 'kids pass a sentence adults fail', target: 'the big red bus', heard: ['a big wed bus'], pass: true, track: 'kids' },
  { name: 'adults fail the same sentence', target: 'the big red bus', heard: ['a big wed bus'], pass: false, track: 'adult' },
  { name: 'explicit minScore raises the bar', target: 'I see a big dog', heard: ['I see a pig dog'], pass: false, minScore: 0.99 },
  { name: 'explicit minScore lowers the bar', target: 'good morning everyone', heard: ['good evening'], pass: true, minScore: 0.3 },
  // extra words reduce the score
  { name: 'extra words reduce score but can still pass', target: 'open the door', heard: ['open the the door'], pass: true, max: 0.99 },
];

for (const c of CASES) {
  test(`speech score: ${c.name}`, () => {
    const r = scorePronunciation(c.target, c.heard, { track: c.track ?? 'adult', acceptAlso: c.acceptAlso, minScore: c.minScore });
    assert.equal(r.passed, c.pass, `score ${r.score} best "${r.best}"`);
    if (c.min !== undefined) assert.ok(r.score >= c.min, `score ${r.score} < ${c.min}`);
    if (c.max !== undefined) assert.ok(r.score <= c.max, `score ${r.score} > ${c.max}`);
    assert.ok(r.score >= 0 && r.score <= 1);
  });
}

test('speech score: table has at least 25 cases', () => {
  assert.ok(CASES.length >= 25);
});

test('speech score: per-word statuses (ok / close / missed / extra)', () => {
  const r = scorePronunciation('a big red bus', ['a big bus']);
  assert.deepEqual(r.words.map((w) => [w.target, w.status]), [['a', 'ok'], ['big', 'ok'], ['red', 'missed'], ['bus', 'ok']]);
  const e = scorePronunciation('a big bus', ['a big red old bus']);
  assert.deepEqual(e.words.filter((w) => w.status === 'extra').map((w) => w.heard), ['red', 'old']);
  const c = scorePronunciation('I like cheese', ['I like cheeze']);
  assert.ok(c.words.every((w) => w.status === 'ok'));
  const close = scorePronunciation('the weather is nice', ['the wether is nice']);
  assert.equal(close.words[1]!.heard, 'wether');
  assert.ok(['ok', 'close'].includes(close.words[1]!.status));
  const miss = scorePronunciation('I like cheese', ['I like fish']);
  assert.equal(miss.words[2]!.status, 'missed');
  assert.equal(miss.words[2]!.heard, 'fish');
});

test('speech score: thresholds per track and best alternative', () => {
  assert.deepEqual(PRONUNCIATION_THRESHOLDS, { kids: 0.6, teen: 0.7, adult: 0.75 });
  const r = scorePronunciation('good morning', ['gut mourning', 'good morning'], { track: 'teen' });
  assert.equal(r.best, 'good morning');
  assert.equal(r.score, 1);
});

test('hints: kids get a phonics hint, adults get minimal-pair advice', () => {
  const kids = scorePronunciation('moon', ['soon'], { track: 'kids' });
  assert.equal(kids.passed, false);
  assert.match(kids.hint!, /^Nearly! Start with \/m\/: press your lips together/);
  const adult = scorePronunciation('three', ['tree'], { track: 'adult' });
  assert.match(adult.hint!, /We heard 'tree' for 'three': put your tongue between your teeth/);
  const teen = scorePronunciation('ship', ['sheep'], { track: 'teen' });
  assert.match(teen.hint!, /We heard 'sheep' for 'ship'/);
  const rl = scorePronunciation('right', ['light'], { track: 'adult' });
  assert.match(rl.hint!, /curl your tongue back/);
  const th = scorePronunciation('thought', ['fought'], { track: 'adult' });
  assert.match(th.hint!, /tongue between your teeth/);
  assert.equal(scorePronunciation('cat', ['cat']).hint, undefined);
  const digraph = pronunciationHint([{ target: 'shop', heard: 'sop', status: 'close' }], { track: 'kids' });
  assert.match(digraph!, /Start with \/sh\//);
  assert.match(pronunciationHint([{ target: 'banana', heard: 'nana', status: 'missed' }], { track: 'adult' })!, /Start with \/b\//);
  assert.equal(pronunciationHint([{ target: 'a', status: 'ok' }]), undefined);
});

test('phonetic keys (simplified Metaphone)', () => {
  assert.equal(metaphone('knight'), metaphone('night'));
  assert.equal(metaphone('phone'), 'FN');
  assert.equal(metaphone('their'), metaphone('there'));
  assert.equal(metaphone('three'), '0R');
  assert.notEqual(metaphone('three'), metaphone('tree'));
  assert.equal(metaphone('ship'), 'XP');
  assert.equal(metaphone('chair'), 'XR');
  assert.equal(metaphone('write'), metaphone('right'));
  assert.equal(metaphone(''), '');
  assert.equal(phoneticKey('Knight!', 'en'), 'NT');
  assert.ok(soundsAlike('bear', 'bare'));
  assert.ok(!soundsAlike('cat', 'dog'));
});

test('grading speak_word / speak_sentence through the engine: pass, fail with hint, self-assessed, wrong answer shape', () => {
  const sw = { id: 's', type: 'speak_word' as const, target: 'moon', acceptAlso: ['mun'] };
  const ok = gradeAnswer(sw, answer.speech(['moon']), { track: 'kids' });
  assert.ok(ok.correct && ok.score === 1);
  assert.ok(ok.detail?.pronunciation?.passed);
  const viaAlt = gradeAnswer(sw, answer.speech(['mun']), { track: 'kids' });
  assert.ok(viaAlt.correct);
  const no = gradeAnswer(sw, answer.speech(['soon']), { track: 'kids' });
  assert.equal(no.correct, false);
  assert.equal(no.correctAnswer, 'moon');
  assert.match(no.feedback, /Nearly!/);
  const self = gradeAnswer(sw, answer.speech([], true));
  assert.ok(self.correct && self.detail?.selfAssessed);
  assert.equal(gradeAnswer(sw, answer.text('moon')).correct, false);
  const ss = { id: 'ss', type: 'speak_sentence' as const, target: 'How much is this?', minScore: 0.8 };
  assert.ok(gradeAnswer(ss, answer.speech(['how much is this'])).correct);
  assert.equal(gradeAnswer(ss, answer.speech(['how many is that'])).correct, false);
});

test('hints: nothing heard gives no hint; sentences never get letter-sound hints; pronoun I is correct', () => {
  const none = scorePronunciation('I am from Chennai. I am an engineer.', [], { track: 'adult' });
  assert.equal(none.hint, undefined);
  assert.equal(scorePronunciation('moon', [], { track: 'kids' }).hint, undefined);
  assert.equal(scorePronunciation('moon', ['   '], { track: 'kids' }).hint, undefined);
  const sentence = scorePronunciation('I am from Chennai. I am an engineer.', ['he am from chennai I am an engineer'], { track: 'adult' });
  assert.doesNotMatch(sentence.hint ?? '', /Start with/);
  assert.doesNotMatch(sentence.hint ?? '', /insect/);
  const pron = pronunciationHint([{ target: 'I', heard: 'a', status: 'close' }, { target: 'am', heard: 'am', status: 'ok' }], { track: 'adult' });
  assert.match(pron!, /eye/);
  const notHeard = pronunciationHint([{ target: 'am', status: 'missed' }, { target: 'from', heard: 'from', status: 'ok' }], { track: 'adult' });
  assert.equal(notHeard, undefined);
  const kidsSentence = pronunciationHint([{ target: 'big', heard: 'pig', status: 'close' }, { target: 'dog', heard: 'dog', status: 'ok' }], { track: 'kids' });
  assert.doesNotMatch(kidsSentence ?? '', /Start with/);
  const adultWord = pronunciationHint([{ target: 'moon', heard: 'soon', status: 'close' }], { track: 'adult' });
  assert.match(adultWord!, /Start with \/m\//);
});
