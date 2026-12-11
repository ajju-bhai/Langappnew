import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseMarkdown, parseInline } from '../src/features/learn/logic/markdown';
import { makeTiles, placeTile, removeTile, placedLabels, bankTiles } from '../src/features/learn/logic/tiles';
import { splitCloze, fillCloze } from '../src/features/learn/logic/cloze';
import { conversationCursor, choiceTurnCount } from '../src/features/learn/logic/conversation';
import {
  cefrLadder, orderedOpenLessons, currentUnitIndex, lessonsToday, dailyTargetLessons, last7Days, nextIntervalLabel, conversationScenarios,
  overallAccuracy,
} from '../src/features/learn/logic/path';
import { getCourse, flattenUnits, emptyProgress, isUnitUnlocked, createCard, DAY_MS, type Progress } from '../src/core';

const NOW = Date.UTC(2026, 5, 10, 12, 0, 0);

test('markdown: headings, bold, bullets, paragraphs, tables', () => {
  const blocks = parseMarkdown('## Title\n\nSome **bold** and *it* text\ncontinues.\n\n- one\n- **two**\n\n| A | B |\n|---|---|\n| x | y |\n| z | w |');
  assert.deepEqual(blocks.map((b) => b.kind), ['heading', 'paragraph', 'bullets', 'table']);
  const p = blocks[1]!;
  assert.ok(p.kind === 'paragraph');
  assert.deepEqual(p.inlines.map((i) => [i.text, !!i.bold, !!i.italic]), [['Some ', false, false], ['bold', true, false], [' and ', false, false], ['it', false, true], [' text continues.', false, false]]);
  const t = blocks[3]!;
  assert.ok(t.kind === 'table');
  assert.equal(t.header.length, 2);
  assert.equal(t.rows.length, 2);
  assert.equal(t.rows[1]![0]![0]!.text, 'z');
  const b = blocks[2]!;
  assert.ok(b.kind === 'bullets' && b.items.length === 2 && b.items[1]![0]!.bold === true);
});

test('markdown: plain and empty input', () => {
  assert.deepEqual(parseMarkdown(''), []);
  assert.deepEqual(parseInline('plain'), [{ text: 'plain' }]);
});

test('tiles: shuffle is deterministic, complete, and move logic works', () => {
  const a = makeTiles(['I', 'am', 'Anna'], ['is'], 42);
  const b = makeTiles(['I', 'am', 'Anna'], ['is'], 42);
  assert.deepEqual(a, b);
  assert.equal(a.length, 4);
  assert.equal(new Set(a.map((t) => t.id)).size, 4);
  const dup = makeTiles(['the', 'the'], [], 1);
  assert.equal(new Set(dup.map((t) => t.id)).size, 2);
  let placed: string[] = [];
  placed = placeTile(placed, a[2]!.id);
  placed = placeTile(placed, a[0]!.id);
  placed = placeTile(placed, a[0]!.id); // no duplicate
  assert.equal(placed.length, 2);
  assert.deepEqual(placedLabels(a, placed), [a[2]!.label, a[0]!.label]);
  assert.equal(bankTiles(a, placed).length, 2);
  assert.deepEqual(removeTile(placed, a[2]!.id), [a[0]!.id]);
});

test('cloze split/fill', () => {
  assert.deepEqual(splitCloze('Good ___!'), { before: 'Good ', after: '!' });
  assert.equal(fillCloze('Good ___!', 'morning'), 'Good morning!');
  assert.deepEqual(splitCloze('no blank'), { before: 'no blank', after: '' });
});

test('conversation cursor', () => {
  const turns = [
    { speaker: 'npc' as const },
    { speaker: 'user' as const, choices: [1, 2] },
    { speaker: 'npc' as const },
    { speaker: 'user' as const, choices: [1] },
    { speaker: 'npc' as const },
  ];
  assert.equal(choiceTurnCount(turns), 2);
  assert.deepEqual(conversationCursor(turns, 0), { visible: 2, pendingChoiceTurn: 1, done: false });
  assert.deepEqual(conversationCursor(turns, 1), { visible: 4, pendingChoiceTurn: 3, done: false });
  assert.deepEqual(conversationCursor(turns, 2), { visible: 5, pendingChoiceTurn: null, done: true });
});

