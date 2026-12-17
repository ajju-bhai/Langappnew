import { test } from 'node:test';
import assert from 'node:assert/strict';
import { appReducer, initialState, toPersisted } from '../src/state/reducer';
import { migrateState, STATE_VERSION } from '../src/state/migrate';
import { defaultParental, defaultPrefs, emptyProgress, flattenLessons, getCourse, LEGACY_LESSON_IDS } from '../src/core';

/** A real v1 snapshot as written by the previous app version (STORAGE_KEY wordtrail.state.v1). */
const V1 = {
  version: 1,
  profiles: [
    { id: 'prof_k', name: 'Mia', track: 'kids', ageBand: '4-8', courseId: 'en-kids', avatar: 'owl', createdAt: 1_700_000_000_000 },
    { id: 'prof_t', name: 'Zoe', track: 'teen', ageBand: '9-15', courseId: 'en-adult', goal: 'exam', dailyMinutes: 15, avatar: 'kid', createdAt: 1_700_000_100_000 },
    { id: 'prof_a', name: 'Raj', track: 'adult', ageBand: '16+', courseId: 'en-adult', goal: 'work', dailyMinutes: 10, avatar: 'initial', createdAt: 1_700_000_200_000 },
  ],
  activeProfileId: 'prof_a',
  progress: {
    prof_k: {
      completedLessons: {
        'ek.u1.l1': { stars: 3, accuracy: 1, attempts: 2, completedAt: 1_700_001_000_000 },
        'ek.u1.l2': { stars: 2, accuracy: 0.8, attempts: 1, completedAt: 1_700_002_000_000 },
        'ek.u4.l1': { stars: 1, accuracy: 0.5, attempts: 1, completedAt: 1_700_003_000_000 },
      },
      stars: 6, xp: 130, streak: { count: 3, lastDayUTC: 19675 }, stickers: ['sticker-sun', 'sticker-apple'], wordsKnown: ['sun', 'apple', 'tiger'],
    },
    prof_t: { completedLessons: {}, stars: 0, xp: 0, streak: { count: 0, lastDayUTC: null }, stickers: [], wordsKnown: [] },
    prof_a: {
      completedLessons: {
        'ea.u1.l1': { stars: 3, accuracy: 0.95, attempts: 1, completedAt: 1_700_004_000_000 },
        'ea.u4.l2': { stars: 3, accuracy: 1, attempts: 3, completedAt: 1_700_005_000_000 },
        'some.unknown.lesson': { stars: 1, accuracy: 0.6, attempts: 1, completedAt: 1_700_006_000_000 },
      },
      stars: 7, xp: 220, streak: { count: 5, lastDayUTC: 19676 }, stickers: [], wordsKnown: ['good morning', 'went'],
    },
  },
  srs: { prof_a: { 'good morning': { id: 'good morning', ease: 2.5, intervalDays: 3, due: 1_700_100_000_000, reps: 2, lapses: 0, lastReviewed: 1_700_000_000_000 } }, prof_k: {} },
  outbox: [{ id: '1700-0-profile.upsert', profileId: 'prof_k', op: 'profile.upsert', payload: {}, createdAt: 1_700_000_000_000, attempts: 0 }],
};

test('migrate v1 -> v2: nothing is lost, new fields get defaults', () => {
  const m = migrateState(JSON.parse(JSON.stringify(V1)))!;
  assert.equal(m.version, STATE_VERSION);
  assert.equal(m.activeProfileId, 'prof_a');
  assert.deepEqual(m.profiles.map((p) => p.id), ['prof_k', 'prof_t', 'prof_a']);
  const [kid, teen, adult] = m.profiles;
  assert.deepEqual(kid!.prefs, defaultPrefs('kids'));
  assert.deepEqual(kid!.parental, defaultParental());
  assert.equal(teen!.parental, undefined);
  assert.equal(adult!.parental, undefined);
  assert.deepEqual(adult!.prefs, defaultPrefs('adult'));
  for (const k of ['name', 'ageBand', 'avatar', 'createdAt'] as const) assert.equal(kid![k], V1.profiles[0]![k]);
  assert.equal(teen!.goal, 'exam');
  assert.equal(teen!.dailyMinutes, 15);
  assert.equal(teen!.courseId, 'en-teen', 'teen learners move to the teen course');
  assert.equal(adult!.courseId, 'en-adult');
  assert.equal(kid!.courseId, 'en-kids');
});

