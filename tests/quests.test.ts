import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  generateQuests, questsFor, questProgress, chestState, chestReward, claimChest, eligibleQuestKinds, questBoard, localDay, emptyProgress, STICKERS,
  CHEST_BONUS_XP, type QuestContext, type Progress,
} from '../src/core';

const NOW = Date.UTC(2026, 5, 10, 9);
const DAY = localDay(NOW, 0);
const pro: QuestContext = { track: 'adult', dailyMinutes: 15, hasReviewCards: true, hasSpelling: true, canMatch: true, mistakeCount: 5 };
const kid: QuestContext = { track: 'kids', limitMinutes: 6, hasReviewCards: true, hasSpelling: true, canMatch: true, mistakeCount: 5 };

test('quests are deterministic for a learner and day, and differ between learners', () => {
  const a = generateQuests('p1', DAY, pro);
  assert.deepEqual(generateQuests('p1', DAY, pro), a);
  assert.equal(a.length, 3);
  assert.equal(new Set(a.map((q) => q.kind)).size, 3);
  assert.ok(['xp', 'lessons'].includes(a[0]!.kind), 'the first quest is always an easy one');
  const sets = new Set<string>();
  for (let i = 0; i < 12; i++) sets.add(JSON.stringify(generateQuests(`p${i}`, DAY, pro)));
  assert.ok(sets.size > 1, 'different learners get different quests');
});

test('kids never get xp, reviews or fix quests; targets follow the plan', () => {
  for (let d = 0; d < 30; d++) {
    const qs = generateQuests('kid', DAY + d, kid);
    for (const q of qs) assert.ok(!['xp', 'reviews', 'fix'].includes(q.kind), q.kind);
    for (const q of qs) {
      if (q.kind === 'lessons') assert.equal(q.target, 2);
      if (q.kind === 'spell') assert.equal(q.target, 5);
      if (q.kind === 'minutes') assert.equal(q.target, 6, 'the minutes quest respects the parent limit');
    }
  }
  for (let d = 0; d < 30; d++) {
    for (const q of generateQuests('pro', DAY + d, pro)) {
      if (q.kind === 'xp') assert.equal(q.target, 45);
      if (q.kind === 'minutes') assert.equal(q.target, 15);
      if (q.kind === 'spell') assert.equal(q.target, 8);
      if (q.kind === 'fix') assert.equal(q.target, 3);
    }
  }
  assert.equal(generateQuests('kid', DAY, { ...kid, limitMinutes: 30 }).find((q) => q.kind === 'minutes')?.target ?? 10, 10);
});

test('eligibility flags remove quests the learner cannot do', () => {
  const none = eligibleQuestKinds({ ...pro, hasReviewCards: false, hasSpelling: false, canMatch: false, mistakeCount: 2 });
  assert.deepEqual(none, ['xp', 'lessons', 'perfect', 'minutes']);
  assert.ok(eligibleQuestKinds(pro).includes('fix'));
  assert.deepEqual(eligibleQuestKinds({ ...kid, hasSpelling: false, canMatch: false }), ['lessons', 'perfect', 'minutes']);
  for (let d = 0; d < 20; d++) for (const q of generateQuests('x', DAY + d, { ...pro, canMatch: false })) assert.notEqual(q.kind, 'speed');
});

test('quest progress comes from the day counters; chest XP does not count for the XP quest', () => {
  const a = { xp: 50, lessons: 1, minutes: 7, perfect: 1, reviews: 12, spelled: 3, rounds: 1, fixed: 2, bonusXp: 20 };
  assert.deepEqual(questProgress({ kind: 'xp', target: 30 }, a), { value: 30, done: true });
  assert.deepEqual(questProgress({ kind: 'xp', target: 45 }, a), { value: 30, done: false });
  assert.deepEqual(questProgress({ kind: 'lessons', target: 2 }, a), { value: 1, done: false });
  assert.deepEqual(questProgress({ kind: 'perfect', target: 1 }, a), { value: 1, done: true });
  assert.deepEqual(questProgress({ kind: 'reviews', target: 10 }, a), { value: 10, done: true });
  assert.deepEqual(questProgress({ kind: 'spell', target: 8 }, a), { value: 3, done: false });
  assert.deepEqual(questProgress({ kind: 'speed', target: 1 }, a), { value: 1, done: true });
  assert.deepEqual(questProgress({ kind: 'fix', target: 3 }, a), { value: 2, done: false });
  assert.deepEqual(questProgress({ kind: 'minutes', target: 10 }, undefined), { value: 0, done: false });
});

