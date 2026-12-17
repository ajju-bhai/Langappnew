import { test } from 'node:test';
import assert from 'node:assert/strict';
import { familyLeague, localDay, emptyProgress, type LeagueEntry, type Progress } from '../src/core';
import { ICONS } from '../src/icons/names';
import { lastWeekLine, leagueAward, leagueCardMode, leagueCardRows, leagueFootLine, leagueRowLabel } from '../src/features/play/logic';
import { leagueCopy } from '../src/features/play/copy';

const WED = Date.UTC(2026, 5, 10, 12);
const monday = localDay(WED, 0) - 2;
const prof = (id: string, name: string): LeagueEntry['profile'] => ({ id, name, track: 'adult', avatar: 'initial' });
const act = (days: Record<number, number>): Progress => {
  const p = emptyProgress();
  for (const [d, xp] of Object.entries(days)) p.activity[String(Number(d))] = { xp, lessons: xp > 0 ? 1 : 0, minutes: xp > 0 ? 5 : 0 };
  return p;
};

test('top three get a trophy and medals, only with some XP; ties share the award', () => {
  assert.equal(leagueAward({ rank: 1, xp: 40, steady: false }, false)?.icon, 'trophy');
  assert.equal(leagueAward({ rank: 2, xp: 40, steady: false }, false)?.kind, 'silver');
  assert.equal(leagueAward({ rank: 3, xp: 1, steady: false }, false)?.kind, 'bronze');
  assert.equal(leagueAward({ rank: 1, xp: 0, steady: false }, false), undefined, 'nobody wins with no XP');
  assert.equal(leagueAward({ rank: 4, xp: 10, steady: true }, false), undefined, 'teens and adults: no steady medal');
  assert.equal(leagueAward({ rank: 5, xp: 10, steady: true }, true)?.kind, 'steady', 'kids: 3+ days earns a medal');
  for (const a of [leagueAward({ rank: 1, xp: 1, steady: false }, true), leagueAward({ rank: 6, xp: 1, steady: true }, true)]) assert.ok(a && a.icon in ICONS);
});

test('card rows are the top three plus your own row when you are further down', () => {
  const entries = ['a', 'b', 'c', 'd', 'e'].map((id, i) => ({ profile: prof(id, id.toUpperCase()), progress: act({ [monday]: 100 - i * 10 }) }));
  const board = familyLeague(entries, WED, 0, 'e');
  const { top, me } = leagueCardRows(board);
  assert.deepEqual(top.map((r) => r.profileId), ['a', 'b', 'c']);
  assert.equal(me?.profileId, 'e');
  assert.equal(leagueCardRows(familyLeague(entries, WED, 0, 'b')).me, undefined);
});

test('last week line names the winner, shared winners, or nobody', () => {
  assert.equal(lastWeekLine([{ name: 'Mia' }], false), 'Last week: Mia won');
  assert.equal(lastWeekLine([{ name: 'Mia' }, { name: 'Ajaai' }], false), 'Last week: Mia and Ajaai shared first');
  assert.equal(lastWeekLine([], true), 'Last week: nobody played');
  assert.equal(lastWeekLine([], false, false), undefined);
});

test('row label reads place, name, you, track, XP, days and award', () => {
  const board = familyLeague([{ profile: prof('a', 'Mia'), progress: act({ [monday]: 50, [monday + 1]: 10 }) }, { profile: prof('b', 'Raj'), progress: act({}) }], WED, 0, 'a');
  assert.equal(leagueRowLabel(board.rows[0]!, false, 'Adult'), '1st, Mia, you, Adult, 60 XP, 2 days active, trophy');
  assert.equal(leagueRowLabel(board.rows[1]!, true, 'Adult'), '2nd, Raj, Adult, 0 points, Played 0 days');
});

test('card mode: hidden when opted out, asks for a second learner, else the board', () => {
  assert.equal(leagueCardMode(3, false), 'hidden');
  assert.equal(leagueCardMode(1, true), 'need_two');
  assert.equal(leagueCardMode(2, true), 'board');
  assert.equal(leagueCopy.pro.needTwo, 'Add a family member to start a league');
  assert.equal(leagueCopy.kids.needTwo, leagueCopy.pro.needTwo);
  assert.equal(leagueCopy.pro.daysLeft(1), 'Last day');
  assert.equal(leagueCopy.kids.yourRank(12, 14), 'You are 12th!');
  assert.equal(leagueCopy.pro.yourRank(22, 30), 'You are 22nd of 30');
});

test('foot line joins sentences without doubled punctuation', () => {
  assert.equal(leagueFootLine(['You are 2nd!', 'Last week: Ajay won']), 'You are 2nd! Last week: Ajay won');
  assert.equal(leagueFootLine(['You are 1st of 3', 'Last week: Ajay won']), 'You are 1st of 3. Last week: Ajay won');
  assert.equal(leagueFootLine([undefined, 'Last week: nobody played']), 'Last week: nobody played');
  assert.equal(leagueFootLine(['Done.', '', 'Next']), 'Done. Next');
  assert.equal(leagueFootLine([]), '');
});