test('migrate v1 -> v2: progress totals, streaks, stickers and words are preserved; lesson ids follow the new level files', () => {
  const m = migrateState(JSON.parse(JSON.stringify(V1)))!;
  const k = m.progress['prof_k']!;
  assert.equal(k.stars, 6);
  assert.equal(k.xp, 130);
  assert.deepEqual(k.streak, { count: 3, lastDayUTC: 19675 });
  assert.deepEqual(k.stickers, ['sticker-sun', 'sticker-apple']);
  assert.deepEqual(k.wordsKnown, ['sun', 'apple', 'tiger']);
  assert.deepEqual(Object.keys(k.completedLessons).sort(), ['en-kids.k1.u1.l1', 'en-kids.k1.u1.l2', 'en-kids.k4.u1.l1']);
  assert.deepEqual(k.completedLessons['en-kids.k1.u1.l1'], V1.progress.prof_k.completedLessons['ek.u1.l1']);
  assert.deepEqual([k.testOuts, k.activity, k.pronunciation, k.writing, k.placement], [{}, {}, {}, {}, undefined]);
  const a = m.progress['prof_a']!;
  assert.ok(a.completedLessons['en-adult.a1.u1.l1']);
  assert.ok(a.completedLessons['en-adult.a2.u1.l2']);
  assert.ok(a.completedLessons['some.unknown.lesson'], 'unknown ids are kept, not dropped');
  assert.equal(a.xp, 220);
  assert.deepEqual(m.srs['prof_a'], V1.srs.prof_a);
  assert.deepEqual(m.outbox, V1.outbox);
});

test('migrate: every mapped legacy lesson id exists in the new course content', () => {
  const lessons = new Set([...flattenLessons(getCourse('en-kids')!), ...flattenLessons(getCourse('en-adult')!)].map((l) => l.id));
  for (const [oldId, newId] of Object.entries(LEGACY_LESSON_IDS)) assert.ok(lessons.has(newId), `${oldId} -> ${newId}`);
  assert.equal(Object.keys(LEGACY_LESSON_IDS).length, 19);
});

test('migrate: v1 adult unit 2 (cafe/shopping) and unit 3 (workplace) land on the matching v2 lessons', () => {
  assert.equal(LEGACY_LESSON_IDS['ea.u2.l1'], 'en-adult.a1.u7.l1');
  assert.equal(LEGACY_LESSON_IDS['ea.u2.l2'], 'en-adult.a1.u7.l2');
  assert.equal(LEGACY_LESSON_IDS['ea.u3.l1'], 'en-adult.a1.u9.l2');
  assert.equal(LEGACY_LESSON_IDS['ea.u3.l2'], 'en-adult.a1.u9.l3');
  const adult = flattenLessons(getCourse('en-adult')!);
  const title = (id: string) => adult.find((l) => l.id === id)!.title;
  assert.equal(title('en-adult.a1.u7.l1'), 'Ordering a drink');
  assert.equal(title('en-adult.a1.u7.l2'), 'Prices and paying');
  assert.equal(title('en-adult.a1.u9.l2'), 'Office words and tasks');
  assert.equal(title('en-adult.a1.u9.l3'), 'Phone calls and messages');
});

