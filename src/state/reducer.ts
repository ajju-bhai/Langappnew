import { createCard, review, type Grade, type SrsCard } from '../core/srs';
import {
  awardSticker,
  defaultParental,
  defaultPrefs,
  emptyProgress,
  lessonXpAwarded,
  recordLessonResult,
  recordPlacementResult,
  recordPracticeResult,
  recordReviewTick,
  mergeProgress,
  recordPronunciationAttempt,
  recordSpellingSession,
  recordTestOutResult,
  saveWritingDraftText,
  submitWritingResult,
  updateStreak,
  type Parental,
  type PracticeKind,
  type Prefs,
  type QuestItem,
  type Progress,
  type SessionSummary,
  type UserProfile,
} from '../core/engine';
import type { SpellingResult, SpellingSummary } from '../core/spelling';
import { claimChest } from '../core/play/quests';
import type { AgeTrack } from '../core/content/types';
import { migrateState, STATE_VERSION } from './migrate';
import { enqueue, type OutboxItem } from './sync';

export { STATE_VERSION };

export interface AppState {
  version: number;
  /** False until persisted state has been loaded from storage. */
  hydrated: boolean;
  profiles: UserProfile[];
  activeProfileId: string | null;
  progress: Record<string, Progress>;
  /** profileId -> cardId -> card. */
  srs: Record<string, Record<string, SrsCard>>;
  outbox: OutboxItem[];
  /** Device-wide tester mode: opens every level and lesson for checking content. Not per profile. */
  testerMode: boolean;
}

/** The persisted subset (no `hydrated`). */
export type PersistedState = Omit<AppState, 'hydrated'>;

export const initialState: AppState = {
  version: STATE_VERSION,
  hydrated: false,
  profiles: [],
  activeProfileId: null,
  progress: {},
  srs: {},
  outbox: [],
  testerMode: false,
};

export type AppAction =
  | { type: 'hydrate'; state: unknown }
  | { type: 'addProfile'; profile: UserProfile; makeActive?: boolean; now: number }
  | { type: 'updateProfile'; profileId: string; patch: Partial<Omit<UserProfile, 'id'>>; now: number }
  | { type: 'removeProfile'; profileId: string; now: number }
  /** Join two records of the same person: `dropId`'s progress moves into `keepId`, then `dropId` is removed. */
  | { type: 'mergeProfiles'; keepId: string; dropId: string; now: number }
  | { type: 'setActiveProfile'; profileId: string | null }
  | {
      type: 'recordLesson';
      profileId: string;
      lessonId: string;
      summary: SessionSummary;
      words: string[];
      now: number;
      tzOffsetMinutes: number;
      /** Minutes spent (writes the activity history). Default: about 30 seconds per scored exercise, at least 1. */
      minutes?: number;
    }
  | { type: 'awardSticker'; profileId: string; stickerId: string; now: number }
  | { type: 'recordPlacement'; profileId: string; courseId: string; levelCode: string; score: number; now: number }
  | { type: 'recordTestOut'; profileId: string; scopeId: string; score: number; passed: boolean; coversUnitIds?: string[]; now: number }
  | { type: 'saveWritingDraft'; profileId: string; exerciseId: string; draft: string }
  | { type: 'submitWriting'; profileId: string; exerciseId: string; /** 0..100 */ score: number; now: number }
  | { type: 'recordPronunciation'; profileId: string; itemKey: string; score: number; selfAssessed?: boolean }
  /** A finished spelling session: word records, xp, activity and the daily streak. */
  | { type: 'recordSpelling'; profileId: string; lang: string; results: SpellingResult[]; summary: SpellingSummary; now: number; tzOffsetMinutes: number; minutes?: number }
  | { type: 'updatePrefs'; profileId: string; patch: Partial<Prefs>; now: number }
  | { type: 'updateParental'; profileId: string; patch: Partial<Parental>; now: number }
  | { type: 'resetProgress'; profileId: string; now: number }
  | { type: 'srsAddCards'; profileId: string; cardIds: string[]; now: number }
  /** Grading a review card also counts toward today's activity (reviews, capped XP, minutes, streak from the 5th review). */
  | { type: 'srsReview'; profileId: string; cardId: string; grade: Grade; now: number; tzOffsetMinutes?: number }
  /** A quick match round or a Fix mistakes session. */
  | {
      type: 'recordPractice';
      profileId: string;
      kind: PracticeKind;
      courseId: string;
      xp: number;
      minutes: number;
      matches?: number;
      fixedIds?: string[];
      now: number;
      tzOffsetMinutes: number;
    }
  /** Store today's daily quests (no-op when quests for `day` are already stored). */
  | { type: 'ensureQuests'; profileId: string; quests: QuestItem[]; day: number }
  /** Open today's quest chest (no-op unless it is ready). */
  | { type: 'claimChest'; profileId: string; track: AgeTrack; now: number; tzOffsetMinutes: number }
  | { type: 'ackOutbox'; ids: string[] }
  | { type: 'setTesterMode'; enabled: boolean }
  | { type: 'resetAll' };

