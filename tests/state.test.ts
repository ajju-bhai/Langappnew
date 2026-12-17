import { test } from 'node:test';
import assert from 'node:assert/strict';
import { appReducer, initialState, toPersisted, type AppState } from '../src/state/reducer';
import { defaultPrefs, type UserProfile } from '../src/core';
import { enqueue, ackOutbox, NoopSyncAdapter } from '../src/state/sync';

const T0 = Date.UTC(2026, 0, 1, 12);
const prof: UserProfile = { id: 'p1', name: 'Mia', track: 'kids', ageBand: '4-8', courseId: 'en-kids', avatar: 'owl', createdAt: T0, prefs: defaultPrefs('kids') };
const summary = { total: 4, correct: 4, accuracy: 1, xp: 50, stars: 3 as const, skipped: 0, mistakes: [] };

function withProfile(): AppState {
  return appReducer({ ...initialState, hydrated: true }, { type: 'addProfile', profile: prof, now: T0 });
}

test('hydrate tolerates null and drops dangling active profile id', () => {
  assert.equal(appReducer(initialState, { type: 'hydrate', state: null }).hydrated, true);
  const s = appReducer(initialState, { type: 'hydrate', state: { activeProfileId: 'ghost', profiles: [prof] } });
  assert.equal(s.activeProfileId, null);
  assert.equal(s.profiles.length, 1);
});

test('addProfile activates, creates progress + srs bucket, queues outbox; duplicates ignored', () => {
  const s = withProfile();
  assert.equal(s.activeProfileId, 'p1');
  assert.ok(s.progress['p1']);
  assert.deepEqual(s.srs['p1'], {});
  assert.equal(s.outbox[0]?.op, 'profile.upsert');
  assert.equal(appReducer(s, { type: 'addProfile', profile: prof, now: T0 }), s);
});

test('recordLesson updates xp/stars/streak; srs add/review; stickers', () => {
  let s = withProfile();
  s = appReducer(s, { type: 'recordLesson', profileId: 'p1', lessonId: 'L1', summary, words: ['sun'], now: T0, tzOffsetMinutes: 330 });
  const p = s.progress['p1']!;
  assert.equal(p.xp, 50);
  assert.equal(p.stars, 3);
  assert.equal(p.streak.count, 1);
  assert.deepEqual(p.wordsKnown, ['sun']);
  s = appReducer(s, { type: 'srsAddCards', profileId: 'p1', cardIds: ['sun', 'sun', 'pig'], now: T0 });
  assert.equal(Object.keys(s.srs['p1']!).length, 2);
  s = appReducer(s, { type: 'srsReview', profileId: 'p1', cardId: 'sun', grade: 'good', now: T0 });
  assert.equal(s.srs['p1']!['sun']!.intervalDays, 1);
  s = appReducer(s, { type: 'awardSticker', profileId: 'p1', stickerId: 'sticker-sun', now: T0 });
  assert.deepEqual(s.progress['p1']!.stickers, ['sticker-sun']);
  assert.equal(appReducer(s, { type: 'awardSticker', profileId: 'p1', stickerId: 'sticker-sun', now: T0 }), s);
  assert.equal(appReducer(s, { type: 'srsReview', profileId: 'p1', cardId: 'nope', grade: 'good', now: T0 }), s);
});

test('removeProfile switches active profile and clears data; persisted JSON round-trips', () => {
  let s = withProfile();
  s = appReducer(s, { type: 'addProfile', profile: { ...prof, id: 'p2', name: 'Raj' }, now: T0 });
  assert.equal(s.activeProfileId, 'p2');
  s = appReducer(s, { type: 'removeProfile', profileId: 'p2', now: T0 });
  assert.equal(s.activeProfileId, 'p1');
  assert.equal(s.progress['p2'], undefined);
  const json = JSON.stringify(toPersisted(s));
  const back = appReducer(initialState, { type: 'hydrate', state: JSON.parse(json) });
  assert.deepEqual(back.profiles, s.profiles);
  assert.equal(back.hydrated, true);
});

test('outbox helpers and no-op sync adapter', async () => {
  let box = enqueue([], { profileId: 'p', op: 'srs.review', payload: 1, createdAt: 1 });
  box = enqueue(box, { profileId: 'p', op: 'srs.review', payload: 2, createdAt: 1 });
  assert.equal(new Set(box.map((i) => i.id)).size, 2);
  const res = await new NoopSyncAdapter().push(box);
  assert.deepEqual(ackOutbox(box, res.acceptedIds), []);
});

// ---------------------------------------------------------------- v2 actions