function progressWith(ids: string[], accuracy = 1, at = NOW): Progress {
  const p = emptyProgress();
  for (const id of ids) p.completedLessons[id] = { stars: 3, accuracy, attempts: 1, completedAt: at };
  return p;
}

test('path: ladder, ordering by goal, current unit', () => {
  const course = getCourse('en-adult')!;
  const units = flattenUnits(course);
  const fresh = emptyProgress();
  const ladder = cefrLadder(course, fresh);
  assert.equal(ladder.length, 7);
  assert.equal(ladder.find((r) => r.cefr === 'A1')!.status, 'current');
  assert.equal(ladder.find((r) => r.cefr === 'B2')!.hasContent, false);

  const flags = units.map((_, i) => isUnitUnlocked(units, i, fresh));
  assert.deepEqual(flags.slice(0, 2), [true, false]);
  const open = orderedOpenLessons(units, flags, fresh, 'work');
  assert.equal(open.length, units[0]!.lessons.length); // only unit 0 unlocked, goal doesn't match
  assert.equal(currentUnitIndex(units, flags, fresh), 0);

  const allIds = units.flatMap((u) => u.lessons.map((l) => l.id));
  const all = progressWith(allIds);
  const done = cefrLadder(course, all);
  assert.equal(done.find((r) => r.cefr === 'A1')!.status, 'done');
  assert.equal(done.find((r) => r.cefr === 'A2')!.status, 'done');
  assert.equal(done.filter((r) => r.status === 'current').length, 0);

  // Unlock everything by good accuracy: goal order puts travel unit first.
  const good = progressWith(units[0]!.lessons.map((l) => l.id));
  const flags2 = units.map((_, i) => isUnitUnlocked(units, i, good));
  const open2 = orderedOpenLessons(units, flags2, good, 'travel');
  assert.ok(open2.length > 0);
});

test('path: today counts, daily target, last 7 days, accuracy', () => {
  const p = progressWith(['a', 'b']);
  p.completedLessons['c'] = { stars: 1, accuracy: 0.5, attempts: 1, completedAt: NOW - 2 * DAY_MS };
  assert.equal(lessonsToday(p, NOW, 0), 2);
  assert.equal(dailyTargetLessons(15), 3);
  assert.equal(dailyTargetLessons(undefined), 2);
  assert.equal(dailyTargetLessons(1), 1);
  const bars = last7Days(p, NOW, 0);
  assert.equal(bars.length, 7);
  assert.equal(bars[6]!.count, 2);
  assert.equal(bars[6]!.isToday, true);
  assert.equal(bars[4]!.count, 1);
  // 2026-06-10 is a Wednesday
  assert.equal(bars[6]!.label, 'W');
  assert.ok(Math.abs(overallAccuracy(p) - 5 / 6) < 1e-9);
});

test('path: SRS interval labels and scenarios', () => {
  const c = createCard('x', NOW);
  assert.equal(nextIntervalLabel(c, 'again', NOW), '10 min');
  assert.equal(nextIntervalLabel(c, 'good', NOW), '1 d');
  assert.equal(nextIntervalLabel(c, 'easy', NOW), '3 d');
  const units = flattenUnits(getCourse('en-adult')!);
  const sc = conversationScenarios(units);
  assert.ok(sc.length >= 1);
  assert.ok(sc.every((s) => s.turns > 0));
});

