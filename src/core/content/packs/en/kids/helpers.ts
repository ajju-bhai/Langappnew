import type { ExerciseDraft, GlossaryEntry, PartOfSpeech } from '../../../types';
import { ex, place } from '../builders';

/** Small deterministic helpers shared by the kids level files (no randomness: content ids must be stable). */

/** Put an image on an exercise draft (the builders do not take `imageId` for every type). */
export function withImage<T extends ExerciseDraft>(draft: T, imageId: string): T {
  return { ...draft, imageId } as T;
}

/** `n` items from `pool` starting at `start`, wrapping around, skipping anything in `avoid`. */
export function take<T>(pool: readonly T[], n: number, start: number, avoid: readonly T[] = []): T[] {
  const usable = pool.filter((p) => !avoid.includes(p));
  const out: T[] = [];
  for (let i = 0; i < usable.length && out.length < n; i++) out.push(usable[(start + i) % usable.length]!);
  return out;
}

/** Multiple choice with a picture above it. */
export function mcPic(prompt: string, imageId: string, answer: string, distractors: string[], pos: number, explanation?: string): ExerciseDraft {
  return withImage(ex.mcAnswer(prompt, answer, distractors, pos, explanation), imageId);
}

/** Cloze (fill the gap) with a picture above it. */
export function clozePic(sentenceWithBlank: string, answer: string, options: string[], imageId: string): ExerciseDraft {
  return withImage(ex.cloze(sentenceWithBlank, answer, options), imageId);
}

/** Listen-and-tap with the answer at a rotating position. */
export function listen(audioText: string, answerId: string, distractorIds: string[], n: number): ExerciseDraft {
  return ex.listenTap(audioText, answerId, distractorIds, n % (distractorIds.length + 1));
}

/** Picture match with the answer at a rotating position. */
export function match(promptWord: string, answerId: string, distractorIds: string[], n: number): ExerciseDraft {
  return ex.pictureMatch(promptWord, answerId, distractorIds, n % (distractorIds.length + 1));
}

/** Compact glossary rows: [word, part of speech, meaning, example, imageId?]. */
export type GlossaryRow = [word: string, pos: PartOfSpeech, meaning: string, example: string, imageId?: string];
export function glossaryFrom(rows: GlossaryRow[]): GlossaryEntry[] {
  return rows.map(([word, pos, meaning, example, imageId]) => ({ word, pos, meaning, example, ...(imageId ? { imageId } : {}) }));
}

export { place };
