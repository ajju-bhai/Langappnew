import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_PACKS,
  blankedExample,
  buildSpellingSession,
  checkSpellingAnswer,
  distractorLetters,
  emptyProgress,
  fillGaps,
  hasPicture,
  makeSpellingItem,
  mergeProgress,
  nextSpellingRecord,
  scriptOf,
  spellingDiff,
  spellingKey,
  spellingLetters,
  spellingOverview,
  spellingStages,
  spellingWordList,
  summarizeSpelling,
  wrongSpellings,
  defaultPrefs,
  type Course,
  type SpellingItem,
  type SpellingRecord,
  type UserProfile,
} from '../src/core';
import { appReducer, initialState } from '../src/state/reducer';
import { answerRun, isRetry, runFinished, startRun } from '../src/features/spelling/logic/run';

const COURSES: Course[] = ALL_PACKS.flatMap((p) => p.courses);
const NOW = Date.UTC(2026, 11, 15, 6);
const DAY = 86_400_000;

test('words split into the letters a learner spells with', () => {
  assert.deepEqual(spellingLetters('cat'), ['c', 'a', 't']);
  assert.deepEqual(spellingLetters('garçon'), ['g', 'a', 'r', 'ç', 'o', 'n']);
  assert.deepEqual(spellingLetters('été'), ['é', 't', 'é'], 'accents written as a separate mark join their letter');
  assert.deepEqual(spellingLetters('किताब'), ['कि', 'ता', 'ब']);
  assert.deepEqual(spellingLetters('नमस्ते'), ['न', 'म', 'स्ते'], 'a half letter joins the letter after it');
  assert.deepEqual(spellingLetters('தமிழ்'), ['த', 'மி', 'ழ்']);
  assert.deepEqual(spellingLetters('அம்மா'), ['அ', 'ம்', 'மா'], 'a Tamil letter with a pulli is its own letter');
  assert.equal(scriptOf('தமிழ்'), 'tamil');
  assert.equal(scriptOf('हिन्दी'), 'devanagari');
  assert.equal(scriptOf('Wednesday'), 'latin');
  assert.deepEqual(spellingLetters('でんしゃ'), ['で', 'ん', 'しゃ'], 'a small ゃ joins the kana before it');
  assert.deepEqual(spellingLetters('きって'), ['き', 'っ', 'て'], 'a small っ is its own tile');
  assert.deepEqual(spellingLetters('ケーキ'), ['ケ', 'ー', 'キ']);
  assert.equal(scriptOf('ねこ'), 'hiragana');
  assert.equal(scriptOf('ケーキ'), 'katakana');
});

test('spelling answers ignore case and spacing; Hindi treats the two nasal marks alike', () => {
  assert.ok(checkSpellingAnswer('Wednesday', ' wednesday ', 'en'));
  assert.ok(!checkSpellingAnswer('necessary', 'neccessary', 'en'));
  assert.ok(checkSpellingAnswer('हाँ', 'हां', 'hi'));
  assert.ok(!checkSpellingAnswer('été', 'ete', 'fr'), 'French accents are part of the spelling');
  assert.ok(!checkSpellingAnswer('பழம்', 'பலம்', 'ta'), 'the Tamil l sounds are different letters');
  assert.ok(!checkSpellingAnswer('かぎ', 'かき', 'ja'), 'the two dots are part of the spelling');
  assert.ok(!checkSpellingAnswer('おばあさん', 'おばさん', 'ja'), 'long vowels are part of the spelling');
});

test('the diff marks only the letters that were wrong', () => {
  const marks = spellingDiff('necessary', 'neccesary', 'en');
  assert.equal(marks.length, 9);
  assert.deepEqual(marks.filter((m) => m.mark === 'fix').map((m) => m.letter), ['s']);
  assert.ok(spellingDiff('தமிழ்', 'தமில்', 'ta').some((m) => m.mark === 'fix' && m.letter === 'ழ்'));
});

test('distractor letters and wrong spellings are never the right answer', () => {
  for (const w of ['cat', 'necessary', 'garçon', 'किताब', 'தமிழ்', 'பழம்', 'たまご', 'でんしゃ', 'ケーキ']) {
    const letters = new Set(spellingLetters(w).map((l) => l.toLowerCase()));
    for (const d of distractorLetters(w, 4)) assert.ok(!letters.has(d), `${d} is in ${w}`);
    const wrong = wrongSpellings(w, 3);
    assert.ok(wrong.length >= 2, `${w} has wrong spellings`);
    for (const x of wrong) assert.ok(!checkSpellingAnswer(w, x, 'xx'), `${x} should differ from ${w}`);
  }
  assert.ok(distractorLetters('cat', 4, 1, 'en').every((d) => /^[a-z]$/.test(d)), 'English boards have no accented letters');
  assert.equal(wrongSpellings('necessary', 1, ['neccessary'])[0], 'neccessary', 'real mistakes come first');
});