// ---------------------------------------------------------------- new learn-shell helpers
import { makeCourse } from './fixtures/courses';
import { buildLessonViews, buildUnitCards, cooldownLabel, defaultLevelId, levelCompletion, levelOptions, lessonHref, testOutHref, unitHref, writeHref } from '../src/features/learn/logic/course';
import { goalRecommendations, weeklyGrammar } from '../src/features/learn/logic/recommend';
import { activityBars, activeDays, chartTotal } from '../src/features/learn/logic/chart';
import { skillStrip, masteryBand, weakestSkill, SKILL_LABEL } from '../src/features/learn/logic/mastery';
import { practiceLessons, writingTasks, genreLabel, reviewCardView } from '../src/features/learn/logic/practice';
import { levelCertificates, dateLabel } from '../src/features/learn/logic/certificates';
import { nearestSpeed, SPEED_OPTIONS } from '../src/features/learn/logic/settings';
import { last7Days as activityLast7, skillMastery } from '../src/state/selectors';
import { buildLevel, ex, lesson, unit } from '../src/core/content/packs/en/builders';
import type { Course } from '../src/core';

const fx = makeCourse();
const lessonIds = (levelIdx: number, unitIdx: number): string[] => fx.levels[levelIdx]!.units[unitIdx]!.lessons.map((l) => l.id);

test('course: level options flag coming_soon and default level follows progress', () => {
  const opts = levelOptions(fx);
  assert.deepEqual(opts.map((o) => [o.label, o.comingSoon]), [['A1', false], ['A2', false], ['B1', false], ['B2', true]]);
  assert.equal(defaultLevelId(fx, emptyProgress()), fx.levels[0]!.id);
  const done = progressWith([...lessonIds(0, 0), ...lessonIds(0, 1)]);
  assert.equal(defaultLevelId(fx, done), fx.levels[1]!.id);
});

test('course: unit cards - states, test-out chip, cooldown, tested-out badge', () => {
  const lvl = fx.levels[0]!;
  const fresh = buildUnitCards(fx, lvl, emptyProgress(), NOW);
  assert.deepEqual(fresh.map((c) => c.state), ['not_started', 'locked']);
  assert.deepEqual(fresh.map((c) => c.canTestOut), [false, true]);
  assert.equal(fresh[1]!.cooldownMs, 0);
  assert.equal(fresh[0]!.totalLessons, 3);
  assert.ok(fresh[0]!.minutes > 0);

  const partial = progressWith([lessonIds(0, 0)[0]!]);
  const c2 = buildUnitCards(fx, lvl, partial, NOW);
  assert.equal(c2[0]!.state, 'in_progress');
  assert.ok(Math.abs(c2[0]!.completion - 1 / 3) < 1e-9);

  const failed = emptyProgress();
  failed.testOuts[lvl.units[1]!.id] = { score: 0.4, passed: false, at: NOW - 60_000 };
  const c3 = buildUnitCards(fx, lvl, failed, NOW);
  assert.equal(c3[1]!.canTestOut, true);
  assert.ok(c3[1]!.cooldownMs > 0 && c3[1]!.cooldownMs <= 10 * 60_000);
  assert.equal(cooldownLabel(c3[1]!.cooldownMs), '9 min');
  assert.equal(cooldownLabel(1), '1 min');

  const passed = emptyProgress();
  passed.testOuts[lvl.units[1]!.id] = { score: 0.9, passed: true, at: NOW };
  const c4 = buildUnitCards(fx, lvl, passed, NOW);
  assert.equal(c4[1]!.state, 'tested_out');
  assert.equal(c4[1]!.testedOut, true);
  assert.equal(c4[1]!.completion, 1);
  assert.equal(c4[1]!.canTestOut, false);
});

test('course: coming_soon level cards and level completion', () => {
  const soon = fx.levels[3]!;
  assert.equal(buildUnitCards(fx, soon, emptyProgress(), NOW).length, 0);
  assert.equal(levelCompletion(soon, emptyProgress()), 0);
  const p = progressWith(lessonIds(0, 0));
  assert.ok(Math.abs(levelCompletion(fx.levels[0]!, p) - 3 / 5) < 1e-9);
});

