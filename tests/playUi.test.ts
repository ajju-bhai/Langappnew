import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyProgress, localDay, streakCalendar, epochDayOf, type Progress } from '../src/core';
import { ICONS } from '../src/icons/names';
import {
  CALENDAR_GAP,
  QUEST_ICON,
  calendarCellLabel,
  calendarCellSize,
  chestLine,
  chestPreview,
  milestoneBanner,
  monthTitle,
  practisedInMonth,
  questRowLabel,
  rewardLines,
} from '../src/features/play/logic';
import { playCopy } from '../src/features/play/copy';

const NOW = Date.UTC(2026, 11, 17, 12); // Thursday 17 Dec 2026
const today = localDay(NOW, 0);

test('calendar cells fill a 360dp and a 320dp phone, seven to a row', () => {
  for (const w of [320, 360, 412]) {
    const cell = calendarCellSize(w);
    assert.ok(cell * 7 + CALENDAR_GAP * 6 <= w - 40, `fits at ${w}`);
    assert.ok(cell >= 34, `big enough to tap-read at ${w}`);
  }
  assert.equal(calendarCellSize(320), 36);
  assert.equal(calendarCellSize(2000), calendarCellSize(640), 'capped by the sheet width');
});

test('month title and cell labels name the day and its state', () => {
  assert.equal(monthTitle(2026, 11), 'December 2026');
  assert.equal(monthTitle(2027, 0), 'January 2027');
  const p: Progress = { ...emptyProgress(), streak: { count: 3, lastDayUTC: today }, frozenDays: [today - 3], activity: { [String(today - 1)]: { xp: 10, lessons: 1, minutes: 5 } } };
  const weeks = streakCalendar(p, 2026, 11, NOW, 0);
  const cells = weeks.flat();
  const todayCell = cells.find((c) => c.isToday)!;
  assert.equal(calendarCellLabel(todayCell, false), 'Thursday 17 December: today, practised');
  const frozen = cells.find((c) => c.day === today - 3)!;
  assert.equal(calendarCellLabel(frozen, false), 'Monday 14 December: freeze used');
  assert.equal(calendarCellLabel(frozen, true), 'Monday 14 December: shield');
  const outside = cells.find((c) => c.state === 'outside');
  if (outside) assert.equal(calendarCellLabel(outside, false), undefined);
  assert.equal(practisedInMonth(weeks), 2);
  assert.equal(cells[0]!.day <= epochDayOf(2026, 11, 1), true);
});

test('milestone banner only when the streak crosses a milestone and the param is there', () => {
  assert.deepEqual(milestoneBanner('6', 7, false), { tone: 'success', title: '7-day streak!', message: 'You have practised 7 days in a row. Keep it going.' });
  assert.equal(milestoneBanner('6', 7, true)?.title, '7 days in a row!');
  assert.equal(milestoneBanner('7', 7, false), undefined, 'a second lesson the same day does not celebrate again');
  assert.equal(milestoneBanner(undefined, 7, false), undefined);
  assert.equal(milestoneBanner('', 3, false), undefined);
  assert.equal(milestoneBanner('abc', 3, false), undefined);
  assert.equal(milestoneBanner('2', 3, false)?.title, '3-day streak!');
});

test('every quest kind has an icon that exists and wording for both looks', () => {
  for (const [kind, icon] of Object.entries(QUEST_ICON)) {
    assert.ok(icon in ICONS, `${kind} icon ${icon}`);
    assert.ok(playCopy.pro.quest(kind as keyof typeof QUEST_ICON, 2).length > 0);
    assert.ok(playCopy.kids.quest(kind as keyof typeof QUEST_ICON, 2).length > 0);
  }
  assert.equal(playCopy.pro.quest('lessons', 2), 'Finish 2 lessons');
  assert.equal(playCopy.pro.quest('perfect', 1), 'Get 3 stars in a lesson');
  assert.equal(playCopy.kids.quest('speed', 1), 'Play Quick match');
  assert.equal(questRowLabel('lessons', 2, 1, false, false), 'Finish 2 lessons, 1 of 2');
  assert.equal(questRowLabel('spell', 5, 5, true, true), 'Spell 5 words, Done!');
});

test('chest wording, preview and reward lines', () => {
  assert.equal(chestLine('locked', false), playCopy.pro.chestLocked);
  assert.equal(chestLine('ready', true), playCopy.kids.chestReady);
  assert.equal(chestLine('claimed', false), playCopy.pro.chestClaimed);
  assert.equal(chestPreview({ freeze: true, bonusXp: 0 }, false), 'Inside: a streak freeze');
  assert.equal(chestPreview({ freeze: false, bonusXp: 20, stickerId: 'sticker-sun' }, true), 'Inside: 20 bonus points and a sticker!');
  assert.deepEqual(rewardLines({ freeze: true, bonusXp: 0 }, false), ['You got a streak freeze']);
  assert.deepEqual(rewardLines({ freeze: false, bonusXp: 20 }, false), ['You got 20 bonus XP']);
  assert.deepEqual(rewardLines({ freeze: true, bonusXp: 0, stickerId: 'sticker-sun' }, true, 'Sunny Day'), ['A shield for your streak!', 'New sticker: Sunny Day!']);
});

test('kids say shield, teens and adults say freeze', () => {
  assert.equal(playCopy.kids.freezes(2), '2 shields');
  assert.equal(playCopy.pro.freezes(1), '1 freeze');
  assert.equal(playCopy.pro.freezesNone, 'No freezes');
  assert.ok(!JSON.stringify(Object.values(playCopy.kids).filter((v) => typeof v === 'string')).toLowerCase().includes('freeze'));
});
