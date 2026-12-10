import type { ImageOption, ListenTapExercise, PictureMatchExercise, SoundDiscriminationExercise } from '../types';
import { illustrationLabel } from '../../media/illustrations';

export const img = (imageId: string): ImageOption => ({ imageId, label: illustrationLabel(imageId) });

/** Build image options with the answer inserted at `pos` (0-based) among the distractors. */
export function imageChoices(answerId: string, distractorIds: string[], pos: number) {
  const ids = [...distractorIds];
  const at = Math.min(pos, ids.length);
  ids.splice(at, 0, answerId);
  return { options: ids.map(img), answerIndex: at };
}

export function pictureMatch(
  id: string,
  promptWord: string,
  answerId: string,
  distractors: string[],
  pos: number,
  audioText: string = promptWord,
): PictureMatchExercise {
  return { id, type: 'picture_match', promptWord, audioText, ...imageChoices(answerId, distractors, pos) };
}

export function listenTap(
  id: string,
  audioText: string,
  answerId: string,
  distractors: string[],
  pos: number,
): ListenTapExercise {
  return { id, type: 'listen_tap', audioText, ...imageChoices(answerId, distractors, pos) };
}

export function soundPick(
  id: string,
  audioText: string,
  options: string[],
  hint?: string,
): SoundDiscriminationExercise {
  const answerIndex = options.indexOf(audioText);
  if (answerIndex < 0) throw new Error(`soundPick: "${audioText}" not in options`);
  return { id, type: 'sound_discrimination', audioText, options, answerIndex, ...(hint ? { hint } : {}) };
}

import type { MultipleChoiceExercise, ClozeExercise, TranslateTilesExercise, TypeAnswerExercise } from '../types';

export function mc(
  id: string,
  prompt: string,
  options: string[],
  answerIndex: number,
  explanation?: string,
  translation?: string,
): MultipleChoiceExercise {
  return {
    id,
    type: 'multiple_choice',
    prompt,
    options,
    answerIndex,
    ...(explanation ? { explanation } : {}),
    ...(translation ? { translation } : {}),
  };
}

export function cloze(id: string, sentenceWithBlank: string, answer: string, options?: string[], translation?: string): ClozeExercise {
  return { id, type: 'cloze', sentenceWithBlank, answer, ...(options ? { options } : {}), ...(translation ? { translation } : {}) };
}

export function tiles(id: string, source: string, answer: string[], distractors: string[]): TranslateTilesExercise {
  return { id, type: 'translate_tiles', source, answer, distractors };
}

export function typeAnswer(id: string, prompt: string, acceptedAnswers: string[], exact = false): TypeAnswerExercise {
  return { id, type: 'type_answer', prompt, acceptedAnswers, ...(exact ? { exact: true } : {}) };
}
