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

/** Quick match (kids) and Speed round (teens and adults). */
export interface MatchCopy {
  title: string;
  intro: string;
  start: string;
  wordTile: string;
  matchTile: string;
  selected: string;
  secondsLeft: (n: number) => string;
  timeLeftLabel: (n: number) => string;
  hurry: string;
  matched: (n: number) => string;
  combo: (n: number) => string;
  headline: (n: number) => string;
  matchedSmall: string;
  percentRight: (pct: number) => string;
  newBest: string;
  newBestBody: (n: number, prev: number) => string;
  best: (n: number) => string;
  bestCombo: (n: number) => string;
  locked: (need: number) => string;
  lockedTitle: string;
  lockedBody: string;
  toLessons: string;
  again: string;
  back: string;
  stop: string;
  howTo: string;
  xpNote: string;
}

const matchPro: MatchCopy = {
  title: 'Speed round',
  intro: 'Match each word to its meaning before the 60 seconds run out. Matched pairs are replaced with new ones.',
  start: 'Start',
  wordTile: 'Word',
  matchTile: 'Meaning',
  selected: 'selected',
  secondsLeft: (n) => `${n} s`,
  timeLeftLabel: (n) => plural(n, '1 second left', '{n} seconds left'),
  hurry: '10 seconds left',
  matched: (n) => `${n} matched`,
  combo: (n) => `Combo x${n}`,
  headline: (n) => plural(n, 'You matched 1 pair.', 'You matched {n} pairs.'),
  matchedSmall: 'matched',
  percentRight: (pct) => `${pct}% right`,
  newBest: 'New best!',
  newBestBody: (n, prev) => (prev > 0 ? `${n} matches beats your best of ${prev}.` : `${n} matches is your first best. Try to beat it.`),
  best: (n) => `Best: ${n}`,
  bestCombo: (n) => `Best combo x${n}`,
  locked: (need) => plural(need, 'Learn 1 more word to unlock', 'Learn {n} more words to unlock'),
  lockedTitle: 'Speed round is locked',
  lockedBody: 'Speed rounds use words you have met in lessons. Finish a few more lessons to open it.',
  toLessons: 'Go to the course',
  again: 'Play again',
  back: 'Back to practice',
  stop: 'Stop',
  howTo: 'Tap a word, then tap its meaning.',
  xpNote: 'One XP per match, up to 20 a round and 60 a day.',
};

const matchKids: MatchCopy = {
  title: 'Quick match',
  intro: 'Find the picture for each word. Tap a word to hear it!',
  start: "Let's go!",
  wordTile: 'Word',
  matchTile: 'Picture',
  selected: 'picked',
  secondsLeft: (n) => `${n}`,
  timeLeftLabel: (n) => plural(n, '1 second left', '{n} seconds left'),
  hurry: 'Nearly done!',
  matched: (n) => `${n}`,
  combo: (n) => `x${n}`,
  headline: (n) => (n === 0 ? 'Good try!' : plural(n, 'You matched 1!', 'You matched {n}!')),
  matchedSmall: 'matched',
  percentRight: (pct) => `${pct}%`,
  newBest: 'New best!',
  newBestBody: (n) => `${n} is your best ever. Hooray!`,
  best: (n) => `Best: ${n}`,
  bestCombo: (n) => `Best run: ${n}`,
  locked: (need) => plural(need, 'Learn 1 more word to unlock', 'Learn {n} more words to unlock'),
  lockedTitle: 'Quick match is nearly ready!',
  lockedBody: 'Play more lessons to meet new words. Then you can match them here.',
  toLessons: 'Back to the map',
  again: 'Play again!',
  back: 'Back to the map',
  stop: 'Stop',
  howTo: 'Tap a word, then its picture.',
  xpNote: '',
};

export const matchCopy = { pro: matchPro, kids: matchKids } as const;

export function matchCopyFor(isKids: boolean): MatchCopy {
  return isKids ? matchKids : matchPro;
}

/** Practice tools grid (teens and adults only). */
export const toolsCopy = {
  heading: 'Practice tools',
  spelling: 'Spelling',
  spellingDue: (n: number) => plural(n, '1 word to redo', '{n} words to redo'),
  spellingKnown: (k: number, n: number) => `${k} of ${n} known`,
  speed: 'Speed round',
  speedNew: 'Match words in 60 seconds',
  speedBest: (n: number) => `Best: ${n} matches`,
  words: 'My words',
  wordsCount: (n: number) => plural(n, '1 word', '{n} words'),
  wordsWeak: (n: number) => plural(n, '1 weak word', '{n} weak words'),
  mistakes: 'Fix mistakes',
  mistakesCount: (n: number) => plural(n, '1 mistake to fix', '{n} mistakes to fix'),
  mistakesNone: 'Nothing to fix',
};