test('course: lesson views - done, current, soft_locked with buildsOn', () => {
  const profile = { track: 'adult' as const };
  const unitA = fx.levels[0]!.units[0]!;
  const views = buildLessonViews(fx, unitA, progressWith([unitA.lessons[0]!.id]), profile);
  assert.deepEqual(views.map((v) => v.state), ['done', 'current', 'available']);
  assert.equal(views[0]!.score, 1);
  assert.deepEqual(views.map((v) => v.number), [1, 2, 3]);

  const unitB = fx.levels[0]!.units[1]!;
  const soft = buildLessonViews(fx, unitB, emptyProgress(), profile);
  assert.ok(soft.every((v) => v.state === 'soft_locked' && v.access === 'soft_locked'));
  assert.equal(soft[0]!.buildsOn?.id, unitA.id);

  const kid = buildLessonViews(fx, unitB, emptyProgress(), { track: 'kids' });
  assert.ok(kid.every((v) => v.state === 'locked'));

  const out = emptyProgress();
  out.testOuts[unitB.id] = { score: 1, passed: true, at: NOW };
  assert.ok(buildLessonViews(fx, unitB, out, profile).every((v) => v.state === 'done'));
});

test('course: hrefs match the fixed route map', () => {
  assert.equal(lessonHref('en-adult.a1.u1.l1'), '/lesson/en-adult.a1.u1.l1');
  assert.equal(testOutHref('en-adult.a1'), '/lesson/test/en-adult.a1');
  assert.equal(writeHref('x.e1'), '/write/x.e1');
  assert.equal(unitHref('u1'), '/learn/unit/u1');
});

function goalCourse(): Course {
  const id = 'fx-goal';
  const l = (t: string, skill: 'grammar' | 'speaking' = 'grammar') => lesson({ title: t, objectives: [t], skill }, [ex.mc('q?', ['a', 'b'], 0)]);
  const u = (title: string, kind: 'core' | 'goal', goalTags: Array<'travel' | 'work' | 'everyday' | 'exam'>, n = 1) =>
    unit({ title, description: title, objectives: [title], kind, goalTags }, Array.from({ length: n }, (_, i) => l(`${title} ${i + 1}`)));
  return {
    id,
    title: 't',
    track: 'adult',
    sourceLang: 'any',
    targetLang: 'en',
    levels: [
      buildLevel(id, { code: 'A1', cefr: 'A1', title: 'A1', description: 'd', canDo: ['x'] }, [
        u('Core one', 'core', ['everyday']),
        u('Cafe', 'goal', ['everyday']),
        u('Airport', 'goal', ['travel']),
        u('Meetings', 'goal', ['work']),
      ]),
    ],
  };
}

test('recommend: goal units ordered by profile goal, unlocked first, completed removed', () => {
  const gc = goalCourse();
  const fresh = emptyProgress();
  const recs = goalRecommendations(gc, fresh, 'travel');
  assert.equal(recs.length, 3);
  // only Core one is unlocked at the start; goal units are locked, so the goal match leads among locked ones
  assert.equal(recs[0]!.unit.title, 'Airport');
  assert.equal(recs[0]!.goalMatch, true);
  assert.ok(recs.every((r) => r.unit.kind === 'goal'));
  assert.equal(goalRecommendations(gc, fresh, 'travel', 1).length, 1);

  const afterCore = progressWith([gc.levels[0]!.units[0]!.lessons[0]!.id]);
  const r2 = goalRecommendations(gc, afterCore, 'work');
  assert.equal(r2[0]!.unit.title, 'Meetings');
  assert.equal(r2[0]!.unlocked, false); // goal match leads even while locked; Cafe is the only open goal unit
  assert.equal(r2[1]!.unit.title, 'Cafe');
  assert.equal(r2[1]!.unlocked, true);
  assert.equal(r2[0]!.nextLesson?.title, 'Meetings 1');

  const done = progressWith([gc.levels[0]!.units[0]!.lessons[0]!.id, gc.levels[0]!.units[3]!.lessons[0]!.id]);
  assert.ok(!goalRecommendations(gc, done, 'work').some((r) => r.unit.title === 'Meetings'));
  // no goal: course order
  assert.equal(goalRecommendations(gc, afterCore, undefined)[0]!.unit.title, 'Cafe');
});

