import { test } from 'node:test';
import assert from 'node:assert/strict';
import { avatarChoices, cleanName, homeHref, KIDS_AVATARS, PRO_AVATARS, WHO_OPTIONS } from '../src/features/onboarding/logic/options';
import { firstPlayableLevel, lowerLevel, playableLevelCode } from '../src/features/placement/logic/levels';
import { addExtension, extraFor, parseExtension, sessionOpen, withExtension, PARENT_SESSION_MS } from '../src/features/parent/logic/limit';
import { formatMinutes, lettersMastered, recentLessons } from '../src/features/parent/logic/stats';
import { emptyProgress, getCourse, isEmojiSupported, type Course } from '../src/core';

test('every avatar is Unicode 11 or older and the lists are not trimmed', () => {
  for (const a of [...KIDS_AVATARS, ...PRO_AVATARS]) assert.ok(isEmojiSupported(a.glyph), a.glyph);
  assert.equal(avatarChoices('kids').length, KIDS_AVATARS.length);
  assert.equal(avatarChoices('adult').length, PRO_AVATARS.length);
});

test('who options cover each track once; names are cleaned', () => {
  assert.deepEqual(WHO_OPTIONS.map((o) => o.track), ['kids', 'teen', 'adult']);
  assert.equal(cleanName('  Mia   Rose  '), 'Mia Rose');
  assert.equal(cleanName('x'.repeat(40)).length, 24);
  assert.equal(homeHref('kids'), '/kids');
  assert.equal(homeHref('teen'), '/learn');
});

test('limit extension only applies on the same day to the same learner', () => {
  const ext = addExtension(null, 'p1', 100, 10);
  assert.equal(extraFor(ext, 'p1', 100), 10);
  assert.equal(extraFor(ext, 'p1', 101), 0);
  assert.equal(extraFor(ext, 'p2', 100), 0);
  assert.equal(extraFor(addExtension(ext, 'p1', 100, 20), 'p1', 100), 30);
  const parental = { allowSkip: false, allowFreeBrowse: false, dailyLimitMinutes: 20, speakingEnabled: true };
  assert.equal(withExtension(parental, 10).dailyLimitMinutes, 30);
  assert.equal(withExtension({ ...parental, dailyLimitMinutes: null }, 10).dailyLimitMinutes, null);
  assert.deepEqual(parseExtension(JSON.stringify(ext)), ext);
  assert.equal(parseExtension('nope'), null);
});

test('parent session expires', () => {
  assert.equal(sessionOpen(null, 5), false);
  assert.equal(sessionOpen(1000, 1000 + PARENT_SESSION_MS - 1), true);
  assert.equal(sessionOpen(1000, 1000 + PARENT_SESSION_MS), false);
});

test('dashboard helpers', () => {
  assert.equal(formatMinutes(0), '0 min');
  assert.equal(formatMinutes(65), '1 h 5 min');
  const kids = getCourse('en-kids') as Course;
  assert.ok(kids);
  const p = emptyProgress();
  assert.deepEqual(lettersMastered(kids, p), { mastered: 0, total: 26 });
  assert.deepEqual(recentLessons(kids, p), []);
  const first = kids.levels.flatMap((l) => l.units).flatMap((u) => u.lessons)[0];
  if (first) {
    const done = { ...p, completedLessons: { [first.id]: { stars: 3 as const, accuracy: 1, attempts: 1, completedAt: 5 }, ghost: { stars: 1 as const, accuracy: 0.5, attempts: 1, completedAt: 9 } } };
    const rows = recentLessons(kids, done);
    assert.equal(rows.length, 1);
    assert.equal(rows[0]!.id, first.id);
  }
});

test('placement level helpers stay on playable levels', () => {
  for (const id of ['en-kids', 'en-teen', 'en-adult']) {
    const course = getCourse(id) as Course;
    const first = firstPlayableLevel(course);
    assert.ok(first, id);
    assert.equal(lowerLevel(course, first!.code), undefined);
    assert.equal(playableLevelCode(course, first!.code), first!.code);
    const last = course.levels[course.levels.length - 1]!;
    const capped = playableLevelCode(course, last.code);
    assert.ok(course.levels.some((l) => l.code === capped));
  }
});
