/** Level certificates for the profile screen. Pure TS. */
import type { Course, Level } from '../../../core/content/types';
import { isLevelCompleted, type Progress } from '../../../core/engine';

export interface Certificate {
  level: Level;
  /** UTC ms of the latest completed lesson or test-out in the level. */
  completedAt: number;
  /** Average best accuracy of completed lessons 0..1 (0 when the level was passed by a test-out). */
  accuracy: number;
  viaTestOut: boolean;
}

export function levelCertificates(course: Course, progress: Progress): Certificate[] {
  const out: Certificate[] = [];
  for (const level of course.levels) {
    if (level.status !== 'available' || !isLevelCompleted(level, progress)) continue;
    const lessons = level.units.flatMap((u) => u.lessons);
    const recs = lessons.map((l) => progress.completedLessons[l.id]).filter((r): r is NonNullable<typeof r> => !!r);
    const testTimes = [level.id, ...level.units.map((u) => u.id)].map((id) => progress.testOuts[id]).filter((r) => r?.passed).map((r) => r!.at);
    const completedAt = Math.max(0, ...recs.map((r) => r.completedAt), ...testTimes);
    out.push({
      level,
      completedAt,
      accuracy: recs.length ? recs.reduce((s, r) => s + r.accuracy, 0) / recs.length : 0,
      viaTestOut: recs.length < lessons.length,
    });
  }
  return out;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** "12 Mar 2026" in the given timezone offset (minutes east of UTC). */
export function dateLabel(ms: number, tzOffsetMinutes = 0): string {
  const d = new Date(ms + tzOffsetMinutes * 60_000);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}
