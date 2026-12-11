import type { WritingReport } from '@/core';

export interface StoredReport {
  exerciseId: string;
  text: string;
  report: WritingReport;
}

let last: StoredReport | undefined;
const listeners = new Set<() => void>();

/** Hand the latest report from the studio's Check tab to the report screen (in memory only). */
export function setLastReport(r: StoredReport | undefined): void {
  last = r;
  listeners.forEach((l) => l());
}

export function getLastReport(exerciseId: string): StoredReport | undefined {
  return last && last.exerciseId === exerciseId ? last : undefined;
}