export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'hydrate': {
      const s = migrateState(action.state);
      if (!s) return { ...state, hydrated: true };
      return { ...state, hydrated: true, version: s.version, profiles: s.profiles, activeProfileId: s.activeProfileId, progress: s.progress, srs: s.srs, outbox: s.outbox, testerMode: s.testerMode };
    }
    case 'addProfile': {
      if (state.profiles.some((p) => p.id === action.profile.id)) return state;
      const profile: UserProfile = {
        ...action.profile,
        prefs: action.profile.prefs ?? defaultPrefs(action.profile.track),
        ...(action.profile.track === 'kids' ? { parental: action.profile.parental ?? defaultParental() } : {}),
      };
      return {
        ...state,
        profiles: [...state.profiles, profile],
        activeProfileId: action.makeActive === false ? state.activeProfileId : profile.id,
        progress: { ...state.progress, [profile.id]: emptyProgress() },
        srs: { ...state.srs, [profile.id]: {} },
        outbox: enqueue(state.outbox, { profileId: profile.id, op: 'profile.upsert', payload: profile, createdAt: action.now }),
      };
    }
    case 'updateProfile': {
      const existing = state.profiles.find((p) => p.id === action.profileId);
      if (!existing) return state;
      const updated: UserProfile = { ...existing, ...action.patch, id: existing.id };
      return {
        ...state,
        profiles: state.profiles.map((p) => (p.id === updated.id ? updated : p)),
        outbox: enqueue(state.outbox, { profileId: updated.id, op: 'profile.upsert', payload: updated, createdAt: action.now }),
      };
    }
    case 'removeProfile': {
      if (!state.profiles.some((p) => p.id === action.profileId)) return state;
      const { [action.profileId]: _p, ...progress } = state.progress;
      const { [action.profileId]: _s, ...srs } = state.srs;
      void _p;
      void _s;
      const profiles = state.profiles.filter((p) => p.id !== action.profileId);
      return {
        ...state,
        profiles,
        progress,
        srs,
        activeProfileId: state.activeProfileId === action.profileId ? (profiles[0]?.id ?? null) : state.activeProfileId,
        outbox: enqueue(state.outbox, { profileId: action.profileId, op: 'profile.delete', payload: null, createdAt: action.now }),
      };
    }
    case 'mergeProfiles': {
      const { keepId, dropId } = action;
      if (keepId === dropId || !state.profiles.some((p) => p.id === keepId) || !state.profiles.some((p) => p.id === dropId)) return state;
      const merged = mergeProgress(state.progress[keepId] ?? emptyProgress(), state.progress[dropId] ?? emptyProgress());
      const { [dropId]: _p, ...progress } = state.progress;
      const { [dropId]: dropCards, ...srs } = state.srs;
      void _p;
      return {
        ...state,
        profiles: state.profiles.filter((p) => p.id !== dropId),
        progress: { ...progress, [keepId]: merged },
        srs: { ...srs, [keepId]: { ...(dropCards ?? {}), ...(state.srs[keepId] ?? {}) } },
        activeProfileId: state.activeProfileId === dropId ? keepId : state.activeProfileId,
        outbox: enqueue(state.outbox, { profileId: keepId, op: 'profile.merge', payload: { fromProfileId: dropId }, createdAt: action.now }),
      };
    }
    case 'setActiveProfile':
      if (action.profileId !== null && !state.profiles.some((p) => p.id === action.profileId)) return state;
      return { ...state, activeProfileId: action.profileId };
    case 'recordLesson': {
      const prev = state.progress[action.profileId];
      if (!prev) return state;
      const xp = lessonXpAwarded(action.summary.xp, prev.completedLessons[action.lessonId]);
      let next = recordLessonResult(prev, action.lessonId, action.summary, action.words, action.now, { tzOffsetMinutes: action.tzOffsetMinutes, minutes: action.minutes });
      next = updateStreak(next, action.now, action.tzOffsetMinutes);
      return {
        ...state,
        progress: { ...state.progress, [action.profileId]: next },
        outbox: enqueue(state.outbox, {
          profileId: action.profileId,
          op: 'progress.lesson',
          payload: { lessonId: action.lessonId, stars: action.summary.stars, accuracy: action.summary.accuracy, xp },
          createdAt: action.now,
        }),
      };
    }
    case 'awardSticker': {
      const prev = state.progress[action.profileId];
      if (!prev) return state;
      const next = awardSticker(prev, action.stickerId);
      if (next === prev) return state;
      return {
        ...state,
        progress: { ...state.progress, [action.profileId]: next },
        outbox: enqueue(state.outbox, { profileId: action.profileId, op: 'progress.sticker', payload: { stickerId: action.stickerId }, createdAt: action.now }),
      };
    }
    case 'recordPlacement': {
      const prev = state.progress[action.profileId];
      if (!prev) return state;
      const rec = { courseId: action.courseId, levelCode: action.levelCode, score: action.score, at: action.now };
      return {
        ...state,
        progress: { ...state.progress, [action.profileId]: recordPlacementResult(prev, rec) },
        outbox: enqueue(state.outbox, { profileId: action.profileId, op: 'progress.placement', payload: rec, createdAt: action.now }),
      };
    }
    case 'recordTestOut': {
      const prev = state.progress[action.profileId];
      if (!prev) return state;
      return {
        ...state,
        progress: { ...state.progress, [action.profileId]: recordTestOutResult(prev, action.scopeId, action.score, action.passed, action.now, action.coversUnitIds ?? []) },
        outbox: enqueue(state.outbox, {
          profileId: action.profileId,
          op: 'progress.testout',
          payload: { scopeId: action.scopeId, score: action.score, passed: action.passed },
          createdAt: action.now,
        }),
      };
    }
    case 'saveWritingDraft': {
      const prev = state.progress[action.profileId];
      if (!prev) return state;
      if (prev.writing[action.exerciseId]?.draft === action.draft) return state;
      // Drafts are device-local: no outbox item.
      return { ...state, progress: { ...state.progress, [action.profileId]: saveWritingDraftText(prev, action.exerciseId, action.draft) } };
    }
    case 'submitWriting': {
      const prev = state.progress[action.profileId];
      if (!prev) return state;
      return {
        ...state,
        progress: { ...state.progress, [action.profileId]: submitWritingResult(prev, action.exerciseId, action.score, action.now) },
        outbox: enqueue(state.outbox, { profileId: action.profileId, op: 'writing.submit', payload: { exerciseId: action.exerciseId, score: action.score }, createdAt: action.now }),
      };
    }
    case 'recordPronunciation': {
      const prev = state.progress[action.profileId];
      if (!prev) return state;
      const next = recordPronunciationAttempt(prev, action.itemKey, action.score, action.selfAssessed);
      return next === prev ? state : { ...state, progress: { ...state.progress, [action.profileId]: next } };
    }
    case 'recordSpelling': {
      const prev = state.progress[action.profileId];
      if (!prev || action.results.length === 0) return state;
      let next = recordSpellingSession(prev, action.results, action.summary, action.now, { tzOffsetMinutes: action.tzOffsetMinutes, minutes: action.minutes });
      next = updateStreak(next, action.now, action.tzOffsetMinutes);
      return {
        ...state,
        progress: { ...state.progress, [action.profileId]: next },
        outbox: enqueue(state.outbox, {
          profileId: action.profileId,
          op: 'progress.spelling',
          payload: { lang: action.lang, words: action.results.length, firstTry: action.summary.firstTry, xp: action.summary.xp },
          createdAt: action.now,
        }),
      };
    }
    case 'updatePrefs': {
      const existing = state.profiles.find((p) => p.id === action.profileId);
      if (!existing) return state;
      const prefs = { ...defaultPrefs(existing.track), ...existing.prefs, ...action.patch };
      return {
        ...state,
        profiles: state.profiles.map((p) => (p.id === existing.id ? { ...p, prefs } : p)),
        outbox: enqueue(state.outbox, { profileId: existing.id, op: 'profile.prefs', payload: prefs, createdAt: action.now }),
      };
    }
    case 'updateParental': {
      const existing = state.profiles.find((p) => p.id === action.profileId);
      if (!existing) return state;
      const parental = { ...defaultParental(), ...existing.parental, ...action.patch };
      return {
        ...state,
        profiles: state.profiles.map((p) => (p.id === existing.id ? { ...p, parental } : p)),
        outbox: enqueue(state.outbox, { profileId: existing.id, op: 'profile.prefs', payload: { parental }, createdAt: action.now }),
      };
    }
    case 'resetProgress': {
      if (!state.progress[action.profileId]) return state;
      return {
        ...state,
        progress: { ...state.progress, [action.profileId]: emptyProgress() },
        srs: { ...state.srs, [action.profileId]: {} },
        outbox: enqueue(state.outbox, { profileId: action.profileId, op: 'progress.reset', payload: null, createdAt: action.now }),
      };
    }
    case 'srsAddCards': {
      const cards = state.srs[action.profileId];
      if (!cards) return state;
      const added: Record<string, SrsCard> = {};
      for (const id of action.cardIds) if (!cards[id] && !added[id]) added[id] = createCard(id, action.now);
      if (Object.keys(added).length === 0) return state;
      return { ...state, srs: { ...state.srs, [action.profileId]: { ...cards, ...added } } };
    }
    case 'srsReview': {
      const cards = state.srs[action.profileId];
      const card = cards?.[action.cardId];
      if (!cards || !card) return state;
      const updated = review(card, action.grade, action.now);
      const prog = state.progress[action.profileId];
      return {
        ...state,
        srs: { ...state.srs, [action.profileId]: { ...cards, [card.id]: updated } },
        ...(prog ? { progress: { ...state.progress, [action.profileId]: recordReviewTick(prog, action.grade, action.now, action.tzOffsetMinutes ?? 0) } } : {}),
        outbox: enqueue(state.outbox, { profileId: action.profileId, op: 'srs.review', payload: updated, createdAt: action.now }),
      };
    }
    case 'recordPractice': {
      const prev = state.progress[action.profileId];
      if (!prev) return state;
      const next = recordPracticeResult(
        prev,
        { kind: action.kind, courseId: action.courseId, xp: action.xp, minutes: action.minutes, matches: action.matches, fixedIds: action.fixedIds },
        action.now,
        action.tzOffsetMinutes,
      );
      return {
        ...state,
        progress: { ...state.progress, [action.profileId]: next },
        outbox: enqueue(state.outbox, {
          profileId: action.profileId,
          op: 'progress.practice',
          payload: { kind: action.kind, courseId: action.courseId, xp: next.xp - prev.xp, matches: action.matches, fixed: action.fixedIds?.length ?? 0 },
          createdAt: action.now,
        }),
      };
    }
    case 'ensureQuests': {
      const prev = state.progress[action.profileId];
      if (!prev || prev.quests?.day === action.day || action.quests.length === 0) return state;
      return { ...state, progress: { ...state.progress, [action.profileId]: { ...prev, quests: { day: action.day, items: action.quests } } } };
    }
    case 'claimChest': {
      const prev = state.progress[action.profileId];
      if (!prev) return state;
      const next = claimChest(prev, action.track, action.now, action.tzOffsetMinutes);
      if (next === prev) return state;
      const sticker = next.stickers.find((id) => !prev.stickers.includes(id));
      return {
        ...state,
        progress: { ...state.progress, [action.profileId]: next },
        outbox: enqueue(state.outbox, {
          profileId: action.profileId,
          op: 'progress.chest',
          payload: { freezes: next.freezes ?? 0, xp: next.xp - prev.xp, ...(sticker ? { stickerId: sticker } : {}) },
          createdAt: action.now,
        }),
      };
    }
    case 'ackOutbox': {
      const ok = new Set(action.ids);
      return { ...state, outbox: state.outbox.filter((i) => !ok.has(i.id)) };
    }
    case 'setTesterMode':
      return state.testerMode === action.enabled ? state : { ...state, testerMode: action.enabled };
    case 'resetAll':
      return { ...initialState, hydrated: true, testerMode: state.testerMode };
  }
}

export function toPersisted(state: AppState): PersistedState {
  const { hydrated: _h, ...rest } = state;
  void _h;
  return { ...rest, version: STATE_VERSION };
}
