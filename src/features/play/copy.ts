/**
 * Copy for the play features (streak freezes and calendar, daily quests and chest). Pure, no React.
 * `pro` is teen and adult wording; `kids` is short and warm, and calls a freeze a "Shield".
 */
import type { QuestKind } from '../../core/engine/progress';

const plural = (n: number, one: string, many: string): string => (n === 1 ? one : many.replace('{n}', String(n)));

export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] as const;
export const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const;
export const WEEKDAY_SHORT = ['M', 'T', 'W', 'T', 'F', 'S', 'S'] as const;

export interface PlayCopy {
  freezeName: string;
  freezes: (n: number) => string;
  freezesNone: string;
  freezeOf: (n: number, max: number) => string;
  calendarTitle: string;
  calendarHint: string;
  streakDays: (n: number) => string;
  best: (n: number) => string;
  prevMonth: string;
  nextMonth: string;
  monthCount: (n: number) => string;
  legendPractised: string;
  legendFrozen: string;
  legendToday: string;
  pendingTitle: string;
  pending: (days: number) => string;
  howToEarn: (max: number) => string;
  close: string;
  state: { practised: string; frozen: string; pending_freeze: string; missed: string; today: string; todayDone: string; future: string };
  milestoneTitle: (n: number) => string;
  milestoneBody: (n: number) => string;
  questsTitle: string;
  questsCount: (done: number, total: number) => string;
  quest: (kind: QuestKind, target: number) => string;
  questDone: string;
  chestTitle: string;
  chestLocked: string;
  chestReady: string;
  chestOpen: string;
  chestClaimed: string;
  holdsFreeze: string;
  holdsXp: (n: number) => string;
  holdsSticker: string;
  rewardTitle: string;
  rewardFreeze: string;
  rewardXp: (n: number) => string;
  rewardSticker: (label: string) => string;
  rewardOk: string;
  tabChestReady: string;
}

const pro: PlayCopy = {
  freezeName: 'Streak freeze',
  freezes: (n) => plural(n, '1 freeze', '{n} freezes'),
  freezesNone: 'No freezes',
  freezeOf: (n, max) => `${n} of ${max} freezes`,
  calendarTitle: 'Your streak',
  calendarHint: 'Opens your streak calendar',
  streakDays: (n) => plural(n, '1 day', '{n} days'),
  best: (n) => `Best: ${plural(n, '1 day', '{n} days')}`,
  prevMonth: 'Previous month',
  nextMonth: 'Next month',
  monthCount: (n) => (n === 0 ? 'No practice this month yet' : `Practised on ${plural(n, '1 day', '{n} days')} this month`),
  legendPractised: 'Practised',
  legendFrozen: 'Freeze used',
  legendToday: 'Today',
  pendingTitle: 'A freeze is holding your streak',
  pending: (days) => `${plural(days, 'A freeze covers the day', 'Freezes cover the {n} days')} you missed. Practise today to keep your streak.`,
  howToEarn: (max) => `A freeze saves your streak on a day you miss. Win one from the daily quest chest. You can hold ${max}.`,
  close: 'Done',
  state: { practised: 'practised', frozen: 'freeze used', pending_freeze: 'a freeze will cover this day', missed: 'missed', today: 'today, not practised yet', todayDone: 'today, practised', future: 'coming up' },
  milestoneTitle: (n) => `${n}-day streak!`,
  milestoneBody: (n) => `You have practised ${n} days in a row. Keep it going.`,
  questsTitle: 'Daily quests',
  questsCount: (done, total) => `${done} of ${total} done`,
  quest: (kind, n) => {
    switch (kind) {
      case 'xp':
        return `Earn ${n} XP`;
      case 'lessons':
        return plural(n, 'Finish a lesson', 'Finish {n} lessons');
      case 'perfect':
        return plural(n, 'Get 3 stars in a lesson', 'Get 3 stars in {n} lessons');
      case 'minutes':
        return plural(n, 'Practise for 1 minute', 'Practise for {n} minutes');
      case 'reviews':
        return plural(n, 'Review 1 word', 'Review {n} words');
      case 'spell':
        return plural(n, 'Spell 1 word', 'Spell {n} words');
      case 'speed':
        return plural(n, 'Play a speed round', 'Play {n} speed rounds');
      case 'fix':
        return plural(n, 'Fix 1 mistake', 'Fix {n} mistakes');
    }
  },
  questDone: 'Done',
  chestTitle: 'Reward chest',
  chestLocked: 'Finish all three quests to open it',
  chestReady: 'All quests done. Your chest is ready',
  chestOpen: 'Open',
  chestClaimed: 'Opened today. New quests tomorrow',
  holdsFreeze: 'Inside: a streak freeze',
  holdsXp: (n) => `Inside: ${n} bonus XP`,
  holdsSticker: ' and a sticker',
  rewardTitle: 'Chest opened',
  rewardFreeze: 'You got a streak freeze',
  rewardXp: (n) => `You got ${n} bonus XP`,
  rewardSticker: (label) => `New sticker: ${label}`,
  rewardOk: 'Nice',
  tabChestReady: 'chest ready to open',
};

