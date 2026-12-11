/** Daily limit helpers shared by the guard and the parent screens (pure). */
import type { Parental } from '../../../core/engine/progress';

export const EXTEND_OPTIONS = [10, 20] as const;
export const LIMIT_PRESETS: ReadonlyArray<number | null> = [null, 10, 15, 20, 30, 45, 60];

/** A parent can extend today's limit. It only counts for the day and the learner it was granted to. */
export interface LimitExtension {
  profileId: string;
  /** Local day index (see `localDay`). */
  day: number;
  extraMinutes: number;
}

export function extraFor(ext: LimitExtension | null | undefined, profileId: string | null, day: number): number {
  if (!ext || !profileId || ext.profileId !== profileId || ext.day !== day) return 0;
  return Math.max(0, ext.extraMinutes);
}

export function addExtension(ext: LimitExtension | null | undefined, profileId: string, day: number, minutes: number): LimitExtension {
  return { profileId, day, extraMinutes: extraFor(ext, profileId, day) + Math.max(0, minutes) };
}

/** Parental settings with today's extra minutes added to the limit (no limit stays no limit). */
export function withExtension(parental: Parental | undefined, extraMinutes: number): Pick<Parental, 'dailyLimitMinutes'> {
  const limit = parental?.dailyLimitMinutes ?? null;
  return { dailyLimitMinutes: limit === null ? null : limit + Math.max(0, extraMinutes) };
}

export function parseExtension(raw: string | null): LimitExtension | null {
  if (!raw) return null;
  try {
    const v = JSON.parse(raw) as Partial<LimitExtension>;
    if (typeof v.profileId === 'string' && typeof v.day === 'number' && typeof v.extraMinutes === 'number') {
      return { profileId: v.profileId, day: v.day, extraMinutes: v.extraMinutes };
    }
  } catch {
    // fall through
  }
  return null;
}

export function limitLabel(minutes: number | null): string {
  return minutes === null ? 'No limit' : `${minutes} min`;
}

/** How long a passed parent gate stays open (ms). */
export const PARENT_SESSION_MS = 10 * 60 * 1000;

export function sessionOpen(unlockedAt: number | null, now: number): boolean {
  return unlockedAt !== null && now - unlockedAt < PARENT_SESSION_MS && now >= unlockedAt;
}
