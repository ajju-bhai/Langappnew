import { test } from 'node:test';
import assert from 'node:assert/strict';
import { appReducer, initialState, toPersisted, type AppState } from '../src/state/reducer';
import type { UserProfile } from '../src/core';
import { enqueue, ackOutbox, NoopSyncAdapter } from '../src/state/sync';

const T0 = Date.UTC(2026, 0, 1, 12);
const prof: UserProfile = { id: 'p1', name: 'Mia', track: 'kids', ageBand: '4-8', courseId: 'en-kids', avatar: 'owl', createdAt: T0 };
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