const ready = (extra: Partial<Progress> = {}): Progress => ({
  ...emptyProgress(),
  quests: { day: DAY, items: [{ kind: 'lessons', target: 2 }, { kind: 'perfect', target: 1 }, { kind: 'minutes', target: 5 }] },
  activity: { [String(DAY)]: { xp: 60, lessons: 2, minutes: 6, perfect: 1 } },
  ...extra,
});

test('the chest opens once a day and only when every quest is done', () => {
  const early: Progress = { ...ready(), activity: { [String(DAY)]: { xp: 30, lessons: 1, minutes: 3 } } };
  assert.equal(chestState(early, DAY), 'locked');
  assert.equal(claimChest(early, 'adult', NOW, 0), early, 'no early claim');
  assert.equal(chestState(emptyProgress(), DAY), 'locked');
  const p = ready();
  assert.equal(chestState(p, DAY), 'ready');
  const opened = claimChest(p, 'adult', NOW, 0);
  assert.equal(chestState(opened, DAY), 'claimed');
  assert.equal(opened.quests!.claimedAt, NOW);
  assert.equal(claimChest(opened, 'adult', NOW + 1000, 0), opened, 'no double claim');
  assert.equal(chestState(opened, DAY + 1), 'locked', 'a new day needs new quests');
});

test('chest reward: a freeze under 2 held, otherwise +20 XP written to today', () => {
  const r1 = claimChest(ready(), 'adult', NOW, 0);
  assert.equal(r1.freezes, 1);
  assert.equal(r1.xp, 0);
  const r2 = claimChest(ready({ freezes: 1 }), 'teen', NOW, 0);
  assert.equal(r2.freezes, 2);
  assert.deepEqual(chestReward(ready({ freezes: 2 }), 'adult'), { freeze: false, bonusXp: CHEST_BONUS_XP });
  const r3 = claimChest(ready({ freezes: 2 }), 'adult', NOW, 0);
  assert.equal(r3.freezes, 2);
  assert.equal(r3.xp, 20);
  assert.equal(r3.activity[String(DAY)]!.xp, 80);
  assert.equal(r3.activity[String(DAY)]!.bonusXp, 20);
});

test('kids also get the next sticker; owning all 40 is safe', () => {
  const k = claimChest(ready(), 'kids', NOW, 0);
  assert.deepEqual(k.stickers, [STICKERS[0]!.id]);
  assert.equal(k.freezes, 1);
  const all = ready({ stickers: STICKERS.map((s) => s.id) });
  assert.equal(chestReward(all, 'kids').stickerId, undefined);
  const kAll = claimChest(all, 'kids', NOW, 0);
  assert.equal(kAll.stickers.length, 40);
  assert.equal(kAll.freezes, 1);
  assert.equal(chestReward(ready(), 'adult').stickerId, undefined);
});

test('questsFor keeps stored quests for the day; questBoard reports progress and chest', () => {
  const p = ready();
  assert.deepEqual(questsFor(p, 'p1', DAY, pro), p.quests!.items);
  assert.deepEqual(questsFor(p, 'p1', DAY + 1, pro), generateQuests('p1', DAY + 1, pro));
  const b = questBoard(p, 'p1', NOW, 0, pro);
  assert.equal(b.day, DAY);
  assert.equal(b.doneCount, 3);
  assert.equal(b.chest, 'ready');
  assert.equal(questBoard(emptyProgress(), 'p1', NOW, 0, pro).chest, 'locked');
});