import { STATE_VERSION } from '../src/state/reducer';
import { defaultParental, emptyProgress, localDay } from '../src/core';

const T1 = Date.UTC(2026, 5, 10, 9, 0, 0);
const teen: UserProfile = { id: 't1', name: 'Zoe', track: 'teen', ageBand: '9-15', courseId: 'en-teen', avatar: 'kid', createdAt: T0, prefs: defaultPrefs('teen') };

test('STATE_VERSION is 2; addProfile fills prefs (and parental for kids only)', () => {
  assert.equal(STATE_VERSION, 2);
  assert.equal(initialState.version, 2);
  const s = appReducer({ ...initialState, hydrated: true }, { type: 'addProfile', profile: { ...prof, prefs: undefined as never }, now: T0 });
  assert.deepEqual(s.profiles[0]!.prefs, defaultPrefs('kids'));
  assert.deepEqual(s.profiles[0]!.parental, defaultParental());
  const t = appReducer({ ...initialState, hydrated: true }, { type: 'addProfile', profile: teen, now: T0 });
  assert.equal(t.profiles[0]!.parental, undefined);
  assert.equal(toPersisted(t).version, 2);
});

test('recordLesson writes activity for the local day (minutes optional)', () => {
  let s = withProfile();
  s = appReducer(s, { type: 'recordLesson', profileId: 'p1', lessonId: 'L1', summary, words: [], now: T1, tzOffsetMinutes: 330, minutes: 6 });
  s = appReducer(s, { type: 'recordLesson', profileId: 'p1', lessonId: 'L2', summary, words: [], now: T1 + 1000, tzOffsetMinutes: 330 });
  const a = s.progress['p1']!.activity[String(localDay(T1, 330))]!;
  // Both lessons were 3-star lessons with scored exercises, so the daily quest counter `perfect` counts them.
  assert.deepEqual(a, { xp: 100, lessons: 2, minutes: 6 + 2, perfect: 2 });
});

test('recordPlacement / recordTestOut (with level coverage) / outbox ops', () => {
  let s = withProfile();
  s = appReducer(s, { type: 'recordPlacement', profileId: 'p1', courseId: 'en-kids', levelCode: 'K2', score: 0.8, now: T1 });
  assert.deepEqual(s.progress['p1']!.placement, { courseId: 'en-kids', levelCode: 'K2', score: 0.8, at: T1 });
  s = appReducer(s, { type: 'recordTestOut', profileId: 'p1', scopeId: 'lvl', score: 0.9, passed: true, coversUnitIds: ['u1', 'u2'], now: T1 });
  const t = s.progress['p1']!.testOuts;
  assert.equal(t['lvl']!.passed, true);
  assert.equal(t['u1']!.viaLevel, 'lvl');
  assert.equal(t['u2']!.score, 0.9);
  s = appReducer(s, { type: 'recordTestOut', profileId: 'p1', scopeId: 'u9', score: 0.5, passed: false, now: T1 });
  assert.equal(s.progress['p1']!.testOuts['u9']!.passed, false);
  assert.deepEqual(s.outbox.map((o) => o.op).slice(1), ['progress.placement', 'progress.testout', 'progress.testout']);
  assert.equal(appReducer(s, { type: 'recordPlacement', profileId: 'ghost', courseId: 'x', levelCode: 'K1', score: 1, now: T1 }), s);
});

test('saveWritingDraft (no outbox) and submitWriting (outbox) ', () => {
  let s = withProfile();
  const before = s.outbox.length;
  s = appReducer(s, { type: 'saveWritingDraft', profileId: 'p1', exerciseId: 'e1', draft: 'Dear Sam' });
  assert.equal(s.progress['p1']!.writing['e1']!.draft, 'Dear Sam');
  assert.equal(s.outbox.length, before);
  assert.equal(appReducer(s, { type: 'saveWritingDraft', profileId: 'p1', exerciseId: 'e1', draft: 'Dear Sam' }), s, 'same draft: no change');
  s = appReducer(s, { type: 'submitWriting', profileId: 'p1', exerciseId: 'e1', score: 77, now: T1 });
  assert.deepEqual(s.progress['p1']!.writing['e1'], { lastScore: 77, submittedAt: T1 });
  assert.equal(s.outbox[s.outbox.length - 1]!.op, 'writing.submit');
});