test('every course has spelling stages with real words, and kids words have pictures', () => {
  for (const c of COURSES) {
    const stages = spellingStages(c);
    assert.ok(stages.length >= 2, `${c.id} has spelling stages`);
    assert.ok(spellingWordList(c).length >= 40, `${c.id} has at least 40 spelling words`);
    for (const s of stages) {
      assert.ok(s.words.length >= 3, `${c.id}/${s.id} has words`);
      assert.ok(s.tip.length > 10, `${c.id}/${s.id} has a tip`);
      for (const w of s.words) {
        assert.ok(!/\s/.test(w.word.trim()), `${c.id}: "${w.word}" is one word`);
        assert.ok(spellingLetters(w.word).length >= 2, `${c.id}: "${w.word}" has letters`);
        if (c.track === 'kids') assert.ok(w.imageId && hasPicture(w.imageId), `${c.id}: "${w.word}" has a picture`);
        if (w.example) assert.ok(blankedExample(w)?.includes('_____'), `${c.id}: the example for "${w.word}" hides the word`);
      }
    }
  }
});

test('every English list word comes with a sentence that hides it', () => {
  for (const id of ['en-teen', 'en-adult']) {
    const c = COURSES.find((x) => x.id === id)!;
    for (const w of spellingWordList(c)) {
      const b = blankedExample(w);
      assert.ok(b, `${w.word} has a blanked example`);
      assert.ok(!b!.toLowerCase().split(/[^a-z']+/).includes(w.word.toLowerCase()), `${w.word} is hidden in "${b}"`);
    }
  }
});

function solve(item: SpellingItem): string {
  if (item.mode === 'choose') return item.options!.find((o) => o === item.word.word)!;
  if (item.mode === 'gaps') return fillGaps(item, item.gaps!.map((i) => item.letters[i]!));
  if (item.mode === 'tiles') {
    const pool = [...item.tiles!];
    const out: string[] = [];
    for (const l of item.letters) {
      const want = scriptOf(item.word.word) === 'latin' ? l.toLowerCase() : l;
      const at = pool.indexOf(want);
      assert.ok(at >= 0, `the board for ${item.word.word} has ${want}`);
      out.push(pool.splice(at, 1)[0]!);
    }
    return out.join('');
  }
  return item.word.word;
}

test('every question in every course can be answered right', () => {
  for (const c of COURSES) {
    const words = spellingWordList(c);
    for (const mode of ['tiles', 'choose', 'gaps', 'typed'] as const) {
      for (const w of words) {
        const item = makeSpellingItem(w, c.targetLang, c.track, mode, undefined, 7);
        if (item.mode === 'choose') {
          assert.ok(item.options!.includes(w.word), `${c.id}: options for ${w.word}`);
          assert.equal(new Set(item.options).size, item.options!.length, `${c.id}: options for ${w.word} are different`);
        }
        if (item.mode === 'gaps') item.gaps!.forEach((pos, k) => assert.ok(item.gapOptions![k]!.some((o) => checkSpellingAnswer(item.letters[pos]!, o, c.targetLang)), `${c.id}: gap ${pos} of ${w.word}`));
        assert.ok(checkSpellingAnswer(w.word, solve(item), c.targetLang), `${c.id}: ${mode} ${w.word}`);
      }
    }
  }
});

test('Leitner boxes: right first time moves up, a miss comes back in minutes, a fixed miss tomorrow', () => {
  let r = nextSpellingRecord(undefined, true, true, NOW);
  assert.equal(r.box, 1);
  assert.equal(r.due, NOW + DAY);
  r = nextSpellingRecord(r, true, true, NOW);
  assert.equal(r.box, 2);
  assert.equal(r.due, NOW + 3 * DAY);
  const missed = nextSpellingRecord(r, false, false, NOW);
  assert.equal(missed.box, 0);
  assert.ok(missed.due - NOW <= 15 * 60_000);
  const fixed = nextSpellingRecord(r, false, true, NOW);
  assert.equal(fixed.box, 1);
  assert.equal(fixed.missed, 1);
  let top: SpellingRecord | undefined;
  for (let i = 0; i < 10; i++) top = nextSpellingRecord(top, true, true, NOW);
  assert.equal(top!.box, 5);
});

test('a session puts missed words first and never repeats a word', () => {
  const c = COURSES.find((x) => x.id === 'en-teen')!;
  const words = spellingWordList(c);
  const missedWord = words[20]!;
  const records: Record<string, SpellingRecord> = { [spellingKey('en', missedWord.word)]: { box: 0, due: NOW - 1, seen: 1, right: 0, missed: 1, last: NOW - DAY } };
  const items = buildSpellingSession(words, records, { lang: 'en', track: 'teen', now: NOW, seed: 3 });
  assert.equal(items.length, 10);
  assert.equal(items[0]!.word.word, missedWord.word);
  assert.ok(items[0]!.review);
  assert.equal(new Set(items.map((i) => i.key)).size, items.length);
  const review = buildSpellingSession(words, records, { lang: 'en', track: 'teen', now: NOW, reviewOnly: true });
  assert.deepEqual(review.map((i) => i.word.word), [missedWord.word]);
  const kids = buildSpellingSession(spellingWordList(COURSES.find((x) => x.id === 'en-kids')!), {}, { lang: 'en', track: 'kids', now: NOW });
  assert.equal(kids.length, 6);
  assert.ok(kids.every((i) => i.mode === 'tiles'), 'new kids words are built from letter tiles');
  const o = spellingOverview(words, 'en', records, NOW);
  assert.equal(o.learning, 1);
  assert.equal(o.due, 1);
});

test('a missed word is asked again at the end, and the summary scores the first tries', () => {
  const c = COURSES.find((x) => x.id === 'en-teen')!;
  const items = buildSpellingSession(spellingWordList(c), {}, { lang: 'en', track: 'teen', now: NOW, size: 3 });
  let run = startRun(items);
  run = answerRun(run, true, 'en', 'teen');
  run = answerRun(run, false, 'en', 'teen');
  run = answerRun(run, true, 'en', 'teen');
  assert.equal(run.queue.length, 4);
  assert.ok(isRetry(run));
  assert.equal(run.queue[3]!.mode, 'typed');
  assert.ok(!runFinished(run));
  run = answerRun(run, true, 'en', 'teen');
  assert.ok(runFinished(run));
  const s = summarizeSpelling(run.results);
  assert.equal(s.total, 3);
  assert.equal(s.firstTry, 2);
  assert.equal(s.solved, 3);
  assert.equal(s.stars, 1);
  assert.equal(s.bestRun, 1);
  assert.equal(summarizeSpelling(run.results.map((r) => ({ ...r, firstTry: true }))).stars, 3);
});

test('saving a session updates word records, xp and the streak, and joining learners keeps both', () => {
  const T0 = Date.UTC(2026, 0, 1, 12);
  const prof: UserProfile = { id: 'p1', name: 'Kavya', track: 'teen', ageBand: '9-15', courseId: 'en-teen', avatar: 'owl', createdAt: T0, prefs: defaultPrefs('teen') };
  let s = appReducer({ ...initialState, hydrated: true }, { type: 'addProfile', profile: prof, now: T0 });
  const results = [
    { key: 'en:because', firstTry: true, solved: true },
    { key: 'en:separate', firstTry: false, solved: true },
  ];
  const summary = summarizeSpelling(results);
  s = appReducer(s, { type: 'recordSpelling', profileId: 'p1', lang: 'en', results, summary, now: T0, tzOffsetMinutes: 330 });
  const p = s.progress['p1']!;
  assert.equal(p.spelling?.['en:because']?.box, 1);
  assert.equal(p.spelling?.['en:separate']?.box, 1);
  assert.equal(p.spellingSessions, 1);
  assert.equal(p.xp, summary.xp);
  assert.equal(p.streak.count, 1);
  assert.equal(s.outbox.at(-1)?.op, 'progress.spelling');
  const other = { ...emptyProgress(), spelling: { 'en:because': { box: 3, due: T0, seen: 4, right: 4, missed: 0, last: T0 + 1 } }, spellingSessions: 2 };
  const joined = mergeProgress(p, other);
  assert.equal(joined.spelling?.['en:because']?.box, 3, 'the newer record wins');
  assert.equal(joined.spelling?.['en:because']?.seen, 5);
  assert.ok(joined.spelling?.['en:separate']);
  assert.equal(joined.spellingSessions, 3);
  assert.equal(mergeProgress(emptyProgress(), emptyProgress()).spelling, undefined);
});
