import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  trackLabel, sortLearners, avatarEmoji, levelText, levelProgress, lessonsText, streakText, summarizeLearner, homeFor, showPickerAtLaunch,
  MAX_LEARNERS, canAddLearner, showFinder, filterLearners, trackCounts, splitLearners, shownText, trackSwitchPatch, switchNeedsGate, trackSwitchMessage, hasProgressIn,
} from '../src/features/profiles/logic/learners';
import { getCourse, emptyProgress, defaultPrefs, type UserProfile } from '../src/core';

const mk = (id: string, name: string, track: UserProfile['track'], createdAt: number, avatar = 'initial'): UserProfile => ({
  id, name, track, ageBand: track === 'kids' ? '4-8' : track === 'teen' ? '9-15' : '16+', courseId: track === 'kids' ? 'en-kids' : track === 'teen' ? 'en-teen' : 'en-adult', avatar, createdAt, prefs: defaultPrefs(track),
});

test('track labels', () => {
  assert.equal(trackLabel('kids'), 'Kids');
  assert.equal(trackLabel('teen'), 'Young learner');
  assert.equal(trackLabel('adult'), 'Adult');
});

test('sortLearners keeps creation order and does not mutate', () => {
  const list = [mk('b', 'Zed', 'adult', 20), mk('a', 'Amy', 'kids', 10), mk('c', 'Bob', 'teen', 20)];
  assert.deepEqual(sortLearners(list).map((p) => p.id), ['a', 'c', 'b']);
  assert.equal(list[0]!.id, 'b');
});

test('avatarEmoji', () => {
  assert.equal(avatarEmoji('🦊'), '🦊');
  assert.equal(avatarEmoji('initial'), undefined);
  assert.equal(avatarEmoji(''), undefined);
});

test('levelText and streakText', () => {
  const course = getCourse('en-adult')!;
  assert.match(levelText(course, emptyProgress()), /^[A-Z]\d /);
  assert.equal(levelText(undefined, emptyProgress()), 'Not started');
  assert.equal(streakText(0), 'No streak yet');
  assert.equal(streakText(1), '1 day streak');
  assert.equal(streakText(5), '5 day streak');
});

test('summarizeLearner', () => {
  const kid = mk('k', 'Mia', 'kids', 1, '🦊');
  const s = summarizeLearner(kid, getCourse('en-kids'), emptyProgress(), 'k', Date.now(), 0);
  assert.equal(s.trackLabel, 'Kids');
  assert.equal(s.removeNeedsGate, true);
  assert.equal(s.active, true);
  assert.equal(s.emoji, '🦊');
  assert.equal(s.streak, 0);
  assert.match(s.spoken, /Mia, Kids, learning English, level .*current learner/);
  const adult = summarizeLearner(mk('a', 'Raj', 'adult', 2), getCourse('en-adult'), emptyProgress(), 'k', Date.now(), 0);
  assert.equal(adult.removeNeedsGate, false);
  assert.equal(adult.active, false);
  assert.equal(adult.lessonsDone, 0);
  assert.equal(adult.lessonsLabel, 'No lessons yet');
  assert.equal(adult.levelDone, 0);
  assert.ok(adult.levelTotal > 0);
});

test('levelProgress and lessonsText', () => {
  const course = getCourse('en-kids')!;
  const first = course.levels.find((l) => l.status === 'available')!;
  const firstTotal = first.units.reduce((n, u) => n + u.lessons.length, 0);
  assert.deepEqual(levelProgress(course, emptyProgress()), { done: 0, total: firstTotal });
  assert.deepEqual(levelProgress(undefined, emptyProgress()), { done: 0, total: 0 });
  const p = emptyProgress();
  const two = first.units[0]!.lessons.slice(0, 2);
  for (const l of two) p.completedLessons[l.id] = { bestAccuracy: 1, stars: 3, completedAt: 1, attempts: 1 } as never;
  const lp = levelProgress(course, p);
  assert.equal(lp.total, firstTotal);
  assert.equal(lp.done, two.length);
  assert.equal(lessonsText(0), 'No lessons yet');
  assert.equal(lessonsText(1), '1 lesson done');
  assert.equal(lessonsText(7), '7 lessons done');
});

test('routes and launch picker', () => {
  assert.equal(homeFor('kids'), '/kids');
  assert.equal(homeFor('teen'), '/learn');
  assert.equal(homeFor('adult'), '/learn');
  assert.equal(showPickerAtLaunch(0), false);
  assert.equal(showPickerAtLaunch(1), false);
  assert.equal(showPickerAtLaunch(2), true);
});

// ------------------------------------------------------------------ learners page v2

test('the learner list is capped and gets a finder once it is long', () => {
  assert.equal(MAX_LEARNERS, 12);
  assert.equal(canAddLearner(11), true);
  assert.equal(canAddLearner(12), false);
  assert.equal(showFinder(5), false);
  assert.equal(showFinder(6), true);
});

test('filterLearners matches names (case and accents ignored) and tracks', () => {
  const list = [
    { name: 'Zoë', track: 'kids' as const },
    { name: 'Arjun', track: 'teen' as const },
    { name: 'Asha', track: 'adult' as const },
    { name: 'Zoya', track: 'adult' as const },
  ];
  assert.deepEqual(filterLearners(list, 'zoe', 'all').map((l) => l.name), ['Zoë']);
  assert.deepEqual(filterLearners(list, ' ZO ', 'all').map((l) => l.name), ['Zoë', 'Zoya']);
  assert.deepEqual(filterLearners(list, '', 'adult').map((l) => l.name), ['Asha', 'Zoya']);
  assert.deepEqual(filterLearners(list, 'a', 'teen').map((l) => l.name), ['Arjun']);
  assert.deepEqual(trackCounts(list), { all: 4, kids: 1, teen: 1, adult: 2 });
  assert.equal(shownText(4, 4), '4 learners');
  assert.equal(shownText(1, 1), '1 learner');
  assert.equal(shownText(2, 4), 'Showing 2 of 4');
});