test('recordPronunciation: best/attempts, self-assessed ignored', () => {
  let s = withProfile();
  s = appReducer(s, { type: 'recordPronunciation', profileId: 'p1', itemKey: 'k', score: 0.5 });
  s = appReducer(s, { type: 'recordPronunciation', profileId: 'p1', itemKey: 'k', score: 0.8 });
  const same = appReducer(s, { type: 'recordPronunciation', profileId: 'p1', itemKey: 'k', score: 1, selfAssessed: true });
  assert.equal(same, s);
  assert.deepEqual(s.progress['p1']!.pronunciation['k'], { best: 0.8, attempts: 2 });
});

test('updatePrefs and updateParental merge patches onto defaults', () => {
  let s = withProfile();
  s = appReducer(s, { type: 'updatePrefs', profileId: 'p1', patch: { theme: 'dark', textScale: 1.3 }, now: T1 });
  assert.equal(s.profiles[0]!.prefs.theme, 'dark');
  assert.equal(s.profiles[0]!.prefs.textScale, 1.3);
  assert.equal(s.profiles[0]!.prefs.speechRate, 0.85, 'other prefs untouched');
  s = appReducer(s, { type: 'updateParental', profileId: 'p1', patch: { allowSkip: true, dailyLimitMinutes: 20 }, now: T1 });
  assert.deepEqual(s.profiles[0]!.parental, { allowSkip: true, allowFreeBrowse: false, dailyLimitMinutes: 20, speakingEnabled: true });
  assert.ok(s.outbox.some((o) => o.op === 'profile.prefs'));
  assert.equal(appReducer(s, { type: 'updatePrefs', profileId: 'ghost', patch: {}, now: T1 }), s);
});

test('resetProgress clears progress and srs but keeps the profile', () => {
  let s = withProfile();
  s = appReducer(s, { type: 'recordLesson', profileId: 'p1', lessonId: 'L1', summary, words: ['sun'], now: T0, tzOffsetMinutes: 0 });
  s = appReducer(s, { type: 'srsAddCards', profileId: 'p1', cardIds: ['sun'], now: T0 });
  s = appReducer(s, { type: 'resetProgress', profileId: 'p1', now: T1 });
  assert.deepEqual(s.progress['p1'], emptyProgress());
  assert.deepEqual(s.srs['p1'], {});
  assert.equal(s.profiles.length, 1);
  assert.equal(s.activeProfileId, 'p1');
  assert.equal(s.outbox[s.outbox.length - 1]!.op, 'progress.reset');
});

// ---------------------------------------------------------------- selectors

import {
  streak, todayStats, todayMinutes, todayXp, last7Days, weekTotals, dailyGoal, dailyLimit, skillMastery, dueReviewCount, wordsKnownCount, continueInfo, levelProgress,
  cardGlossary,
} from '../src/state/selectors';
import { getCourse, createCard, review, recordLessonResult, recordPlacementResult, recordTestOutResult, flattenUnits } from '../src/core';
import { makeCourse } from './fixtures/courses';

const NOW = Date.UTC(2026, 5, 10, 12, 0, 0); // Wednesday
const DAY = 86_400_000;
const sm = (accuracy: number) => ({ total: 10, correct: 10, accuracy, xp: 40, stars: 3 as const, skipped: 0, mistakes: [] });

test('selectors: streak, today and the real 7-day activity', () => {
  let p = emptyProgress();
  p = recordLessonResult(p, 'a', sm(1), [], NOW - 2 * DAY, { tzOffsetMinutes: 0, minutes: 5 });
  p = recordLessonResult(p, 'b', sm(1), [], NOW, { tzOffsetMinutes: 0, minutes: 7 });
  p = recordLessonResult(p, 'c', sm(1), [], NOW + 1000, { tzOffsetMinutes: 0, minutes: 3 });
  assert.deepEqual(todayStats(p, NOW, 0), { xp: 80, lessons: 2, minutes: 10 });
  assert.equal(todayMinutes(p, NOW, 0), 10);
  assert.equal(todayXp(p, NOW, 0), 80);
  const days = last7Days(p, NOW, 0);
  assert.equal(days.length, 7);
  assert.deepEqual(days.map((d) => d.minutes), [0, 0, 0, 0, 5, 0, 10]);
  assert.equal(days[6]!.isToday, true);
  assert.equal(days[6]!.weekday, 3);
  assert.equal(days[5]!.weekday, 2);
  assert.equal(days[0]!.weekday, 4);
  assert.deepEqual(weekTotals(p, NOW, 0), { xp: 120, minutes: 15, lessons: 3 });
  assert.equal(streak({ ...p, streak: { count: 4, lastDayUTC: localDay(NOW, 0) - 1 } }, NOW, 0), 4);
  assert.equal(streak({ ...p, streak: { count: 4, lastDayUTC: localDay(NOW, 0) - 3 } }, NOW, 0), 0);
  // timezone: 20:00 UTC is already tomorrow in IST
  const late = Date.UTC(2026, 5, 10, 20, 0, 0);
  const q = recordLessonResult(emptyProgress(), 'x', sm(1), [], late, { tzOffsetMinutes: 330, minutes: 2 });
  assert.equal(todayMinutes(q, late, 330), 2);
  assert.equal(todayMinutes(q, late, 0), 0);
});

