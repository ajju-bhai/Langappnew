/** Daily quests and the reward chest. Three quests a day per learner, the same all day, counted over every language. Pure TS. */
import type { AgeTrack } from '../content/types';
import { activityOn, awardSticker, bumpActivity, localDay, MAX_FREEZES, type ActivityDay, type Progress, type QuestItem, type QuestKind } from '../engine/progress';
import { STICKERS } from '../engine/stickers';
import { hashSeed, rngFrom, shuffleWith } from './random';

export type { QuestItem, QuestKind, QuestsRecord } from '../engine/progress';

/** Quests per day. */
export const QUESTS_PER_DAY = 3;
/** XP in the chest when the learner already holds the most freezes. */
export const CHEST_BONUS_XP = 20;

export interface QuestContext {
  track: AgeTrack;
  /** Teen/adult daily goal in minutes (default 10). */
  dailyMinutes?: number;
  /** Kids daily limit set by a parent (null/undefined = none). */
  limitMinutes?: number | null;
  /** The learner has review cards (in any language). */
  hasReviewCards: boolean;
  /** The current course has spelling words. */
  hasSpelling: boolean;
  /** Quick match is unlocked in the current course. */
  canMatch: boolean;
  /** Mistakes waiting to be fixed in the current course. */
  mistakeCount: number;
}

/** Quests that normal lessons finish, so every day has at least one. */
const EASY: Record<'kids' | 'pro', readonly QuestKind[]> = { pro: ['xp', 'lessons'], kids: ['lessons', 'minutes'] };

function targetFor(kind: QuestKind, ctx: QuestContext): number {
  const kids = ctx.track === 'kids';
  const minutes = Math.max(1, ctx.dailyMinutes ?? 10);
  switch (kind) {
    case 'xp':
      return Math.max(30, minutes * 3);
    case 'lessons':
      return 2;
    case 'perfect':
      return 1;
    case 'minutes':
      return kids ? Math.max(1, Math.min(10, ctx.limitMinutes ?? 10)) : minutes;
    case 'reviews':
      return 10;
    case 'spell':
      return kids ? 5 : 8;
    case 'speed':
      return 1;
    case 'fix':
      return 3;
  }
}

/** Quest kinds this learner can do today. Kids never get xp, reviews or fix. */
export function eligibleQuestKinds(ctx: QuestContext): QuestKind[] {
  const kids = ctx.track === 'kids';
  const out: QuestKind[] = kids ? ['lessons', 'perfect', 'minutes'] : ['xp', 'lessons', 'perfect', 'minutes'];
  if (!kids && ctx.hasReviewCards) out.push('reviews');
  if (ctx.hasSpelling) out.push('spell');
  if (ctx.canMatch) out.push('speed');
  if (!kids && ctx.mistakeCount >= 3) out.push('fix');
  return out;
}

/** Three quests for a learner and local day, the same every time for the same inputs. One is always an easy one. */
export function generateQuests(profileId: string, day: number, ctx: QuestContext): QuestItem[] {
  const rnd = rngFrom(hashSeed(`${profileId}:${day}`));
  const pool = eligibleQuestKinds(ctx);
  const easy = EASY[ctx.track === 'kids' ? 'kids' : 'pro'].filter((k) => pool.includes(k));
  const first = shuffleWith(easy, rnd)[0]!;
  const rest = shuffleWith(
    pool.filter((k) => k !== first),
    rnd,
  ).slice(0, QUESTS_PER_DAY - 1);
  return [first, ...rest].map((kind) => ({ kind, target: targetFor(kind, ctx) }));
}

/** Today's stored quests, or freshly generated ones when the stored set is from another day. */
export function questsFor(progress: Progress, profileId: string, day: number, ctx: QuestContext): QuestItem[] {
  return progress.quests?.day === day ? progress.quests.items : generateQuests(profileId, day, ctx);
}

