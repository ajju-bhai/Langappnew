/** 7-day activity chart model from the real activity selectors. Pure TS. */
import type { ActivityPoint } from '../../../state/selectors';

export type ChartMetric = 'minutes' | 'xp' | 'lessons';

export interface ChartBar {
  day: number;
  /** One letter for the axis, e.g. "M". */
  initial: string;
  /** "Mon" */
  short: string;
  value: number;
  /** 0..1 of the chart height. Any non-zero value gets at least a visible stub. */
  ratio: number;
  isToday: boolean;
  a11y: string;
}

const SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const UNIT: Record<ChartMetric, [string, string]> = { minutes: ['minute', 'minutes'], xp: ['XP', 'XP'], lessons: ['lesson', 'lessons'] };
const MIN_STUB = 0.06;

export function activityBars(points: readonly ActivityPoint[], metric: ChartMetric = 'minutes', floorMax = 1): ChartBar[] {
  const max = Math.max(floorMax, ...points.map((p) => p[metric]));
  return points.map((p) => {
    const value = p[metric];
    const short = SHORT[p.weekday] ?? '';
    const unit = UNIT[metric][value === 1 ? 0 : 1];
    return {
      day: p.day,
      initial: short.slice(0, 1),
      short,
      value,
      ratio: value <= 0 ? 0 : Math.max(MIN_STUB, Math.min(1, value / max)),
      isToday: p.isToday,
      a11y: `${p.isToday ? 'Today' : short}: ${value} ${unit}`,
    };
  });
}

export function chartTotal(points: readonly ActivityPoint[], metric: ChartMetric): number {
  return points.reduce((s, p) => s + p[metric], 0);
}

export function activeDays(points: readonly ActivityPoint[]): number {
  return points.filter((p) => p.minutes > 0 || p.xp > 0 || p.lessons > 0).length;
}