test('recommend: weekly grammar lists unfinished grammar lessons in unlocked units', () => {
  const picks = weeklyGrammar(fx, emptyProgress(), 5);
  assert.equal(picks.length, 3); // only the first unit is unlocked
  assert.ok(picks.every((p) => p.lesson.skill === 'grammar'));
  assert.equal(weeklyGrammar(fx, emptyProgress(), 2).length, 2);
  const after = weeklyGrammar(fx, progressWith([lessonIds(0, 0)[0]!]), 5);
  assert.equal(after[0]!.lesson.id, lessonIds(0, 0)[1]);
});

test('chart: bars come from real activity, scale, and label', () => {
  const p = emptyProgress();
  // 2026-06-10 is a Wednesday; localDay index for NOW with tz 0
  const day = Math.floor(NOW / DAY_MS);
  p.activity[String(day)] = { xp: 40, minutes: 12, lessons: 2 };
  p.activity[String(day - 2)] = { xp: 10, minutes: 3, lessons: 1 };
  const pts = activityLast7(p, NOW, 0);
  const bars = activityBars(pts, 'minutes');
  assert.equal(bars.length, 7);
  assert.equal(bars[6]!.value, 12);
  assert.equal(bars[6]!.ratio, 1);
  assert.equal(bars[6]!.isToday, true);
  assert.equal(bars[6]!.short, 'Wed');
  assert.equal(bars[6]!.initial, 'W');
  assert.equal(bars[4]!.ratio, 0.25);
  assert.equal(bars[0]!.ratio, 0);
  assert.match(bars[6]!.a11y, /^Today: 12 minutes$/);
  assert.match(bars[4]!.a11y, /^Mon: 3 minutes$/);
  assert.equal(chartTotal(pts, 'xp'), 50);
  assert.equal(activeDays(pts), 2);
  // tiny values keep a visible stub
  const tiny = emptyProgress();
  tiny.activity[String(day)] = { xp: 1, minutes: 1, lessons: 1 };
  tiny.activity[String(day - 1)] = { xp: 0, minutes: 100, lessons: 1 };
  assert.ok(activityBars(activityLast7(tiny, NOW, 0), 'minutes')[6]!.ratio >= 0.06);
  assert.match(activityBars(activityLast7(tiny, NOW, 0), 'minutes')[6]!.a11y, /1 minute$/);
  // empty week: no NaN
  assert.ok(activityBars(activityLast7(emptyProgress(), NOW, 0)).every((b) => b.ratio === 0));
});

test('mastery: strip has 6 skills (7 with phonics), clamps and bands', () => {
  const m = skillMastery(fx, progressWith(lessonIds(0, 0)));
  const chips = skillStrip(fx, m);
  assert.equal(chips.length, 6);
  assert.ok(!chips.some((c) => c.skill === 'phonics'));
  assert.equal(chips.find((c) => c.skill === 'grammar')!.pct, m.grammar);
  assert.equal(SKILL_LABEL.speaking, 'Speaking');
  assert.equal(masteryBand(0), 'new');
  assert.equal(masteryBand(30), 'building');
  assert.equal(masteryBand(60), 'solid');
  assert.equal(masteryBand(85), 'strong');
  assert.equal(skillStrip(undefined, null).every((c) => c.pct === 0 && c.band === 'new'), true);
  const withPhonics: Course = { ...fx, levels: [{ ...fx.levels[0]!, units: [{ ...fx.levels[0]!.units[0]!, lessons: [{ ...fx.levels[0]!.units[0]!.lessons[0]!, skill: 'phonics' }] }] }] };
  assert.equal(skillStrip(withPhonics, null).length, 7);
  const weak = weakestSkill([{ ...chips[0]!, pct: 80 }, { ...chips[1]!, pct: 20 }, { ...chips[2]!, pct: 0 }]);
  assert.equal(weak?.pct, 20);
  assert.equal(weakestSkill([{ ...chips[0]!, pct: 50 }]), undefined);
});

