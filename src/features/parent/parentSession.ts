import { PARENT_SESSION_MS, sessionOpen } from './logic/limit';

/** In-memory "the gate was passed a moment ago" flag. Cleared when the app restarts or the grown-up area is left. */
let unlockedAt: number | null = null;

export function grantParentAccess(now: number = Date.now()): void {
  unlockedAt = now;
}

export function revokeParentAccess(): void {
  unlockedAt = null;
}

export function hasParentAccess(now: number = Date.now()): boolean {
  return sessionOpen(unlockedAt, now);
}

export { PARENT_SESSION_MS };
