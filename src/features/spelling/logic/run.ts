import { makeSpellingItem, scriptOf, type SpellingItem, type SpellingResult } from '../../../core';
import type { AgeTrack } from '../../../core';

/** Progress through one spelling session: the queue grows by one retry for every word missed the first time. */
export interface RunState {
  queue: SpellingItem[];
  pos: number;
  results: SpellingResult[];
  run: number;
}

export function startRun(items: SpellingItem[]): RunState {
  return { queue: items, pos: 0, results: [], run: 0 };
}

/** The retry question for a missed word: built from tiles (or typed for older learners in Latin script). */
export function retryItem(item: SpellingItem, lang: string, track: AgeTrack): SpellingItem {
  const latin = scriptOf(item.word.word) === 'latin';
  const mode = track !== 'kids' && latin ? 'typed' : 'tiles';
  return { ...makeSpellingItem(item.word, lang, track, mode, undefined, item.key.length * 31 + 7), key: item.key, review: true };
}

export function isRetry(state: RunState, pos = state.pos): boolean {
  const key = state.queue[pos]?.key;
  return state.queue.findIndex((q) => q.key === key) < pos;
}

/** Record one answer and move the queue on. */
export function answerRun(state: RunState, correct: boolean, lang: string, track: AgeTrack): RunState {
  const item = state.queue[state.pos];
  if (!item) return state;
  if (isRetry(state)) {
    const results = state.results.map((r) => (r.key === item.key ? { ...r, solved: correct } : r));
    return { ...state, results, pos: state.pos + 1 };
  }
  const results = [...state.results, { key: item.key, firstTry: correct, solved: correct }];
  const queue = correct ? state.queue : [...state.queue, retryItem(item, lang, track)];
  return { queue, results, pos: state.pos + 1, run: correct ? state.run + 1 : 0 };
}

export function runFinished(state: RunState): boolean {
  return state.pos >= state.queue.length;
}