test('practice: speaking list, writing tasks with scores and drafts', () => {
  const sp = practiceLessons(fx, emptyProgress(), 'speaking');
  assert.ok(sp.length > 0);
  // fixture lessons contain a speak_word exercise; unlocked ones first
  assert.equal(sp[0]!.unlocked, true);
  assert.equal(sp[sp.length - 1]!.unlocked, false);
  const done = practiceLessons(fx, progressWith([lessonIds(0, 0)[0]!]), 'speaking');
  assert.equal(done.find((i) => i.lesson.id === lessonIds(0, 0)[0])!.done, true);
  assert.equal(done[0]!.done, false);
  assert.equal(practiceLessons(fx, emptyProgress(), 'listening').length, 0);

  const tasks = writingTasks(fx, emptyProgress());
  assert.equal(tasks.length, 3 + 2 + 4 + 2 + 1 + 1);
  assert.ok(tasks.every((t) => t.kind === 'essay' && t.genre === 'paragraph' && t.lastScore === undefined && !t.hasDraft));
  const p = emptyProgress();
  const ids = writingTasks(fx, p).map((t) => t.exerciseId);
  p.writing[ids[3]!] = { draft: 'I go', };
  p.writing[ids[0]!] = { draft: 'Done', lastScore: 82, submittedAt: NOW };
  const sorted = writingTasks(fx, p);
  assert.equal(sorted[0]!.exerciseId, ids[3]);
  assert.equal(sorted[0]!.hasDraft, true);
  assert.equal(sorted[sorted.length - 1]!.exerciseId, ids[0]);
  assert.equal(sorted[sorted.length - 1]!.lastScore, 82);
  assert.equal(genreLabel('email_formal'), 'Email formal');
  assert.equal(genreLabel(undefined), '');
});

test('practice: review card view uses glossary meanings', () => {
  const c: Course = { ...fx, glossary: [{ word: 'borrow', pos: 'verb', meaning: 'to take something and give it back later', example: 'Can I borrow your pen?', synonyms: ['take'] }] };
  const v = reviewCardView(c, 'borrow');
  assert.equal(v.meaning, 'to take something and give it back later');
  assert.equal(v.example, 'Can I borrow your pen?');
  assert.deepEqual(reviewCardView(c, 'unknown word'), { word: 'unknown word' });
  assert.deepEqual(reviewCardView(undefined, 'x'), { word: 'x' });
});

test('certificates: only completed available levels, with date label', () => {
  assert.equal(levelCertificates(fx, emptyProgress()).length, 0);
  const l0 = fx.levels[0]!;
  const p = progressWith(l0.units.flatMap((u) => u.lessons.map((l) => l.id)), 0.9, NOW - DAY_MS);
  const certs = levelCertificates(fx, p);
  assert.equal(certs.length, 1);
  assert.equal(certs[0]!.level.code, 'A1');
  assert.equal(certs[0]!.completedAt, NOW - DAY_MS);
  assert.ok(Math.abs(certs[0]!.accuracy - 0.9) < 1e-9);
  assert.equal(certs[0]!.viaTestOut, false);
  const viaTest = emptyProgress();
  viaTest.testOuts[l0.id] = { score: 0.8, passed: true, at: NOW };
  const c2 = levelCertificates(fx, viaTest);
  assert.equal(c2[0]!.viaTestOut, true);
  assert.equal(c2[0]!.completedAt, NOW);
  assert.equal(dateLabel(Date.UTC(2026, 2, 5, 23, 0, 0), 0), '5 Mar 2026');
  assert.equal(dateLabel(Date.UTC(2026, 2, 5, 23, 0, 0), 330), '6 Mar 2026');
});

test('settings: nearest speed preset', () => {
  assert.equal(nearestSpeed(0.85), 0.75);
  assert.equal(nearestSpeed(1), 1);
  assert.equal(nearestSpeed(1.5), 1.25);
  assert.equal(SPEED_OPTIONS.length, 3);
});
