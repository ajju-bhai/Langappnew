import { test } from 'node:test';
import assert from 'node:assert/strict';
import { learnerLanguages, splitLanguages, languagesLabel, languageSwitchPatch, addLanguageNeedsGate, currentLanguage } from '../src/features/profiles/logic/languages';
import { findDuplicates, mergeNeedsGate, mergeMessage, nameKey, summarizeLearner } from '../src/features/profiles/logic/learners';
import { getCourse, flattenLessons, emptyProgress, defaultPrefs, mergeProgress, placementFor, recordPlacementResult, type UserProfile, type Progress } from '../src/core';
import { appReducer, initialState } from '../src/state/reducer';

const T0 = Date.UTC(2026, 11, 15, 9);
const DAY = 86_400_000;
const mk = (id: string, name: string, track: UserProfile['track'], courseId: string, createdAt = T0): UserProfile => ({
  id, name, track, ageBand: track === 'kids' ? '4-8' : track === 'teen' ? '9-15' : '16+', courseId, avatar: 'initial', createdAt, prefs: defaultPrefs(track),
});
const firstLesson = (courseId: string) => flattenLessons(getCourse(courseId)!)[0]!.id;
function done(p: Progress, lessonId: string, stars: 1 | 2 | 3 = 3, at = T0): Progress {
  return { ...p, completedLessons: { ...p.completedLessons, [lessonId]: { stars, accuracy: stars / 3, attempts: 1, completedAt: at } }, stars: p.stars + stars, xp: p.xp + 10 };
}

test('every track offers English, French, Hindi, Tamil, German and Japanese on one learner', () => {
  for (const track of ['kids', 'teen', 'adult'] as const) {
    const list = learnerLanguages(mk('a', 'Ajaai', track, `en-${track}`), emptyProgress());
    assert.deepEqual(list.map((l) => l.lang), ['en', 'fr', 'hi', 'ta', 'de', 'ja'], track);
    assert.deepEqual(list.map((l) => l.courseId), [`en-${track}`, `fr-${track}`, `hi-${track}`, `ta-${track}`, `de-${track}`, `ja-${track}`]);
    assert.equal(list.filter((l) => l.current).length, 1);
  }
});

test('each language keeps its own progress on the same learner', () => {
  const p = mk('a', 'Ajaai', 'adult', 'en-adult');
  let progress = done(emptyProgress(), firstLesson('hi-adult'));
  progress = done(progress, flattenLessons(getCourse("hi-adult")!)[1]!.id);
  const list = learnerLanguages(p, progress);
  const hi = list.find((l) => l.lang === 'hi')!;
  const fr = list.find((l) => l.lang === 'fr')!;
  assert.equal(hi.started, true);
  assert.equal(hi.lessonsDone, 2);
  assert.equal(fr.started, false);
  assert.equal(fr.lessonsDone, 0);
  const { learning, more } = splitLanguages(list);
  assert.deepEqual(learning.map((l) => l.lang), ['en', 'hi']);
  assert.deepEqual(more.map((l) => l.lang), ['fr', 'ta', 'de', 'ja']);
  assert.equal(languagesLabel(list), 'English · Hindi');
});

test('a level check alone counts as started in that language only', () => {
  const p = mk('a', 'Ajaai', 'teen', 'en-teen');
  const progress = recordPlacementResult(emptyProgress(), { courseId: 'fr-teen', levelCode: 'T2', score: 0.8, at: T0 });
  const list = learnerLanguages(p, progress);
  assert.equal(list.find((l) => l.lang === 'fr')!.started, true);
  assert.equal(list.find((l) => l.lang === 'hi')!.started, false);
});

test('switching language changes only the course, on the same track', () => {
  const p = mk('a', 'Ajaai', 'adult', 'en-adult');
  assert.deepEqual(languageSwitchPatch(p, 'hi'), { courseId: 'hi-adult' });
  assert.deepEqual(languageSwitchPatch(p, 'en'), {});
  assert.deepEqual(languageSwitchPatch(mk('k', 'Mia', 'kids', 'en-kids'), 'fr'), { courseId: 'fr-kids' });
  assert.equal(currentLanguage({ courseId: 'hi-teen' }), 'hi');
});

test('a child adding a brand-new language needs a grown-up, moving between known ones does not', () => {
  assert.equal(addLanguageNeedsGate('kids', { started: false, current: false }), true);
  assert.equal(addLanguageNeedsGate('kids', { started: true, current: false }), false);
  assert.equal(addLanguageNeedsGate('kids', { started: false, current: true }), false);
  assert.equal(addLanguageNeedsGate('adult', { started: false, current: false }), false);
});

test('the learner card lists languages with the current one first', () => {
  const p = mk('a', 'Ajaai', 'adult', 'hi-adult');
  const progress = done(emptyProgress(), firstLesson('en-adult'));
  const s = summarizeLearner(p, getCourse('hi-adult'), progress, 'a', T0, 0);
  assert.equal(s.languageCount, 2);
  assert.equal(s.languages[0]!.lang, 'hi');
  assert.equal(s.languages[0]!.current, true);
  assert.match(s.languagesLabel, /Hindi/);
  assert.match(s.languagesLabel, /English/);
});

