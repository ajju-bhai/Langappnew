/** Pure helpers for the streak calendar and daily quests UI (no React). */
import type { CalendarCell } from '../../../core/play/calendar';
import { dateOfEpochDay } from '../../../core/play/calendar';
import { mondayIndex } from '../../../core/play/random';
import { streakMilestone, type QuestKind } from '../../../core/engine/progress';
import type { ChestReward, ChestState } from '../../../core/play/quests';
import type { IconName } from '../../../icons/names';
import { MONTHS, WEEKDAYS, playCopyFor } from '../copy';

/** How far back the calendar arrows go. */
export const CALENDAR_MONTHS_BACK = 12;
/** Gap between calendar cells (dp). */
export const CALENDAR_GAP = 4;

/** Width of one day cell: seven cells and six gaps fill the sheet's inner width. Never below 28dp. */
export function calendarCellSize(windowWidth: number, gutter = 20, gap = CALENDAR_GAP, maxWidth = 640): number {
  const inner = Math.min(windowWidth, maxWidth) - gutter * 2;
  return Math.max(28, Math.floor((inner - gap * 6) / 7));
}

export function monthTitle(year: number, month0: number): string {
  return `${MONTHS[((month0 % 12) + 12) % 12]} ${year}`;
}

/** Screen reader label of one day cell, e.g. "Thursday 17 December: practised". Outside cells get none. */
export function calendarCellLabel(cell: CalendarCell, kids: boolean): string | undefined {
  if (cell.state === 'outside') return undefined;
  const c = playCopyFor(kids);
  const { month0, date } = dateOfEpochDay(cell.day);
  const when = `${WEEKDAYS[mondayIndex(cell.day)]} ${date} ${MONTHS[month0]}`;
  const state = cell.state === 'practised' && cell.isToday ? c.state.todayDone : c.state[cell.state];
  return `${when}: ${state}`;
}

/** Days practised (or played) in the shown month. */
export function practisedInMonth(weeks: CalendarCell[][]): number {
  return weeks.flat().filter((c) => c.state === 'practised').length;
}

export interface MilestoneBanner {
  tone: 'success';
  title: string;
  message: string;
}

/**
 * The results screen banner for a streak milestone (3, 7, 14, 30 ...). `prevStreak` is the raw route param;
 * no param means no banner (an old link must not celebrate by mistake).
 */
export function milestoneBanner(prevStreak: string | undefined, streakNow: number, kids: boolean): MilestoneBanner | undefined {
  if (prevStreak === undefined || prevStreak === '') return undefined;
  const before = Number(prevStreak);
  if (!Number.isFinite(before)) return undefined;
  const hit = streakMilestone(before, streakNow);
  if (hit === undefined) return undefined;
  const c = playCopyFor(kids);
  return { tone: 'success', title: c.milestoneTitle(hit), message: c.milestoneBody(hit) };
}

/** Icon for each quest kind (all exist in the icon map). */
export const QUEST_ICON: Record<QuestKind, IconName> = {
  xp: 'star',
  lessons: 'book',
  perfect: 'trophy',
  minutes: 'timer',
  reviews: 'cards',
  spell: 'pencil',
  speed: 'rocket',
  fix: 'repeat',
};

/** IconBadge tone for each quest kind (pro look). */
export const QUEST_TONE: Record<QuestKind, 'warning' | 'primary' | 'success' | 'info' | 'secondary' | 'writing' | 'speaking' | 'grammar'> = {
  xp: 'warning',
  lessons: 'primary',
  perfect: 'success',
  minutes: 'info',
  reviews: 'secondary',
  spell: 'writing',
  speed: 'speaking',
  fix: 'grammar',
};

/** One quest row as the screen reader reads it: "Finish 2 lessons, 1 of 2" or "..., done". */
export function questRowLabel(kind: QuestKind, target: number, value: number, done: boolean, kids: boolean): string {
  const c = playCopyFor(kids);
  return `${c.quest(kind, target)}, ${done ? c.questDone : `${Math.min(value, target)} of ${target}`}`;
}

/** The line under the chest for its state. */
export function chestLine(state: ChestState, kids: boolean): string {
  const c = playCopyFor(kids);
  return state === 'ready' ? c.chestReady : state === 'claimed' ? c.chestClaimed : c.chestLocked;
}

/** What the opened chest gave, one line each (freeze or XP, then a sticker for kids). */
export function rewardLines(reward: ChestReward, kids: boolean, stickerLabel?: string): string[] {
  const c = playCopyFor(kids);
  const out = [reward.freeze ? c.rewardFreeze : c.rewardXp(reward.bonusXp)];
  if (reward.stickerId && stickerLabel) out.push(c.rewardSticker(stickerLabel));
  return out;
}

/** What a closed chest holds, e.g. "Inside: a shield and a sticker!". */
export function chestPreview(reward: ChestReward, kids: boolean): string {
  const c = playCopyFor(kids);
  return `${reward.freeze ? c.holdsFreeze : c.holdsXp(reward.bonusXp)}${reward.stickerId ? c.holdsSticker : ''}`;
}

export * from './match';
export * from './league';
