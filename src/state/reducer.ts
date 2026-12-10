import { createCard, review, type Grade, type SrsCard } from '../core/srs';
import {
  awardSticker,
  emptyProgress,
  recordLessonResult,
  updateStreak,
  type Progress,
  type SessionSummary,
  type UserProfile,
} from '../core/engine';
import { enqueue, type OutboxItem } from './sync';

export const STATE_VERSION = 1;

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
};

export type AppAction =
  | { type: 'hydrate'; state: Partial<PersistedState> | null }
  | { type: 'addProfile'; profile: UserProfile; makeActive?: boolean; now: number }
  | { type: 'updateProfile'; profileId: string; patch: Partial<Omit<UserProfile, 'id'>>; now: number }
  | { type: 'removeProfile'; profileId: string; now: number }
  | { type: 'setActiveProfile'; profileId: string | null }
  | {
      type: 'recordLesson';
      profileId: string;
      lessonId: string;
      summary: SessionSummary;
      words: string[];
      now: number;
      tzOffsetMinutes: number;
    }
  | { type: 'awardSticker'; profileId: string; stickerId: string; now: number }
  | { type: 'srsAddCards'; profileId: string; cardIds: string[]; now: number }
  | { type: 'srsReview'; profileId: string; cardId: string; grade: Grade; now: number }
  | { type: 'ackOutbox'; ids: string[] }
  | { type: 'resetAll' };

export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'hydrate': {
      const s = action.state;
      if (!s) return { ...state, hydrated: true };
      const profiles = s.profiles ?? [];
      const active = s.activeProfileId && profiles.some((p) => p.id === s.activeProfileId) ? s.activeProfileId : null;
      return {
        ...state,
        hydrated: true,
        profiles,
        activeProfileId: active,
        progress: s.progress ?? {},
        srs: s.srs ?? {},
        outbox: s.outbox ?? [],
      };
    }
    case 'addProfile': {
      const { profile } = action;
      if (state.profiles.some((p) => p.id === profile.id)) return state;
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
    case 'setActiveProfile':
      if (action.profileId !== null && !state.profiles.some((p) => p.id === action.profileId)) return state;
      return { ...state, activeProfileId: action.profileId };
    case 'recordLesson': {
      const prev = state.progress[action.profileId];
      if (!prev) return state;
      let next = recordLessonResult(prev, action.lessonId, action.summary, action.words, action.now);
      next = updateStreak(next, action.now, action.tzOffsetMinutes);
      return {
        ...state,
        progress: { ...state.progress, [action.profileId]: next },
        outbox: enqueue(state.outbox, {
          profileId: action.profileId,
          op: 'progress.lesson',
          payload: { lessonId: action.lessonId, stars: action.summary.stars, accuracy: action.summary.accuracy, xp: action.summary.xp },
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
      return {
        ...state,
        srs: { ...state.srs, [action.profileId]: { ...cards, [card.id]: updated } },
        outbox: enqueue(state.outbox, { profileId: action.profileId, op: 'srs.review', payload: updated, createdAt: action.now }),
      };
    }
    case 'ackOutbox': {
      const ok = new Set(action.ids);
      return { ...state, outbox: state.outbox.filter((i) => !ok.has(i.id)) };
    }
    case 'resetAll':
      return { ...initialState, hydrated: true };
  }
}

export function toPersisted(state: AppState): PersistedState {
  const { hydrated: _h, ...rest } = state;
  void _h;
  return rest;
}
