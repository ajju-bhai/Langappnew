/** Pure helpers for the family league screens and cards (no React). */
import type { LeagueBoard, LeagueRow } from '../../../core/play/league';
import type { IconName } from '../../../icons/names';
import { leagueCopyFor } from '../copy';

/** A league needs at least this many learners taking part. */
export const LEAGUE_MIN_PLAYERS = 2;
/** Rows shown on the league card. */
export const LEAGUE_CARD_ROWS = 3;

export type LeagueAwardKind = 'gold' | 'silver' | 'bronze' | 'steady';

export interface LeagueAward {
  kind: LeagueAwardKind;
  icon: IconName;
}

/**
 * The award beside a row: a trophy for first place, medals for second and third (only with some XP; ties share the
 * award). Kids framing: anyone who played on 3 or more days also gets a medal.
 */
export function leagueAward(row: Pick<LeagueRow, 'rank' | 'xp' | 'steady'>, kids: boolean): LeagueAward | undefined {
  if (row.xp > 0 && row.rank === 1) return { kind: 'gold', icon: 'trophy' };
  if (row.xp > 0 && row.rank === 2) return { kind: 'silver', icon: 'medal' };
  if (row.xp > 0 && row.rank === 3) return { kind: 'bronze', icon: 'medal' };
  if (kids && row.steady) return { kind: 'steady', icon: 'medal' };
  return undefined;
}

/** Rows for the card: the top three, plus the active learner's own row when they are further down. */
export function leagueCardRows(board: LeagueBoard, n = LEAGUE_CARD_ROWS): { top: LeagueRow[]; me?: LeagueRow } {
  const top = board.rows.slice(0, n);
  const me = board.rows.find((r) => r.isActive);
  return { top, me: me && !top.includes(me) ? me : undefined };
}

/** "Last week: Mia won", "... shared first", or "nobody practised"; undefined when there is no last week to show. */
export function lastWeekLine(winners: readonly Pick<LeagueRow, 'name'>[], kids: boolean, anyoneLastWeek = true): string | undefined {
  const c = leagueCopyFor(kids);
  if (winners.length) return c.lastWeekWon(winners.map((w) => w.name));
  return anyoneLastWeek ? c.lastWeekNobody : undefined;
}

/**
 * Joins short sentences into one line: "You are 2nd! Last week: Ajay won" (no "!." or ".." doubling). Parts that are
 * empty are skipped; a part that already ends in . ! or ? keeps its own mark.
 */
export function leagueFootLine(parts: readonly (string | undefined)[]): string {
  const xs = parts.map((p) => (p ?? '').trim()).filter((p) => p.length > 0);
  return xs.map((p, i) => (i < xs.length - 1 && !/[.!?]$/.test(p) ? `${p}.` : p)).join(' ');
}

/** A row as the screen reader reads it: "1st, Mia, you, Adult, 240 XP, 4 days active, trophy". */
export function leagueRowLabel(row: LeagueRow, kids: boolean, trackName: string): string {
  const c = leagueCopyFor(kids);
  const award = leagueAward(row, kids);
  const awardWord = award ? (award.kind === 'gold' ? 'trophy' : award.kind === 'steady' ? 'medal for playing 3 days' : 'medal') : undefined;
  return [c.placeName(row.rank), row.name, row.isActive ? c.you.toLowerCase() : undefined, trackName, c.points(row.xp), c.activeDays(row.activeDays), awardWord].filter(Boolean).join(', ');
}

/** Does the card show the board, ask for a second learner, or stay hidden (this learner opted out)? */
export function leagueCardMode(players: number, takingPart: boolean): 'board' | 'need_two' | 'hidden' {
  if (!takingPart) return 'hidden';
  return players >= LEAGUE_MIN_PLAYERS ? 'board' : 'need_two';
}
