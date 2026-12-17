/** Family league: a weekly board (Monday to Sunday, local time) of every learner on this phone. Pure TS. */
import type { AgeTrack } from '../content/types';
import { localDay, type Progress, type UserProfile } from '../engine/progress';
import { mondayIndex } from './random';

/** XP counted per learner per day, so one long session cannot run away with the week. */
export const LEAGUE_DAILY_CAP = 300;
/** Kids get a "steady learner" medal for this many active days in a week. */
export const LEAGUE_STEADY_DAYS = 3;

/** Epoch-day index of the Monday that starts the week holding `day`. */
export function weekStartDay(day: number): number {
  return day - mondayIndex(day);
}

/** A learner's league XP (each day capped) and active days in the week starting `weekStart`. */
export function leagueXp(progress: Progress, weekStart: number): { xp: number; activeDays: number } {
  let xp = 0;
  let activeDays = 0;
  for (let d = weekStart; d < weekStart + 7; d++) {
    const a = progress.activity[String(d)];
    if (!a) continue;
    xp += Math.max(0, Math.min(LEAGUE_DAILY_CAP, a.xp));
    if (a.xp > 0 || a.lessons > 0 || a.minutes > 0) activeDays++;
  }
  return { xp, activeDays };
}

export interface LeagueEntry {
  profile: Pick<UserProfile, 'id' | 'name' | 'track' | 'avatar'> & { prefs?: { familyLeague?: boolean } };
  progress: Progress;
}

export interface LeagueRow {
  profileId: string;
  name: string;
  track: AgeTrack;
  avatar: string;
  xp: number;
  activeDays: number;
  /** 1-based; learners with the same XP and active days share a rank. */
  rank: number;
  isActive: boolean;
  /** Kids framing: practised on 3+ days this week. */
  steady: boolean;
}

export interface LeagueBoard {
  weekStart: number;
  /** Days left in the week including today (7 on Monday, 1 on Sunday); 0 for past weeks. */
  daysLeft: number;
  rows: LeagueRow[];
}

/** Does this learner take part (undefined = yes)? */
export function inLeague(profile: LeagueEntry['profile']): boolean {
  return profile.prefs?.familyLeague !== false;
}

/** The board for this week (`weekOffset` 0) or an earlier one (1 = last week). Opted-out learners are hidden. */
export function familyLeague(entries: readonly LeagueEntry[], nowUTC: number, tzOffsetMinutes: number, activeId: string | null, weekOffset = 0): LeagueBoard {
  const today = localDay(nowUTC, tzOffsetMinutes);
  const weekStart = weekStartDay(today) - 7 * weekOffset;
  const rows = entries
    .filter((e) => inLeague(e.profile))
    .map((e) => {
      const { xp, activeDays } = leagueXp(e.progress, weekStart);
      return { profileId: e.profile.id, name: e.profile.name, track: e.profile.track, avatar: e.profile.avatar, xp, activeDays, rank: 0, isActive: e.profile.id === activeId, steady: activeDays >= LEAGUE_STEADY_DAYS };
    })
    .sort((a, b) => b.xp - a.xp || b.activeDays - a.activeDays || a.name.localeCompare(b.name) || (a.profileId < b.profileId ? -1 : 1));
  rows.forEach((r, i) => {
    const prev = rows[i - 1];
    r.rank = prev && prev.xp === r.xp && prev.activeDays === r.activeDays ? prev.rank : i + 1;
  });
  return { weekStart, daysLeft: weekOffset === 0 ? weekStart + 7 - today : 0, rows };
}

/** Winners of a board: rank 1 with some XP (nobody wins a week where nobody practised). */
export function leagueWinners(board: LeagueBoard): LeagueRow[] {
  return board.rows.filter((r) => r.rank === 1 && r.xp > 0);
}

/** Past weeks (up to `maxWeeks` back, this week not counted) that this learner won or shared first place in. */
export function weeksWon(profileId: string, entries: readonly LeagueEntry[], nowUTC: number, tzOffsetMinutes: number, maxWeeks = 26): number {
  let won = 0;
  for (let w = 1; w <= maxWeeks; w++) if (leagueWinners(familyLeague(entries, nowUTC, tzOffsetMinutes, profileId, w)).some((r) => r.profileId === profileId)) won++;
  return won;
}