/** My words, weak-word review and Fix mistakes (teens and adults only). */
export const wordsCopy = {
  title: 'My words',
  subtitle: (n: number) => plural(n, '1 word in this course', '{n} words in this course'),
  search: 'Search words',
  filterLabel: 'Show',
  all: 'All',
  weak: 'Weak',
  known: 'Known',
  counts: (weak: number, known: number) => `${weak} weak · ${known} known`,
  strength: { new: 'New', learning: 'Learning', strong: 'Strong', known: 'Known' },
  play: (w: string) => `Play ${w}`,
  practiseWeak: 'Practise weak words',
  noWeak: 'No weak words right now',
  emptyTitle: 'No words yet',
  emptyBody: 'Words you meet in lessons show up here with how well you know them.',
  noMatchTitle: 'Nothing matches',
  noMatchBody: 'Try another word or switch the filter.',
  noMeaning: 'No meaning saved',
  weakTitle: 'Weak words',
  weakEmptyTitle: 'No weak words',
  weakEmptyBody: 'Words you find hard in review show up here. Keep it up.',
  weakDone: (n: number) => plural(n, 'You practised 1 weak word.', 'You practised {n} weak words.'),
  toWords: 'Back to my words',
  mistakesTitle: 'Fix mistakes',
  toFix: (n: number) => `${n} to fix`,
  mistakesEmptyTitle: 'Nothing to fix',
  mistakesEmptyBody: 'Questions you get wrong in lessons in this course come back here so you can try them again.',
  fixed: (n: number) => (n === 0 ? 'Not fixed yet' : plural(n, 'You fixed 1 mistake', 'You fixed {n} mistakes')),
  stillToFix: (n: number) => (n === 0 ? 'Your mistakes list is clear.' : plural(n, '1 is still on your list.', '{n} are still on your list.')),
  backToPractice: 'Back to practice',
  fixMore: 'Fix more',
};

/** Family league (teens and adults) and Family cup (kids). */
export interface LeagueCopy {
  title: string;
  subtitle: string;
  unit: string;
  points: (n: number) => string;
  activeDays: (n: number) => string;
  daysLeft: (n: number) => string;
  you: string;
  yourRank: (rank: number, of: number) => string;
  seeAll: string;
  lastWeekWon: (names: string[]) => string;
  lastWeekNobody: string;
  weeksWon: (n: number) => string;
  needTwo: string;
  needTwoBody: string;
  addMember: string;
  notTakingPart: string;
  notTakingPartBody: string;
  join: string;
  placeName: (rank: number) => string;
  steady: string;
  howItWorks: string;
  board: string;
  settingLabel: string;
  settingDesc: (name: string) => string;
  gateReason: string;
}

const ORDINALS = ['1st', '2nd', '3rd'];
const ordinal = (n: number): string => {
  if (n <= 3) return ORDINALS[n - 1]!;
  const tens = n % 100;
  return `${n}${tens >= 11 && tens <= 13 ? 'th' : n % 10 === 1 ? 'st' : n % 10 === 2 ? 'nd' : n % 10 === 3 ? 'rd' : 'th'}`;
};
const joinNames = (names: string[]): string => (names.length <= 1 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`);

const leaguePro: LeagueCopy = {
  title: 'Family league',
  subtitle: 'Everyone learning on this phone, this week',
  unit: 'XP',
  points: (n) => `${n} XP`,
  activeDays: (n) => plural(n, '1 day active', '{n} days active'),
  daysLeft: (n) => (n <= 1 ? 'Last day' : `${n} days left`),
  you: 'You',
  yourRank: (rank, of) => `You are ${ordinal(rank)} of ${of}`,
  seeAll: 'See all',
  lastWeekWon: (names) => (names.length > 1 ? `Last week: ${joinNames(names)} shared first` : `Last week: ${names[0]} won`),
  lastWeekNobody: 'Last week: nobody practised',
  weeksWon: (n) => `Weeks won: ${n}`,
  needTwo: 'Add a family member to start a league',
  needTwoBody: 'The league compares the weekly XP of everyone learning on this phone.',
  addMember: 'Add a family member',
  notTakingPart: 'You are not in the league',
  notTakingPartBody: 'Your XP is hidden from the board. Turn the league back on to join this week.',
  join: 'Join the league',
  placeName: (rank) => ordinal(rank),
  steady: 'Steady',
  howItWorks: 'Weeks run Monday to Sunday. Up to 300 XP a day counts, so steady practice beats one long session.',
  board: 'This week',
  settingLabel: 'Family league',
  settingDesc: (name) => `Show ${name}'s weekly XP on a board with the other learners on this phone.`,
  gateReason: 'A grown-up must approve opening the learners page.',
};

const leagueKids: LeagueCopy = {
  title: 'Family cup',
  subtitle: 'Who played most this week?',
  unit: 'points',
  points: (n) => plural(n, '1 point', '{n} points'),
  activeDays: (n) => plural(n, 'Played 1 day', 'Played {n} days'),
  daysLeft: (n) => (n <= 1 ? 'Last day!' : `${n} days to go`),
  you: 'You',
  yourRank: (rank) => `You are ${ordinal(rank)}!`,
  seeAll: 'See the cup',
  lastWeekWon: (names) => (names.length > 1 ? `Last week: ${joinNames(names)} won together` : `Last week: ${names[0]} won`),
  lastWeekNobody: 'Last week: nobody played',
  weeksWon: (n) => `Cups won: ${n}`,
  needTwo: 'Add a family member to start a league',
  needTwoBody: 'Ask a grown-up to add someone. Then you can play for the cup together!',
  addMember: 'Add someone',
  notTakingPart: 'The cup is turned off',
  notTakingPartBody: 'A grown-up can turn it on in Settings.',
  join: 'Turn it on',
  placeName: (rank) => ordinal(rank),
  steady: 'Medal for 3 days!',
  howItWorks: 'Play on 3 days this week to win a medal. Everyone can get one!',
  board: 'This week',
  settingLabel: 'Family cup',
  settingDesc: (name) => `Show ${name}'s weekly points on a board with the other learners on this phone.`,
  gateReason: 'A grown-up must approve opening the learners page.',
};

export const leagueCopy = { pro: leaguePro, kids: leagueKids } as const;

export function leagueCopyFor(isKids: boolean): LeagueCopy {
  return isKids ? leagueKids : leaguePro;
}
