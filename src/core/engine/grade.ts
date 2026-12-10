import type { ConversationScenarioExercise, Exercise } from '../content/types';
import { EXERCISE_TYPES } from '../content/types';
import { matchAnswer, normalizeText } from './normalize';

/** Minimum fraction of a letter stroke path the learner must cover to pass letter_trace. */
export const TRACE_PASS_COVERAGE = 0.6;

/** What a UI sends to the engine. One shape per interaction style. */
export type Answer =
  | { kind: 'index'; index: number } // picture_match, listen_tap, sound_discrimination, multiple_choice
  | { kind: 'text'; text: string } // type_answer, cloze
  | { kind: 'tiles'; tokens: string[] } // translate_tiles (tokens in the order the learner placed them)
  | { kind: 'trace'; coverage: number } // letter_trace, 0..1
  | { kind: 'picks'; picks: number[] } // conversation_scenario: chosen index for each choice-turn, in order
  | { kind: 'ack' }; // grammar_note

export const answer = {
  index: (index: number): Answer => ({ kind: 'index', index }),
  text: (text: string): Answer => ({ kind: 'text', text }),
  tiles: (tokens: string[]): Answer => ({ kind: 'tiles', tokens }),
  trace: (coverage: number): Answer => ({ kind: 'trace', coverage }),
  picks: (picks: number[]): Answer => ({ kind: 'picks', picks }),
  ack: (): Answer => ({ kind: 'ack' }),
};

export interface GradeResult {
  correct: boolean;
  /** Short learner-facing message. */
  feedback: string;
  /** Human-readable correct answer (shown when wrong). */
  correctAnswer?: string;
  /** True when accepted despite a typo or missing accent. */
  near?: boolean;
}

/** Runtime guard: packs from newer app versions may contain exercise types we do not know. */
export function isKnownExercise(ex: unknown): ex is Exercise {
  return (
    typeof ex === 'object' &&
    ex !== null &&
    typeof (ex as { type?: unknown }).type === 'string' &&
    (EXERCISE_TYPES as readonly string[]).includes((ex as { type: string }).type)
  );
}

/** grammar_note is teaching content and is not scored. */
export function isScored(ex: Exercise): boolean {
  return ex.type !== 'grammar_note';
}

const bad = (feedback: string): GradeResult => ({ correct: false, feedback });

function gradeIndex(index: number, answerIndex: number, labels: string[], okMsg: string, explanation?: string): GradeResult {
  if (!Number.isInteger(index) || index < 0 || index >= labels.length) return bad('Please choose one of the options.');
  if (index === answerIndex) return { correct: true, feedback: okMsg };
  return {
    correct: false,
    feedback: explanation ? `Not quite. ${explanation}` : 'Not quite. Try to remember this one.',
    correctAnswer: labels[answerIndex],
  };
}

/** Conversation: all choice turns must be correct. Feedback is that of the first wrong pick, else a success message. */
function gradeConversation(ex: ConversationScenarioExercise, picks: number[]): GradeResult {
  const choiceTurns = ex.turns.filter((t) => t.speaker === 'user' && t.choices && t.choices.length > 0);
  if (picks.length < choiceTurns.length) return bad('Finish the conversation first.');
  for (let i = 0; i < choiceTurns.length; i++) {
    const choices = choiceTurns[i]!.choices!;
    const pick = choices[picks[i]!];
    if (!pick) return bad('Please choose one of the replies.');
    if (!pick.correct) {
      const right = choices.find((c) => c.correct);
      return { correct: false, feedback: pick.feedback, correctAnswer: right?.text };
    }
  }
  return { correct: true, feedback: 'Great conversation!' };
}

/** Grade a single choice inside a conversation, for turn-by-turn feedback in the UI. */
export function gradeConversationChoice(ex: ConversationScenarioExercise, choiceTurnIndex: number, pick: number): GradeResult {
  const turn = ex.turns.filter((t) => t.speaker === 'user' && t.choices && t.choices.length > 0)[choiceTurnIndex];
  const choice = turn?.choices?.[pick];
  if (!turn || !choice) return bad('Please choose one of the replies.');
  const right = turn.choices!.find((c) => c.correct);
  return { correct: choice.correct, feedback: choice.feedback, correctAnswer: choice.correct ? undefined : right?.text };
}

/** Grade an answer against an exercise. Never throws; wrong-shaped answers are simply incorrect. */
export function gradeAnswer(exercise: Exercise, ans: Answer): GradeResult {
  switch (exercise.type) {
    case 'letter_trace':
      if (ans.kind !== 'trace') return bad('Trace the letter with your finger.');
      return ans.coverage >= TRACE_PASS_COVERAGE
        ? { correct: true, feedback: 'Lovely tracing!' }
        : bad('Try to follow the whole letter. You can do it!');
    case 'picture_match':
    case 'listen_tap':
      if (ans.kind !== 'index') return bad('Tap a picture.');
      return gradeIndex(ans.index, exercise.answerIndex, exercise.options.map((o) => o.label), 'Yes! Well done!', `It was ${exercise.options[exercise.answerIndex]?.label}.`);
    case 'sound_discrimination':
      if (ans.kind !== 'index') return bad('Choose a word.');
      return gradeIndex(ans.index, exercise.answerIndex, exercise.options, 'Great listening!', exercise.hint);
    case 'multiple_choice':
      if (ans.kind !== 'index') return bad('Choose an answer.');
      return gradeIndex(ans.index, exercise.answerIndex, exercise.options, 'Correct!', exercise.explanation);
    case 'translate_tiles': {
      if (ans.kind !== 'tiles') return bad('Build the sentence with the tiles.');
      const got = ans.tokens.map(normalizeText).filter(Boolean);
      const want = exercise.answer.map(normalizeText).filter(Boolean);
      const ok = got.length === want.length && got.every((t, i) => t === want[i]);
      return ok ? { correct: true, feedback: 'Correct!' } : { correct: false, feedback: 'Not quite. Check the word order.', correctAnswer: exercise.answer.join(' ') };
    }
    case 'cloze': {
      if (ans.kind !== 'text') return bad('Fill in the blank.');
      const m = matchAnswer(ans.text, [exercise.answer], exercise.options !== undefined);
      if (m.kind === 'none') return { correct: false, feedback: 'Not quite. Look at the sentence again.', correctAnswer: exercise.answer };
      return m.kind === 'exact' ? { correct: true, feedback: 'Correct!' } : { correct: true, near: true, feedback: `Nearly! The spelling is "${exercise.answer}".` };
    }
    case 'type_answer': {
      if (ans.kind !== 'text') return bad('Type your answer.');
      const m = matchAnswer(ans.text, exercise.acceptedAnswers, exercise.exact === true);
      const primary = exercise.acceptedAnswers[0];
      if (m.kind === 'none') return { correct: false, feedback: 'Not quite.', correctAnswer: primary };
      if (m.kind === 'exact') return { correct: true, feedback: 'Correct!' };
      return { correct: true, near: true, feedback: m.kind === 'accent' ? `Correct! Watch the accents: "${m.matched}".` : `Almost! Check the spelling: "${m.matched}".` };
    }
    case 'conversation_scenario':
      if (ans.kind !== 'picks') return bad('Choose your replies.');
      return gradeConversation(exercise, ans.picks);
    case 'grammar_note':
      return { correct: true, feedback: 'Got it!' };
    default: {
      const _never: never = exercise;
      void _never;
      return bad('This exercise is not supported in this version of the app.');
    }
  }
}
