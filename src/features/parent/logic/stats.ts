/** Numbers for the parent dashboard (pure). */
import type { Course } from '../../../core/content/types';
import { findLevel, locateLesson } from '../../../core/content/query';
import type { Progress } from '../../../core/engine/progress';

export const LETTER_TOTAL = 26;

/**
 * Letters the child has met: single-letter words of completed K1 lessons. If the lesson data lists no letters
 * (older packs), two letters per completed K1 lesson is used, which matches the K1 plan.
 */
export function lettersMastered(course: Course, progress: Progress): { mastered: number; total: number } {
  const k1 = findLevel(course, 'K1');
  if (!k1) return { mastered: 0, total: LETTER_TOTAL };
  const letters = new Set<string>();
  let doneLessons = 0;
  for (const unit of k1.units) {
    for (const lesson of unit.lessons) {
      if (!progress.completedLessons[lesson.id]) continue;
      doneLessons++;
      for (const w of lesson.words ?? []) if (/^[a-z]$/i.test(w.trim())) letters.add(w.trim().toLowerCase());
    }
  }
  const mastered = letters.size > 0 ? letters.size : doneLessons * 2;
  return { mastered: Math.min(LETTER_TOTAL, mastered), total: LETTER_TOTAL };
}

export interface RecentLesson {
  id: string;
  title: string;
  unitTitle: string;
  stars: number;
  accuracy: number;
  completedAt: number;
}

/** The latest completed lessons, newest first. Lessons that no longer exist in the course are skipped. */
export function recentLessons(course: Course, progress: Progress, limit = 5): RecentLesson[] {
  const rows: RecentLesson[] = [];
  for (const [id, rec] of Object.entries(progress.completedLessons)) {
    const loc = locateLesson(course, id);
    if (!loc) continue;
    rows.push({ id, title: loc.lesson.title, unitTitle: loc.unit.title, stars: rec.stars, accuracy: rec.accuracy, completedAt: rec.completedAt });
  }
  return rows.sort((a, b) => b.completedAt - a.completedAt).slice(0, limit);
}

/** "0 min", "12 min", "1 h 5 min". */
export function formatMinutes(minutes: number): string {
  const m = Math.max(0, Math.round(minutes));
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  const r = m % 60;
  return r === 0 ? `${h} h` : `${h} h ${r} min`;
}