test('selectors: daily goal and the kids daily limit', () => {
  const p = recordLessonResult(emptyProgress(), 'a', sm(1), [], NOW, { minutes: 6 });
  assert.deepEqual(dailyGoal(p, { dailyMinutes: 15 }, NOW, 0), { minutes: 6, goal: 15, ratio: 0.4, reached: false });
  assert.equal(dailyGoal(p, { dailyMinutes: 5 }, NOW, 0).reached, true);
  assert.equal(dailyGoal(p, {}, NOW, 0).goal, 10);
  assert.deepEqual(dailyLimit(p, { dailyLimitMinutes: null }, NOW, 0), { limit: null, used: 6, remaining: null, reached: false });
  assert.deepEqual(dailyLimit(p, { dailyLimitMinutes: 20 }, NOW, 0), { limit: 20, used: 6, remaining: 14, reached: false });
  assert.deepEqual(dailyLimit(p, { dailyLimitMinutes: 6 }, NOW, 0), { limit: 6, used: 6, remaining: 0, reached: true });
  assert.equal(dailyLimit(p, undefined, NOW, 0).reached, false);
});

test('selectors: skill mastery %, words known, due reviews, continue lesson, level progress', () => {
  const course = makeCourse();
  const units = flattenUnits(course);
  let p = emptyProgress();
  assert.equal(skillMastery(course, p).grammar, 0);
  // finish Alpha (3 lessons) at 90% accuracy: 3 of the 5 A1 grammar lessons done
  for (const l of units[0]!.lessons) p = recordLessonResult(p, l.id, sm(0.9), ['w1', 'w2'], NOW);
  const m = skillMastery(course, p);
  assert.equal(m.grammar, Math.round(((0.9 * 3) / 5) * 100)); // 54: only levels reached so far (A1) count
  assert.equal(m.speaking, 0);
  assert.equal(wordsKnownCount(p), 2);
  const info = continueInfo(course, p)!;
  assert.equal(info.unit.id, units[1]!.id);
  assert.equal(info.lessonNumber, 1);
  assert.equal(info.lessonCount, 2);
  assert.equal(info.level.code, 'A1');
  assert.deepEqual(levelProgress(course, 'A1', p), { done: 3, total: 5, pct: 60 });
  assert.deepEqual(levelProgress(course, 'B2', p), { done: 0, total: 0, pct: 0 });
  // tested-out unit counts at its test score and as full progress
  p = recordTestOutResult(p, units[1]!.id, 0.8, true, NOW);
  assert.equal(skillMastery(course, p).grammar, Math.round(((0.9 * 3 + 0.8 * 2) / 5) * 100));
  assert.equal(levelProgress(course, 'A1', p).pct, 100);
  // placement widens the scope to the placed level
  const placed = recordPlacementResult(emptyProgress(), { courseId: course.id, levelCode: 'A2', score: 1, at: NOW });
  assert.equal(skillMastery(course, placed).grammar, 0);
  // reviews
  const fresh = createCard('w1', NOW);
  const later = review(createCard('w2', NOW), 'good', NOW);
  assert.equal(dueReviewCount([fresh, later], NOW), 1);
  assert.equal(dueReviewCount([fresh, later], NOW + 2 * DAY), 2);
  assert.equal(cardGlossary(getCourse('en-adult')!, 'bill')?.meaning.startsWith('The paper'), true);
  assert.equal(cardGlossary(getCourse('en-adult')!, 'zzz'), undefined);
});

// ---------------------------------------------------------------- practice and play actions

import { generateQuests, MAX_FREEZES } from '../src/core';

test('srsReview counts toward the day: reviews, capped XP, streak from the 5th review', () => {
  let s = withProfile();
  s = appReducer(s, { type: 'srsAddCards', profileId: 'p1', cardIds: ['a', 'b', 'c', 'd', 'e'], now: T1 });
  for (const id of ['a', 'b', 'c', 'd']) s = appReducer(s, { type: 'srsReview', profileId: 'p1', cardId: id, grade: 'good', now: T1, tzOffsetMinutes: 330 });
  assert.equal(s.progress['p1']!.streak.count, 0);
  s = appReducer(s, { type: 'srsReview', profileId: 'p1', cardId: 'e', grade: 'again', now: T1, tzOffsetMinutes: 330 });
  const p = s.progress['p1']!;
  assert.equal(p.streak.count, 1);
  assert.equal(p.xp, 4);
  assert.equal(p.activity[String(localDay(T1, 330))]!.reviews, 5);
  // without a time zone the review still counts (UTC day)
  const u = appReducer(s, { type: 'srsReview', profileId: 'p1', cardId: 'a', grade: 'good', now: T1 + 1 });
  assert.equal(u.progress['p1']!.xp, 5);
});