test('migrate is idempotent and tolerates garbage', () => {
  const once = migrateState(JSON.parse(JSON.stringify(V1)))!;
  const twice = migrateState(JSON.parse(JSON.stringify(once)))!;
  assert.deepEqual(twice, once);
  assert.equal(migrateState(null), null);
  assert.equal(migrateState('x'), null);
  assert.equal(migrateState([]), null);
  const odd = migrateState({ profiles: [{ id: 5 }, null, { id: 'p', name: 'N' }], progress: 'bad', activeProfileId: 'ghost', outbox: 7 })!;
  assert.deepEqual(odd.profiles.map((p) => p.id), ['p']);
  assert.equal(odd.activeProfileId, null);
  assert.deepEqual(odd.outbox, []);
  assert.equal(odd.progress['p']!.xp, 0);
});

test('hydrate action runs the migration; v1 JSON survives a reducer round trip', () => {
  const s = appReducer(initialState, { type: 'hydrate', state: JSON.parse(JSON.stringify(V1)) });
  assert.equal(s.hydrated, true);
  assert.equal(s.version, 2);
  assert.equal(s.profiles.length, 3);
  const json = JSON.stringify(toPersisted(s));
  const back = appReducer(initialState, { type: 'hydrate', state: JSON.parse(json) });
  assert.deepEqual(back.progress, s.progress);
  assert.deepEqual(back.profiles, s.profiles);
  assert.equal(appReducer(initialState, { type: 'hydrate', state: 'corrupt' }).hydrated, true);
});

test('old saves load without any play fields; emptyProgress and STATE_VERSION are unchanged', () => {
  const m = migrateState(JSON.parse(JSON.stringify(V1)))!;
  assert.equal(STATE_VERSION, 2);
  for (const p of Object.values(m.progress)) {
    for (const k of ['freezes', 'frozenDays', 'bestStreak', 'quests', 'speedBest', 'mistakes'] as const) assert.equal(p[k], undefined, k);
  }
  assert.deepEqual(Object.keys(emptyProgress()).sort(), ['activity', 'completedLessons', 'pronunciation', 'stars', 'stickers', 'streak', 'testOuts', 'wordsKnown', 'writing', 'xp']);
});

test('play fields survive a round trip; malformed ones are dropped or clamped', () => {
  const day = 20_600;
  const raw = JSON.parse(JSON.stringify(V1));
  raw.version = 2;
  raw.progress.prof_a = {
    ...raw.progress.prof_a,
    freezes: 1, frozenDays: [day - 2], bestStreak: 12, speedBest: { 'en-adult': 14 }, mistakes: { 'en-adult.a1.u1.l1.e1': 1_700_000_000_000 },
    quests: { day, items: [{ kind: 'xp', target: 30 }], claimedAt: 1_700_000_000_000 },
    activity: { [String(day)]: { xp: 20, lessons: 1, minutes: 3, perfect: 1, reviews: 4, reviewXp: 4, rounds: 1, roundXp: 9, fixed: 2, fixXp: 20, bonusXp: 20, spelled: 5 } },
  };
  raw.progress.prof_k = { ...raw.progress.prof_k, freezes: 7, frozenDays: 'x', quests: { day: 'today' }, speedBest: [1, 2], mistakes: { a: 'bad', b: 3 } };
  raw.profiles[2].prefs = { ...defaultPrefs('adult'), familyLeague: false };
  const m = migrateState(raw)!;
  const a = m.progress['prof_a']!;
  assert.equal(a.freezes, 1);
  assert.deepEqual(a.frozenDays, [day - 2]);
  assert.equal(a.bestStreak, 12);
  assert.deepEqual(a.speedBest, { 'en-adult': 14 });
  assert.equal(a.quests!.items[0]!.kind, 'xp');
  assert.equal(a.activity[String(day)]!.bonusXp, 20);
  assert.equal(m.profiles[2]!.prefs.familyLeague, false);
  const k = m.progress['prof_k']!;
  assert.equal(k.freezes, 2, 'freezes are clamped to the maximum');
  assert.equal(k.frozenDays, undefined);
  assert.equal(k.quests, undefined);
  assert.equal(k.speedBest, undefined, 'an array is not a record of bests');
  assert.deepEqual(k.mistakes, { b: 3 });
  assert.deepEqual(migrateState(JSON.parse(JSON.stringify(m))), m, 'idempotent');
});
