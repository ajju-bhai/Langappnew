import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyProgress, flattenUnits, getCourse, lessonAccess, lessonAccessInfo, testOutAvailability, unlockedFlags, isUnitUnlockedInCourse, defaultPrefs, type UserProfile } from '../src/core';
import { appReducer, initialState, toPersisted } from '../src/state/reducer';
import { migrateState } from '../src/state/migrate';
import { buildLessonViews, buildUnitCards } from '../src/features/learn/logic/course';
import { practiceLessons } from '../src/features/learn/logic/practice';
import { levelPickerOptions, panelCourses, pickProfileOfTrack, testProfileFields, TESTER_TRACKS } from '../src/features/tester/logic/panel';
import { makeCourse } from './fixtures/courses';

const course = makeCourse();
const fresh = emptyProgress();
const T = { testerMode: true };
const lessonIds = (unitIdx: number) => flattenUnits(course)[unitIdx]!.lessons.map((l) => l.id);
const profile = (track: 'kids' | 'teen' | 'adult') => ({ track, parental: track === 'kids' ? { allowSkip: false, allowFreeBrowse: false, dailyLimitMinutes: null, speakingEnabled: true } : undefined });

test('tester mode: every playable unit is unlocked, coming_soon stays closed', () => {
  const normal = unlockedFlags(course, fresh);
  assert.equal(normal.filter(Boolean).length, 1);
  const flags = unlockedFlags(course, fresh, T);
  const units = flattenUnits(course);
  assert.equal(flags.length, units.length);
  assert.ok(flags.every(Boolean), 'all fixture units are playable');
  assert.equal(isUnitUnlockedInCourse(course, units[5]!.id, fresh, T), true);
  assert.equal(isUnitUnlockedInCourse(course, units[5]!.id, fresh), false);
  const soon = makeCourse();
  soon.levels[1]!.status = 'coming_soon';
  const sf = unlockedFlags(soon, fresh, T);
  assert.equal(sf[0], true);
  assert.equal(sf[2], false, 'unit of a coming_soon level stays closed');
  assert.equal(sf[3], false);
  assert.equal(sf[4], true, 'level after the coming_soon one opens');
});

test('tester mode: lessonAccess is open for every track, ignoring parental limits', () => {
  const later = lessonIds(4)[0]!;
  for (const track of ['kids', 'teen', 'adult'] as const) {
    assert.equal(lessonAccess(course, later, fresh, profile(track), T), 'open', track);
  }
  assert.equal(lessonAccess(course, later, fresh, profile('kids')), 'blocked');
  assert.equal(lessonAccessInfo(course, later, fresh, profile('adult'), T).buildsOn, undefined);
  assert.equal(lessonAccess(course, later, fresh, profile('adult')), 'soft_locked');
});

test('tester mode: unknown lessons and coming_soon content stay blocked', () => {
  assert.equal(lessonAccess(course, 'nope', fresh, profile('adult'), T), 'blocked');
  const soon = makeCourse();
  soon.levels[0]!.status = 'coming_soon';
  assert.equal(lessonAccess(soon, flattenUnits(soon)[0]!.lessons[0]!.id, fresh, profile('adult'), T), 'blocked');
});

test('tester mode: test-out cooldown is ignored', () => {
  const t0 = 1_000_000;
  const fail = { score: 0.5, passed: false, at: t0 };
  assert.equal(testOutAvailability(fail, t0 + 1000).allowed, false);
  assert.deepEqual(testOutAvailability(fail, t0 + 1000, T), { allowed: true, remainingMs: 0 });
});

test('tester mode: unit cards and lesson views open, test-out stays offered for unfinished units', () => {
  const lvl = course.levels[1]!;
  const normal = buildUnitCards(course, lvl, fresh, 0);
  assert.equal(normal[0]!.unlocked, false);
  const cards = buildUnitCards(course, lvl, fresh, 0, T);
  assert.ok(cards.every((c) => c.unlocked && c.state === 'not_started'));
  assert.ok(cards.every((c) => c.canTestOut));
  const views = buildLessonViews(course, lvl.units[0]!, fresh, profile('kids'), T);
  assert.ok(views.every((v) => v.access === 'open' && v.state !== 'locked'));
  assert.ok(practiceLessons(course, fresh, 'speaking', T).every((i) => i.unlocked));
});

test('reducer: setTesterMode toggles a device-wide flag and survives resetAll', () => {
  assert.equal(initialState.testerMode, false);
  const on = appReducer({ ...initialState, hydrated: true }, { type: 'setTesterMode', enabled: true });
  assert.equal(on.testerMode, true);
  assert.equal(appReducer(on, { type: 'setTesterMode', enabled: true }), on, 'no change returns the same state');
  assert.equal(toPersisted(on).testerMode, true);
  assert.equal(appReducer(on, { type: 'resetAll' }).testerMode, true);
  assert.equal(appReducer(on, { type: 'setTesterMode', enabled: false }).testerMode, false);
});

test('reducer: hydrate restores testerMode and defaults it to false', () => {
  const prof: UserProfile = { id: 'p1', name: 'Mia', track: 'kids', ageBand: '4-8', courseId: 'en-kids', avatar: 'owl', createdAt: 1, prefs: defaultPrefs('kids') };
  const s = appReducer(initialState, { type: 'hydrate', state: { profiles: [prof], testerMode: true } });
  assert.equal(s.testerMode, true);
  const old = appReducer(initialState, { type: 'hydrate', state: { version: 2, profiles: [prof] } });
  assert.equal(old.testerMode, false);
});

test('migration: older state without testerMode gets false; junk values are ignored', () => {
  assert.equal(migrateState({ version: 1, profiles: [] })!.testerMode, false);
  assert.equal(migrateState({ version: 2, profiles: [] })!.testerMode, false);
  assert.equal(migrateState({ version: 2, profiles: [], testerMode: 'yes' })!.testerMode, false);
  assert.equal(migrateState({ version: 2, profiles: [], testerMode: true })!.testerMode, true);
});

test('tester panel: lists every course with levels and units, coming_soon flagged', () => {
  const courses = panelCourses();
  assert.deepEqual(courses.map((c) => c.track).slice(0, 1), ['kids']);
  for (const track of ['kids', 'teen', 'adult']) assert.ok(courses.some((c) => c.track === track));
  const kids = courses.find((c) => c.id === 'en-kids')!;
  assert.ok(kids.levels.length >= 4);
  assert.ok(kids.levels.some((l) => !l.comingSoon && l.lessonCount > 0));
  const real = getCourse('en-kids')!;
  assert.equal(kids.levels.length, real.levels.length);
  assert.deepEqual(levelPickerOptions(real).map((o) => o.code), real.levels.map((l) => l.code));
});

test('tester panel: test profile fields per track and profile picking', () => {
  for (const t of TESTER_TRACKS) {
    const f = testProfileFields(t.track)!;
    assert.equal(f.track, t.track);
    assert.equal(getCourse(f.courseId)!.track, t.track);
    assert.equal(!!f.parental, t.track === 'kids');
  }
  const a = { track: 'adult' as const, name: 'Raj' };
  const b = { track: 'adult' as const, name: 'Tester (Adult)' };
  assert.equal(pickProfileOfTrack([a, b], 'adult'), b);
  assert.equal(pickProfileOfTrack([a], 'adult'), a);
  assert.equal(pickProfileOfTrack([a], 'kids'), undefined);
});
