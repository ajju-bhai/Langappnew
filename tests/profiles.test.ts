import { test } from 'node:test';
import assert from 'node:assert/strict';
import { trackLabel, sortLearners, avatarEmoji, levelText, levelProgress, lessonsText, streakText, summarizeLearner, homeFor, showPickerAtLaunch } from '../src/features/profiles/logic/learners';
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
  assert.match(s.spoken, /Mia, Kids, level .*current learner/);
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
