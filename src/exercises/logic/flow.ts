/** Pure helpers for the lesson player and the results screens. No React / Expo imports. */
import type { Exercise, ExerciseType } from '../../core/content/types';
import type { GradeResult } from '../../core/engine/grade';
import type { AnsweredEntry } from '../../core/engine/session';

export type FeedbackKind = 'correct' | 'incorrect' | 'near';

/** Which FeedbackSheet to show for a result. Partial credit that still passes counts as correct. */
export function feedbackKind(result: Pick<GradeResult, 'correct' | 'near'>): FeedbackKind {
  if (!result.correct) return 'incorrect';
  return result.near ? 'near' : 'correct';
}

/** Speaking exercises are left out when the learner (or a parent) switched speaking off. */
export function excludedTypes(opts: { speakingMode: 'auto' | 'self' | 'off'; speakingEnabled?: boolean }): ExerciseType[] {
  const off = opts.speakingMode === 'off' || opts.speakingEnabled === false;
  return off ? ['speak_word', 'speak_sentence'] : [];
}

/** Whole minutes spent, at least 1, at most 60. */
export function minutesSince(startedAt: number, now: number): number {
  return Math.max(1, Math.min(60, Math.round((now - startedAt) / 60_000)));
}

/** 0..100 integer for display. */
export const toPercent = (accuracy: number): number => Math.max(0, Math.min(100, Math.round(accuracy * 100)));

/** Exercises that the player resolves itself without a Check press (teaching cards). */
export function isTeachingCard(ex: Exercise): boolean {
  return ex.type === 'grammar_note' || (ex.type === 'phonics_sound' && ex.mode === 'learn');
}

/** Ids of the exercises answered wrongly, in order, from the session entries. */
export function mistakeIds(entries: readonly AnsweredEntry[] | undefined): string[] {
  return (entries ?? []).filter((e) => e.scored && !e.correct).map((e) => e.exerciseId);
}

/** Short learner-facing question text plus the correct answer, for the "mistakes to review" list. */
export function describeExercise(ex: Exercise): { prompt: string; answer: string } {
  switch (ex.type) {
    case 'letter_trace':
      return { prompt: `Trace the letter ${ex.letter}`, answer: ex.word };
    case 'picture_match':
    case 'listen_tap':
      return { prompt: ex.type === 'picture_match' ? ex.promptWord : ex.audioText, answer: ex.options[ex.answerIndex]?.label ?? '' };
    case 'sound_discrimination':
      return { prompt: `Listen: ${ex.audioText}`, answer: ex.options[ex.answerIndex] ?? '' };
    case 'multiple_choice':
      return { prompt: ex.prompt, answer: ex.options[ex.answerIndex] ?? '' };
    case 'translate_tiles':
      return { prompt: ex.source, answer: ex.answer.join(' ') };
    case 'cloze':
      return { prompt: ex.sentenceWithBlank, answer: ex.answer };
    case 'type_answer':
      return { prompt: ex.prompt, answer: ex.acceptedAnswers[0] ?? '' };
    case 'conversation_scenario':
      return { prompt: ex.title, answer: ex.turns.filter((t) => t.choices).map((t) => t.choices!.find((c) => c.correct)?.text ?? '').join(' / ') };
    case 'grammar_note':
      return { prompt: ex.title, answer: '' };
    case 'phonics_sound':
      return { prompt: `Sound ${ex.grapheme}`, answer: ex.options?.[ex.answerIndex ?? -1] ?? ex.grapheme };
    case 'speak_word':
    case 'speak_sentence':
      return { prompt: 'Say it', answer: ex.display ?? ex.target };
    case 'spell_word':
      return { prompt: 'Spell the word', answer: ex.word };
    case 'synonym_match':
    case 'antonym_match':
      return { prompt: ex.type === 'synonym_match' ? 'Match the words with the same meaning' : 'Match the opposites', answer: ex.pairs.map((p) => `${p[0]} - ${p[1]}`).join(', ') };
    case 'tense_transform':
      return { prompt: `${ex.instruction} ${ex.sentence}`.trim(), answer: ex.acceptedAnswers[0] ?? '' };
    case 'preposition_choice':
      return { prompt: ex.sentenceWithBlank, answer: ex.options[ex.answerIndex] ?? '' };
    case 'sentence_order':
      return { prompt: 'Put the words in order', answer: ex.tokens.join(' ') };
    case 'error_spotting':
      return { prompt: ex.tokens.join(' '), answer: ex.correction };
    case 'reading_comprehension':
      return { prompt: ex.title, answer: ex.questions.map((q) => q.options[q.answerIndex] ?? '').join(' / ') };
    case 'listening_comprehension':
      return { prompt: 'Listening', answer: ex.questions.map((q) => q.options[q.answerIndex] ?? '').join(' / ') };
    case 'dictation':
      return { prompt: 'Dictation', answer: ex.acceptedAnswers[0] ?? ex.audioText };
    case 'guided_writing':
    case 'essay':
      return { prompt: ex.prompt, answer: '' };
  }
}
