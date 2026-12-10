/** Path / home-screen selection logic. Pure TS, relative imports only. */
import type { Course, CefrLevel, GoalTag, Unit } from '../../../core/content/types';
import { localDay, type Progress } from '../../../core/engine/progress';
import { review, DAY_MS, MINUTE_MS, type Grade, type SrsCard } from '../../../core/srs';

export const CEFR_ORDER: readonly CefrLevel[] = ['PRE_A1', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
export const cefrLabel = (c: CefrLevel): string => (c === 'PRE_A1' ? 'Pre-A1' : c);

export interface LadderRung {
  cefr: CefrLevel;
  title?: string;
  hasContent: boolean;
  status: 'done' | 'current' | 'future';
  /** 0..1 lessons completed in this level. */
  percent: number;
}

export function cefrLadder(course: Course, progress: Progress): LadderRung[] {
  const stats = CEFR_ORDER.map((cefr) => {
    const levels = course.levels.filter((l) => l.cefr === cefr);
    const lessons = levels.flatMap((l) => l.units.flatMap((u) => u.lessons));
    const done = lessons.filter((l) => progress.completedLessons[l.id]).length;
    return { cefr, title: levels[0]?.title, total: lessons.length, done };
  });
  const currentIdx = stats.findIndex((s) => s.total > 0 && s.done < s.total);
  return stats.map((s, i) => {
    const hasContent = s.total > 0;
    const percent = hasContent ? s.done / s.total : 0;
    let status: LadderRung['status'] = 'future';
    if (hasContent && s.done === s.total) status = 'done';
    else if (i === currentIdx) status = 'current';
    // content-less levels below the current one count as passed through (only if something is current/after)
    return { cefr: s.cefr, title: s.title, hasContent, status, percent };
  });
}

/** CEFR level of the unit at unitIndex (units flattened across levels in order). */
export function levelOfUnit(course: Course, unitId: string): CefrLevel | undefined {
  return course.levels.find((l) => l.units.some((u) => u.id === unitId))?.cefr;
}

export interface PathItem {
  unitIndex: number;
  unitTitle: string;
  lessonId: string;
  lessonTitle: string;
  goalMatch: boolean;
}

/** Unlocked, not-yet-completed lessons. Goal-matching units first; otherwise course order. */
export function orderedOpenLessons(units: readonly Unit[], unlockedFlags: readonly boolean[], progress: Progress, goal?: GoalTag): PathItem[] {
  const items: PathItem[] = [];
  units.forEach((u, unitIndex) => {
    if (!unlockedFlags[unitIndex]) return;
    for (const l of u.lessons) {
      if (progress.completedLessons[l.id]) continue;
      items.push({ unitIndex, unitTitle: u.title, lessonId: l.id, lessonTitle: l.title, goalMatch: !!goal && u.goalTags.includes(goal) });
    }
  });
  // stable: goal matches first
  return [...items.filter((i) => i.goalMatch), ...items.filter((i) => !i.goalMatch)];
}

/** The unit the learner is "in": the first unlocked unit with an incomplete lesson. */
export function currentUnitIndex(units: readonly Unit[], unlockedFlags: readonly boolean[], progress: Progress): number {
  const i = units.findIndex((u, idx) => unlockedFlags[idx] && u.lessons.some((l) => !progress.completedLessons[l.id]));
  return i >= 0 ? i : Math.max(0, units.length - 1);
}

export function canDoLine(unit: Unit | undefined): string {
  if (!unit) return '';
  const names = unit.lessons.map((l) => l.title.toLowerCase());
  return `By the end of this unit you can handle: ${names.join(', ')}.`;
}

export type FocusKind = 'grammar' | 'listening' | 'speaking';
/** A lesson whose exercises include the given kind of content, from the open list. */
export function findFocusLesson(units: readonly Unit[], open: readonly PathItem[], kind: FocusKind): PathItem | undefined {
  const types: Record<FocusKind, string[]> = {
    grammar: ['grammar_note'],
    listening: ['sound_discrimination', 'listen_tap'],
    speaking: ['conversation_scenario'],
  };
  return open.find((it) => units[it.unitIndex]?.lessons.find((l) => l.id === it.lessonId)?.exercises.some((e) => types[kind].includes(e.type)));
}

export function lessonsToday(progress: Progress, now: number, tz: number): number {
  const today = localDay(now, tz);
  return Object.values(progress.completedLessons).filter((r) => localDay(r.completedAt, tz) === today).length;
}

/** Roughly 5 minutes per lesson. */
export const MINUTES_PER_LESSON = 5;
export function dailyTargetLessons(dailyMinutes: number | undefined): number {
  return Math.max(1, Math.round((dailyMinutes ?? 10) / MINUTES_PER_LESSON));
}

export function overallAccuracy(progress: Progress): number {
  const recs = Object.values(progress.completedLessons);
  return recs.length ? recs.reduce((s, r) => s + r.accuracy, 0) / recs.length : 0;
}

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
export interface DayBar {
  day: number;
  label: string;
  count: number;
  isToday: boolean;
}
/** Last 7 local days (oldest first) with number of lessons last completed on each. */
export function last7Days(progress: Progress, now: number, tz: number): DayBar[] {
  const today = localDay(now, tz);
  const counts = new Map<number, number>();
  for (const r of Object.values(progress.completedLessons)) {
    const d = localDay(r.completedAt, tz);
    counts.set(d, (counts.get(d) ?? 0) + 1);
  }
  const bars: DayBar[] = [];
  for (let d = today - 6; d <= today; d++) {
    bars.push({ day: d, label: WEEKDAYS[(((d + 4) % 7) + 7) % 7]!, count: counts.get(d) ?? 0, isToday: d === today });
  }
  return bars;
}

/** Human label for the interval a card would get after a grade, e.g. "10 min", "3 d", "2 mo". */
export function nextIntervalLabel(card: SrsCard, grade: Grade, now: number): string {
  const next = review(card, grade, now);
  const ms = next.due - now;
  if (ms < DAY_MS) {
    const min = Math.max(1, Math.round(ms / MINUTE_MS));
    return min >= 60 ? `${Math.round(min / 60)} h` : `${min} min`;
  }
  const days = Math.round(ms / DAY_MS);
  if (days >= 60) return `${Math.round(days / 30)} mo`;
  return `${days} d`;
}

/** Strips punctuation-heavy ids to something speakable/readable. SRS card ids are the lesson words themselves. */
export function cardText(id: string): string {
  return id;
}

/** Lessons containing at least one conversation scenario. */
export interface ScenarioRef {
  lessonId: string;
  lessonTitle: string;
  unitTitle: string;
  scenarioTitle: string;
  unitIndex: number;
  turns: number;
}
export function conversationScenarios(units: readonly Unit[]): ScenarioRef[] {
  const out: ScenarioRef[] = [];
  units.forEach((u, unitIndex) => {
    for (const l of u.lessons) {
      for (const e of l.exercises) {
        if (e.type === 'conversation_scenario') out.push({ lessonId: l.id, lessonTitle: l.title, unitTitle: u.title, scenarioTitle: e.title, unitIndex, turns: e.turns.length });
      }
    }
  });
  return out;
}

export function greetingFor(hour: number): string {
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}