test('recordPractice applies the daily ceiling, saves the best round and queues an outbox item', () => {
  let s = withProfile();
  for (let i = 0; i < 4; i++) s = appReducer(s, { type: 'recordPractice', profileId: 'p1', kind: 'speed', courseId: 'en-kids', xp: 20, minutes: 2, matches: 10 + i, now: T1 + i, tzOffsetMinutes: 0 });
  const p = s.progress['p1']!;
  assert.equal(p.xp, 60);
  assert.equal(p.speedBest!['en-kids'], 13);
  assert.equal(p.streak.count, 1);
  assert.equal(s.outbox[s.outbox.length - 1]!.op, 'progress.practice');
  assert.deepEqual((s.outbox[s.outbox.length - 1]!.payload as { xp: number }).xp, 0);
  assert.equal(appReducer(s, { type: 'recordPractice', profileId: 'ghost', kind: 'speed', courseId: 'x', xp: 5, minutes: 1, now: T1, tzOffsetMinutes: 0 }), s);
});

test('lesson replays of a 3-star lesson pay half through the reducer too', () => {
  let s = withProfile();
  s = appReducer(s, { type: 'recordLesson', profileId: 'p1', lessonId: 'L1', summary, words: [], now: T0, tzOffsetMinutes: 0 });
  s = appReducer(s, { type: 'recordLesson', profileId: 'p1', lessonId: 'L1', summary, words: [], now: T0 + 1, tzOffsetMinutes: 0 });
  assert.equal(s.progress['p1']!.xp, 75);
  assert.equal((s.outbox[s.outbox.length - 1]!.payload as { xp: number }).xp, 25);
});

test('ensureQuests stores the day once; claimChest opens a ready chest once (kids get a sticker)', () => {
  let s = withProfile();
  const day = localDay(T1, 0);
  const quests = [{ kind: 'lessons' as const, target: 1 }];
  s = appReducer(s, { type: 'ensureQuests', profileId: 'p1', quests, day });
  assert.deepEqual(s.progress['p1']!.quests, { day, items: quests });
  assert.equal(appReducer(s, { type: 'ensureQuests', profileId: 'p1', quests: generateQuests('p1', day, { track: 'kids', hasReviewCards: false, hasSpelling: false, canMatch: false, mistakeCount: 0 }), day }), s, 'same day: no-op');
  assert.equal(appReducer(s, { type: 'claimChest', profileId: 'p1', track: 'kids', now: T1, tzOffsetMinutes: 0 }), s, 'not ready yet');
  s = appReducer(s, { type: 'recordLesson', profileId: 'p1', lessonId: 'L1', summary, words: [], now: T1, tzOffsetMinutes: 0 });
  s = appReducer(s, { type: 'claimChest', profileId: 'p1', track: 'kids', now: T1, tzOffsetMinutes: 0 });
  const p = s.progress['p1']!;
  assert.equal(p.freezes, 1);
  assert.ok(p.freezes! <= MAX_FREEZES);
  assert.equal(p.stickers.length, 1);
  assert.equal(p.quests!.claimedAt, T1);
  assert.equal(s.outbox[s.outbox.length - 1]!.op, 'progress.chest');
  assert.equal(appReducer(s, { type: 'claimChest', profileId: 'p1', track: 'kids', now: T1 + 5, tzOffsetMinutes: 0 }), s, 'once a day');
  const next = appReducer(s, { type: 'ensureQuests', profileId: 'p1', quests, day: day + 1 });
  assert.equal(next.progress['p1']!.quests!.day, day + 1);
  assert.equal(next.progress['p1']!.quests!.claimedAt, undefined);
});

test('the family league switch is a pref (undefined means taking part)', () => {
  let s = withProfile();
  assert.equal(s.profiles[0]!.prefs.familyLeague, undefined);
  s = appReducer(s, { type: 'updatePrefs', profileId: 'p1', patch: { familyLeague: false }, now: T1 });
  assert.equal(s.profiles[0]!.prefs.familyLeague, false);
});