test('same name twice is found as one person, keeping the current learner', () => {
  assert.equal(nameKey('  Zoë  Lee '), 'zoe lee');
  const list = [mk('a', 'Ajaai', 'adult', 'en-adult', T0), mk('b', 'ajaai ', 'adult', 'hi-adult', T0 + 1), mk('c', 'Mia', 'kids', 'en-kids', T0 + 2), mk('d', 'AJAAI', 'teen', 'fr-teen', T0 + 3)];
  assert.deepEqual(findDuplicates(list, null), [{ name: 'Ajaai', keepId: 'a', dropIds: ['b', 'd'] }]);
  assert.deepEqual(findDuplicates(list, 'b'), [{ name: 'ajaai ', keepId: 'b', dropIds: ['a', 'd'] }]);
  assert.deepEqual(findDuplicates(list.slice(2), null), []);
});

test('joining away a child record takes a grown-up, and the message says nothing is lost', () => {
  assert.equal(mergeNeedsGate([{ track: 'kids' }]), true);
  assert.equal(mergeNeedsGate([{ track: 'adult' }, { track: 'teen' }]), false);
  const m = mergeMessage({ name: 'Ajaai', track: 'adult' }, [{ track: 'adult' }], ['English', 'Hindi']);
  assert.match(m, /2 records become one learner learning English and Hindi/);
  assert.match(m, /Every lesson, star and level check is kept/);
  assert.doesNotMatch(m, /stays on/);
  assert.match(mergeMessage({ name: 'Ajaai', track: 'adult' }, [{ track: 'teen' }], ['English', 'French', 'Hindi']), /English, French and Hindi.*Ajaai stays on Adult/);
});

test('mergeProgress keeps best lessons, adds xp, joins placements and keeps the later streak', () => {
  const en = firstLesson('en-adult');
  const hi = firstLesson('hi-adult');
  let a = done(emptyProgress(), en, 2, T0);
  a = { ...a, streak: { count: 3, lastDayUTC: 100 }, stickers: ['s1'], wordsKnown: ['cat'] };
  a = recordPlacementResult(a, { courseId: 'en-adult', levelCode: 'A2', score: 0.9, at: T0 });
  let b = done(emptyProgress(), en, 3, T0 + DAY);
  b = done(b, hi, 1, T0 + DAY);
  b = { ...b, streak: { count: 5, lastDayUTC: 101 }, stickers: ['s1', 's2'], wordsKnown: ['नमस्ते'] };
  b = recordPlacementResult(b, { courseId: 'hi-adult', levelCode: 'H2', score: 0.7, at: T0 + DAY });
  const m = mergeProgress(a, b);
  assert.equal(m.completedLessons[en]!.stars, 3);
  assert.equal(m.completedLessons[en]!.attempts, 2);
  assert.equal(m.completedLessons[hi]!.stars, 1);
  assert.equal(m.stars, 4);
  assert.equal(m.xp, a.xp + b.xp);
  assert.deepEqual(m.streak, { count: 5, lastDayUTC: 101 });
  assert.deepEqual(m.stickers.sort(), ['s1', 's2']);
  assert.equal(m.wordsKnown.length, 2);
  assert.equal(placementFor(m, 'en-adult')!.levelCode, 'A2');
  assert.equal(placementFor(m, 'hi-adult')!.levelCode, 'H2');
  assert.equal(placementFor(m, 'fr-adult'), undefined);
});

test('placements are kept per language, and the older single record still reads', () => {
  let p = recordPlacementResult(emptyProgress(), { courseId: 'en-teen', levelCode: 'T3', score: 0.9, at: T0 });
  p = recordPlacementResult(p, { courseId: 'hi-teen', levelCode: 'T1', score: 0.4, at: T0 + 1 });
  assert.equal(placementFor(p, 'en-teen')!.levelCode, 'T3');
  assert.equal(placementFor(p, 'hi-teen')!.levelCode, 'T1');
  const legacy: Progress = { ...emptyProgress(), placement: { courseId: 'fr-teen', levelCode: 'T2', score: 0.8, at: T0 } };
  assert.equal(placementFor(legacy, 'fr-teen')!.levelCode, 'T2');
  assert.equal(placementFor(legacy, 'en-teen'), undefined);
});

test('the reducer joins two records into one learner without losing progress', () => {
  let s = { ...initialState, hydrated: true };
  s = appReducer(s, { type: 'addProfile', profile: mk('a', 'Ajaai', 'adult', 'en-adult'), now: T0 });
  s = appReducer(s, { type: 'addProfile', profile: mk('b', 'Ajaai', 'adult', 'hi-adult', T0 + 1), now: T0 + 1 });
  s = { ...s, progress: { ...s.progress, a: done(s.progress['a']!, firstLesson('en-adult')), b: done(s.progress['b']!, firstLesson('hi-adult')) } };
  assert.equal(s.activeProfileId, 'b');
  const j = appReducer(s, { type: 'mergeProfiles', keepId: 'a', dropId: 'b', now: T0 + 2 });
  assert.deepEqual(j.profiles.map((p) => p.id), ['a']);
  assert.equal(j.activeProfileId, 'a');
  assert.equal(j.progress['b'], undefined);
  assert.equal(Object.keys(j.progress['a']!.completedLessons).length, 2);
  assert.equal(j.outbox[j.outbox.length - 1]!.op, 'profile.merge');
  assert.equal(appReducer(j, { type: 'mergeProfiles', keepId: 'a', dropId: 'a', now: T0 }), j);
  assert.equal(appReducer(j, { type: 'mergeProfiles', keepId: 'a', dropId: 'ghost', now: T0 }), j);
});
