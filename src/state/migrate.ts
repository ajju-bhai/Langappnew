/**
 * Persisted-state migration. Pure: safe to unit-test with plain JSON.
 *   v1 -> v2: profiles get `prefs` (and kids get `parental`), progress gets testOuts/activity/pronunciation/writing,
 *   lesson ids that moved into the new level files are renamed, teen profiles move from en-adult to en-teen.
 * Nothing is dropped: unknown lesson ids, srs cards and outbox items are carried over untouched.
 */
import { LEGACY_COURSE_IDS, LEGACY_LESSON_IDS } from '../core/content/packs/en/legacy';
import { defaultParental, defaultPrefs, MAX_FREEZES, normalizeProgress, type LessonRecord, type Progress, type UserProfile } from '../core/engine/progress';
import type { PersistedState } from './reducer';

export const STATE_VERSION = 2;

type Rec = Record<string, unknown>;
const isObj = (v: unknown): v is Rec => typeof v === 'object' && v !== null && !Array.isArray(v);

function migrateProfile(raw: unknown): UserProfile | null {
  if (!isObj(raw) || typeof raw.id !== 'string' || typeof raw.name !== 'string') return null;
  const p = raw as unknown as UserProfile & { prefs?: Partial<UserProfile['prefs']> };
  const track = p.track ?? 'adult';
  const mapped = LEGACY_COURSE_IDS[p.courseId]?.[track];
  const prefs = { ...defaultPrefs(track), ...(p.prefs ?? {}) };
  const out: UserProfile = { ...p, track, courseId: mapped ?? p.courseId, prefs };
  if (track === 'kids') out.parental = { ...defaultParental(), ...(p.parental ?? {}) };
  return out;
}

function betterRecord(a: LessonRecord | undefined, b: LessonRecord): LessonRecord {
  if (!a) return b;
  return {
    stars: Math.max(a.stars, b.stars) as LessonRecord['stars'],
    accuracy: Math.max(a.accuracy, b.accuracy),
    attempts: a.attempts + b.attempts,
    completedAt: Math.max(a.completedAt, b.completedAt),
  };
}

function migrateProgress(raw: unknown): Progress {
  const p = normalizeProgress(isObj(raw) ? (raw as Partial<Progress>) : undefined);
  const completed: Record<string, LessonRecord> = {};
  for (const [id, rec] of Object.entries(p.completedLessons)) {
    const nid = LEGACY_LESSON_IDS[id] ?? id;
    completed[nid] = betterRecord(completed[nid], rec);
  }
  return sanitizePlay({ ...p, completedLessons: completed });
}

const numRecord = (v: unknown): Record<string, number> | undefined => {
  if (!isObj(v)) return undefined;
  const out: Record<string, number> = {};
  for (const [k, n] of Object.entries(v)) if (typeof n === 'number' && Number.isFinite(n)) out[k] = n;
  return out;
};

/**
 * Optional play fields (streak freezes, quests, quick match bests, mistakes) stay optional: anything malformed is dropped
 * rather than failing the load, and missing fields stay missing (old saves load unchanged).
 */
function sanitizePlay(p: Progress): Progress {
  const out: Progress = { ...p };
  if (out.freezes !== undefined) {
    if (typeof out.freezes === 'number' && Number.isFinite(out.freezes)) out.freezes = Math.max(0, Math.min(MAX_FREEZES, Math.floor(out.freezes)));
    else delete out.freezes;
  }
  if (out.frozenDays !== undefined) {
    if (Array.isArray(out.frozenDays)) out.frozenDays = out.frozenDays.filter((d): d is number => typeof d === 'number' && Number.isInteger(d));
    else delete out.frozenDays;
  }
  if (out.bestStreak !== undefined && typeof out.bestStreak !== 'number') delete out.bestStreak;
  if (out.quests !== undefined) {
    const q = out.quests as unknown;
    if (!isObj(q) || typeof q.day !== 'number' || !Array.isArray(q.items)) delete out.quests;
  }
  for (const k of ['speedBest', 'mistakes'] as const) {
    if (out[k] === undefined) continue;
    const r = numRecord(out[k]);
    if (r) out[k] = r;
    else delete out[k];
  }
  return out;
}

/** Turn whatever was in storage into a v2 persisted state (or null when it is not usable). */
export function migrateState(raw: unknown): PersistedState | null {
  if (!isObj(raw)) return null;
  const profiles = (Array.isArray(raw.profiles) ? raw.profiles : []).map(migrateProfile).filter((p): p is UserProfile => p !== null);
  const progress: Record<string, Progress> = {};
  const rawProgress = isObj(raw.progress) ? raw.progress : {};
  for (const prof of profiles) progress[prof.id] = migrateProgress(rawProgress[prof.id]);
  const active = typeof raw.activeProfileId === 'string' && profiles.some((p) => p.id === raw.activeProfileId) ? raw.activeProfileId : null;
  const srs = (isObj(raw.srs) ? raw.srs : {}) as PersistedState['srs'];
  for (const prof of profiles) srs[prof.id] = srs[prof.id] ?? {};
  return {
    version: STATE_VERSION,
    profiles,
    activeProfileId: active,
    progress,
    srs,
    outbox: Array.isArray(raw.outbox) ? (raw.outbox as PersistedState['outbox']) : [],
    testerMode: raw.testerMode === true,
  };
}