/** Progress of one quest from a day's activity counters. */
export function questProgress(q: QuestItem, a: ActivityDay | undefined): { value: number; done: boolean } {
  const d = a ?? { xp: 0, lessons: 0, minutes: 0 };
  let value: number;
  switch (q.kind) {
    case 'xp':
      value = d.xp - (d.bonusXp ?? 0);
      break;
    case 'lessons':
      value = d.lessons;
      break;
    case 'perfect':
      value = d.perfect ?? 0;
      break;
    case 'minutes':
      value = d.minutes;
      break;
    case 'reviews':
      value = d.reviews ?? 0;
      break;
    case 'spell':
      value = d.spelled ?? 0;
      break;
    case 'speed':
      value = d.rounds ?? 0;
      break;
    case 'fix':
      value = d.fixed ?? 0;
      break;
  }
  value = Math.max(0, value);
  return { value: Math.min(value, q.target), done: value >= q.target };
}

export type ChestState = 'locked' | 'ready' | 'claimed';

/** locked until today's three quests are done, then ready, then claimed (once a day). */
export function chestState(progress: Progress, day: number): ChestState {
  const q = progress.quests;
  if (!q || q.day !== day || q.items.length === 0) return 'locked';
  if (q.claimedAt !== undefined) return 'claimed';
  const a = activityOn(progress, day);
  return q.items.every((it) => questProgress(it, a).done) ? 'ready' : 'locked';
}

export interface ChestReward {
  /** A streak freeze (when the learner holds fewer than the most). */
  freeze: boolean;
  /** XP instead of a freeze. */
  bonusXp: number;
  /** Kids: the next sticker (none when every sticker is owned). */
  stickerId?: string;
}

/** What the chest holds: a freeze while fewer than 2 are held, otherwise +20 XP; kids also get the next sticker. */
export function chestReward(progress: Progress, track: AgeTrack): ChestReward {
  const freeze = (progress.freezes ?? 0) < MAX_FREEZES;
  const sticker = track === 'kids' ? STICKERS.find((s) => !progress.stickers.includes(s.id)) : undefined;
  return { freeze, bonusXp: freeze ? 0 : CHEST_BONUS_XP, ...(sticker ? { stickerId: sticker.id } : {}) };
}

/** Open today's chest. Unchanged (same object) unless it is ready. */
export function claimChest(progress: Progress, track: AgeTrack, nowUTC: number, tzOffsetMinutes: number): Progress {
  const day = localDay(nowUTC, tzOffsetMinutes);
  if (chestState(progress, day) !== 'ready' || !progress.quests) return progress;
  const r = chestReward(progress, track);
  let next: Progress = { ...progress, quests: { ...progress.quests, claimedAt: nowUTC } };
  if (r.freeze) next.freezes = Math.min(MAX_FREEZES, (progress.freezes ?? 0) + 1);
  if (r.bonusXp) next = { ...next, xp: next.xp + r.bonusXp, activity: bumpActivity(next, day, { xp: r.bonusXp, bonusXp: r.bonusXp }) };
  if (r.stickerId) next = awardSticker(next, r.stickerId);
  return next;
}

export interface QuestRow extends QuestItem {
  value: number;
  done: boolean;
}

/** Today's quests with their progress, and the chest state. */
export function questBoard(progress: Progress, profileId: string, nowUTC: number, tzOffsetMinutes: number, ctx: QuestContext): { day: number; rows: QuestRow[]; chest: ChestState; doneCount: number } {
  const day = localDay(nowUTC, tzOffsetMinutes);
  const a = activityOn(progress, day);
  const rows = questsFor(progress, profileId, day, ctx).map((q) => ({ ...q, ...questProgress(q, a) }));
  const stored = progress.quests?.day === day;
  const chest = stored ? chestState(progress, day) : 'locked';
  return { day, rows, chest, doneCount: rows.filter((r) => r.done).length };
}