test('splitLearners puts the active learner first and keeps the rest in order', () => {
  const list = [{ id: 'a', active: false }, { id: 'b', active: true }, { id: 'c', active: false }];
  const { current, others } = splitLearners(list);
  assert.equal(current!.id, 'b');
  assert.deepEqual(others.map((l) => l.id), ['a', 'c']);
  assert.equal(splitLearners([{ id: 'a', active: false }]).current, undefined);
});

test('changing track keeps the language and adds grown-up controls for kids', () => {
  const kid = { ...mk('k', 'Mia', 'kids', 1), courseId: 'hi-kids' };
  const up = trackSwitchPatch(kid, 'teen');
  assert.equal(up.track, 'teen');
  assert.equal(up.ageBand, '9-15');
  assert.equal(up.courseId, 'hi-teen', 'a Hindi learner stays on Hindi');
  assert.equal(up.parental, undefined);
  const fr = { ...mk('a', 'Sam', 'adult', 1), courseId: 'fr-adult' };
  const down = trackSwitchPatch(fr, 'kids');
  assert.equal(down.courseId, 'fr-kids');
  assert.equal(down.ageBand, '4-8');
  assert.ok(down.parental, 'moving into kids sets up grown-up controls');
  assert.deepEqual(trackSwitchPatch(fr, 'adult'), {});
  assert.equal(trackSwitchPatch(mk('e', 'Eli', 'teen', 1), 'adult').courseId, 'en-adult');
});

test('leaving the kids track needs a grown-up, and the message says what is kept', () => {
  assert.equal(switchNeedsGate('kids', 'teen'), true);
  assert.equal(switchNeedsGate('kids', 'adult'), true);
  assert.equal(switchNeedsGate('teen', 'kids'), false);
  assert.equal(switchNeedsGate('adult', 'teen'), false);
  assert.match(trackSwitchMessage('Mia', 'kids', 'teen', false), /kept/);
  assert.match(trackSwitchMessage('Mia', 'kids', 'teen', false), /first level/);
  assert.match(trackSwitchMessage('Mia', 'teen', 'kids', true), /carries on/);
});

test('hasProgressIn looks only at lessons of that course', () => {
  const p = { ...emptyProgress(), completedLessons: { 'hi-teen.t1.u1.l1': {} as never } };
  assert.equal(hasProgressIn('hi-teen', p), true);
  assert.equal(hasProgressIn('hi-kids', p), false);
  assert.equal(hasProgressIn('hi', p), false);
  assert.equal(hasProgressIn(undefined, p), false);
  assert.equal(hasProgressIn('hi-teen', undefined), false);
});

// ---------------------------------------------------------------- joining learners keeps play data

import { appReducer, initialState } from '../src/state/reducer';
import { familyLeague, localDay } from '../src/core';

test('joining two records keeps freezes, best streak, quick match bests and mistakes', () => {
  const T = Date.UTC(2026, 5, 10, 9);
  let s = { ...initialState, hydrated: true };
  s = appReducer(s, { type: 'addProfile', profile: mk('a', 'Ajaai', 'adult', T), now: T });
  s = appReducer(s, { type: 'addProfile', profile: mk('b', 'Ajaai', 'adult', T + 1), now: T + 1 });
  s = {
    ...s,
    progress: {
      ...s.progress,
      a: { ...s.progress['a']!, freezes: 1, bestStreak: 4, speedBest: { 'en-adult': 9 }, mistakes: { e1: T } },
      b: { ...s.progress['b']!, freezes: 2, bestStreak: 11, speedBest: { 'en-adult': 15, 'fr-adult': 8 }, mistakes: { e2: T + 5 } },
    },
  };
  const j = appReducer(s, { type: 'mergeProfiles', keepId: 'a', dropId: 'b', now: T + 2 });
  const p = j.progress['a']!;
  assert.equal(p.freezes, 2);
  assert.equal(p.bestStreak, 11);
  assert.deepEqual(p.speedBest, { 'en-adult': 15, 'fr-adult': 8 });
  assert.deepEqual(p.mistakes, { e1: T, e2: T + 5 });
});

test('the family league lists every learner on the phone who takes part', () => {
  const T = Date.UTC(2026, 5, 10, 9);
  const day = String(localDay(T, 0));
  const kid = { ...mk('k', 'Mia', 'kids', T), avatar: 'owl' };
  const off = { ...mk('o', 'Raj', 'adult', T), prefs: { ...defaultPrefs('adult'), familyLeague: false } };
  const p = (xp: number) => ({ ...emptyProgress(), activity: { [day]: { xp, lessons: 1, minutes: 5 } } });
  const b = familyLeague([{ profile: mk('a', 'Ajaai', 'adult', T), progress: p(40) }, { profile: kid, progress: p(70) }, { profile: off, progress: p(500) }], T, 0, 'a');
  assert.deepEqual(b.rows.map((r) => [r.name, r.rank, r.track]), [['Mia', 1, 'kids'], ['Ajaai', 2, 'adult']]);
});