const kids: PlayCopy = {
  freezeName: 'Shield',
  freezes: (n) => plural(n, '1 shield', '{n} shields'),
  freezesNone: 'No shields',
  freezeOf: (n, max) => `${n} of ${max} shields`,
  calendarTitle: 'Your days',
  calendarHint: 'Shows the days you played',
  streakDays: (n) => plural(n, '1 day', '{n} days'),
  best: (n) => `Best: ${plural(n, '1 day', '{n} days')}`,
  prevMonth: 'Month before',
  nextMonth: 'Month after',
  monthCount: (n) => (n === 0 ? 'Play today to fill a day!' : `You played on ${plural(n, '1 day', '{n} days')}!`),
  legendPractised: 'Played',
  legendFrozen: 'Shield',
  legendToday: 'Today',
  pendingTitle: 'Your shield saved your streak!',
  pending: () => 'Play today to keep it going.',
  howToEarn: (max) => `A shield keeps your streak safe on a day you miss. Win one in the quest chest. You can keep ${max}.`,
  close: 'OK!',
  state: { practised: 'played', frozen: 'shield', pending_freeze: 'shield is keeping this day safe', missed: 'no play', today: 'today', todayDone: 'today, played', future: 'not yet' },
  milestoneTitle: (n) => `${n} days in a row!`,
  milestoneBody: () => 'You played every day. Amazing!',
  questsTitle: "Today's quests",
  questsCount: (done, total) => `${done} / ${total}`,
  quest: (kind, n) => {
    switch (kind) {
      case 'lessons':
        return plural(n, 'Play a lesson', 'Play {n} lessons');
      case 'perfect':
        return plural(n, 'Get 3 stars on a lesson', 'Get 3 stars on {n} lessons');
      case 'spell':
        return plural(n, 'Spell 1 word', 'Spell {n} words');
      case 'speed':
        return plural(n, 'Play Quick match', 'Play Quick match {n} times');
      case 'minutes':
        return plural(n, 'Learn for 1 minute', 'Learn for {n} minutes');
      case 'xp':
        return `Win ${n} points`;
      case 'reviews':
        return plural(n, 'Look at 1 word again', 'Look at {n} words again');
      case 'fix':
        return plural(n, 'Fix 1 mistake', 'Fix {n} mistakes');
    }
  },
  questDone: 'Done!',
  chestTitle: 'Treasure chest',
  chestLocked: 'Do all 3 quests to open it!',
  chestReady: 'Your chest is ready!',
  chestOpen: 'Open it!',
  chestClaimed: 'You opened it! More quests tomorrow.',
  holdsFreeze: 'Inside: a shield',
  holdsXp: (n) => `Inside: ${n} bonus points`,
  holdsSticker: ' and a sticker!',
  rewardTitle: 'Yay! Look what you got',
  rewardFreeze: 'A shield for your streak!',
  rewardXp: (n) => `${n} bonus points!`,
  rewardSticker: (label) => `New sticker: ${label}!`,
  rewardOk: 'Yay!',
  tabChestReady: 'chest is ready',
};

export const playCopy = { pro, kids } as const;

/** The copy for a track's look. */
export function playCopyFor(isKids: boolean): PlayCopy {
  return isKids ? kids : pro;
}
