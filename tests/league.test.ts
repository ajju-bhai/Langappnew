import { test } from 'node:test';
import assert from 'node:assert/strict';
import { familyLeague, leagueXp, leagueWinners, weekStartDay, weeksWon, localDay, emptyProgress, defaultPrefs, LEAGUE_DAILY_CAP, type LeagueEntry, type Progress, type UserProfile } from '../src/core';

const WED = Date.UTC(2026, 5, 10, 12); // Wednesday 10 June 2026
const today = localDay(WED, 0);
const monday = today - 2;

const prof = (id: string, name: string, track: UserProfile['track'] = 'adult', league?: boolean): LeagueEntry['profile'] => ({
  id, name, track, avatar: 'initial', prefs: { ...defaultPrefs(track), ...(league === undefined ? {} : { familyLeague: league }) },
});
const act = (days: Record<number, number>): Progress => {
  const p = emptyProgress();
  for (const [d, xp] of Object.entries(days)) p.activity[String(Number(d))] = { xp, lessons: xp > 0 ? 1 : 0, minutes: xp > 0 ? 5 : 0 };
  return p;
};

test('weeks run Monday to Sunday in local time', () => {
  assert.equal(weekStartDay(today), monday);
  assert.equal(weekStartDay(monday), monday);
  assert.equal(weekStartDay(monday + 6), monday, 'Sunday belongs to the same week');
  assert.equal(weekStartDay(monday + 7), monday + 7);
  // Sunday 23:30 in IST is still Sunday; in UTC it is Sunday 18:00. Monday 01:00 IST is Sunday 19:30 UTC.
  const sundayLate = Date.UTC(2026, 5, 14, 19, 30);
  assert.equal(weekStartDay(localDay(sundayLate, 0)), monday);
  assert.equal(weekStartDay(localDay(sundayLate, 330)), monday + 7, 'already Monday in India');
  const b = familyLeague([{ profile: prof('a', 'A'), progress: act({}) }], WED, 0, 'a');
  assert.equal(b.weekStart, monday);
  assert.equal(b.daysLeft, 5);
  assert.equal(familyLeague([], Date.UTC(2026, 5, 8, 12), 0, null).daysLeft, 7);
  assert.equal(familyLeague([], Date.UTC(2026, 5, 14, 12), 0, null).daysLeft, 1);
  assert.equal(familyLeague([], WED, 0, null, 1).daysLeft, 0);
});

test('league XP is capped per day and only counts this week', () => {
  const p = act({ [monday]: 500, [monday + 1]: 120, [monday - 1]: 900 });
  assert.equal(LEAGUE_DAILY_CAP, 300);
  assert.deepEqual(leagueXp(p, monday), { xp: 420, activeDays: 2 });
  assert.deepEqual(leagueXp(p, monday - 7), { xp: 300, activeDays: 1 });
});

test('ranking by XP then active days then name; ties share a rank', () => {
  const entries: LeagueEntry[] = [
    { profile: prof('a', 'Zed'), progress: act({ [monday]: 100 }) },
    { profile: prof('b', 'Amy', 'kids'), progress: act({ [monday]: 50, [monday + 1]: 50 }) },
    { profile: prof('c', 'Bob', 'teen'), progress: act({ [monday]: 50, [monday + 1]: 50 }) },
    { profile: prof('d', 'Cat'), progress: act({}) },
  ];
  const b = familyLeague(entries, WED, 0, 'c');
  assert.deepEqual(b.rows.map((r) => [r.name, r.rank]), [['Amy', 1], ['Bob', 1], ['Zed', 3], ['Cat', 4]]);
  assert.equal(b.rows.find((r) => r.profileId === 'c')!.isActive, true);
  assert.equal(b.rows[0]!.steady, false);
  assert.deepEqual(leagueWinners(b).map((r) => r.name), ['Amy', 'Bob']);
});

test('learners who opt out are hidden', () => {
  const entries: LeagueEntry[] = [
    { profile: prof('a', 'A', 'adult', false), progress: act({ [monday]: 999 }) },
    { profile: prof('b', 'B'), progress: act({ [monday]: 10 }) },
  ];
  const b = familyLeague(entries, WED, 0, 'a');
  assert.deepEqual(b.rows.map((r) => r.profileId), ['b']);
  assert.equal(weeksWon('a', entries, WED + 7 * 86_400_000, 0), 0);
});

test('last week winner, weeks won and a week where nobody practised', () => {
  const entries: LeagueEntry[] = [
    { profile: prof('a', 'A'), progress: act({ [monday - 7]: 80, [monday - 14]: 10, [monday - 13]: 5, [monday - 12]: 5 }) },
    { profile: prof('b', 'B', 'kids'), progress: act({ [monday - 7]: 20, [monday - 14]: 90 }) },
  ];
  const last = familyLeague(entries, WED, 0, 'a', 1);
  assert.deepEqual(leagueWinners(last).map((r) => r.profileId), ['a']);
  assert.equal(familyLeague(entries, WED, 0, 'a', 2).rows.find((r) => r.profileId === 'a')!.steady, true, '3 active days earn the steady medal');
  assert.equal(weeksWon('a', entries, WED, 0), 1);
  assert.equal(weeksWon('b', entries, WED, 0), 1);
  assert.deepEqual(leagueWinners(familyLeague(entries, WED, 0, 'a', 3)), [], 'nobody active: no winner');
  assert.deepEqual(leagueWinners(familyLeague(entries, WED, 0, 'a')), [], 'this week nobody has XP yet');
});
