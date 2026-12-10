import type { AgeTrack, ComprehensionQuestion, ConversationScenarioExercise, Exercise, ExerciseType } from '../content/types';
import { EXERCISE_TYPES } from '../content/types';
import { scorePronunciation, type PronunciationResult } from '../speech/score';
import { getGrader, taskFromExercise } from '../writing/grader';
import type { WritingReport } from '../writing/grader';
import { matchAnswer, normalizeText } from './normalize';

/** Minimum fraction of a letter stroke path the learner must cover to pass letter_trace. */
export const TRACE_PASS_COVERAGE = 0.6;
/** Comprehension / writing / matching: a score at or above this counts as "correct". */
export const PASS_SCORE = 0.6;

/** What a UI sends to the engine. One shape per interaction style. */
export type Answer =
  | { kind: 'index'; index: number } // picture_match, listen_tap, sound_discrimination, multiple_choice, preposition_choice, error_spotting, phonics_sound(pick), tense_transform(options)
  | { kind: 'text'; text: string } // type_answer, cloze, dictation, tense_transform
  | { kind: 'tiles'; tokens: string[] } // translate_tiles, sentence_order, spell_word (letters)
  | { kind: 'trace'; coverage: number } // letter_trace, 0..1
  | { kind: 'picks'; picks: number[] } // conversation_scenario (one pick per choice turn), reading/listening_comprehension (one pick per question)
  | { kind: 'ack' } // grammar_note, phonics_sound(learn)
  | { kind: 'speech'; alternatives: string[]; selfAssessed?: boolean } // speak_word, speak_sentence
  | { kind: 'pairs'; matches: number[] } // synonym_match, antonym_match: matches[i] = index of the right-hand item chosen for left item i
  | { kind: 'writing'; text: string }; // guided_writing, essay

export const answer = {
  index: (index: number): Answer => ({ kind: 'index', index }),
  text: (text: string): Answer => ({ kind: 'text', text }),
  tiles: (tokens: string[]): Answer => ({ kind: 'tiles', tokens }),
  trace: (coverage: number): Answer => ({ kind: 'trace', coverage }),
  picks: (picks: number[]): Answer => ({ kind: 'picks', picks }),
  ack: (): Answer => ({ kind: 'ack' }),
  speech: (alternatives: string[], selfAssessed = false): Answer => ({ kind: 'speech', alternatives, ...(selfAssessed ? { selfAssessed: true } : {}) }),
  pairs: (matches: number[]): Answer => ({ kind: 'pairs', matches }),
  writing: (text: string): Answer => ({ kind: 'writing', text }),
};

export interface GradeDetail {
  /** Per-question / per-pair correctness (comprehension, matching, conversation). */
  perItem?: boolean[];
  pronunciation?: PronunciationResult;
  selfAssessed?: boolean;
  writing?: WritingReport;
}

export interface GradeResult {
  correct: boolean;
  /** Short learner-facing message. */
  feedback: string;
  /** Human-readable correct answer (shown when wrong). */
  correctAnswer?: string;
  /** True when accepted despite a typo or missing accent. */
  near?: boolean;
  /** 0..1 partial credit. Absent on old-style results: treat as `correct ? 1 : 0` (see `scoreOf`). */
  score?: number;
  detail?: GradeDetail;
  /** True for writing: the result is not ready yet; grade with `gradeAnswerAsync` and send the session `answerGraded`. */
  pending?: boolean;
}

export const scoreOf = (r: Pick<GradeResult, 'correct' | 'score'>): number => r.score ?? (r.correct ? 1 : 0);

export interface GradeContext {
  /** Language of the course being learned (default 'en'). */
  lang?: string;
  /** Learner track: sets pronunciation leniency (default 'adult'). */
  track?: AgeTrack;
}

/** Grading context for a course and learner track: `{ lang: course.targetLang, track }`. */
export function gradeContext(course: { targetLang: string }, track: AgeTrack): GradeContext {
  return { lang: course.targetLang, track };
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

/** Teaching cards are not scored. */
export function isScored(ex: Exercise): boolean {
  if (ex.type === 'grammar_note') return false;
  if (ex.type === 'phonics_sound' && ex.mode === 'learn') return false;
  return true;
}

const NOT_AUTO: readonly ExerciseType[] = ['grammar_note', 'speak_word', 'speak_sentence', 'guided_writing', 'essay'];
/** Types that can be graded instantly and offline: usable in placement and test-out. */
export const AUTO_GRADABLE_TYPES: readonly ExerciseType[] = EXERCISE_TYPES.filter((t) => !NOT_AUTO.includes(t));
export function isAutoGradable(ex: Exercise): boolean {
  return isScored(ex) && AUTO_GRADABLE_TYPES.includes(ex.type);
}

const bad = (feedback: string): GradeResult => ({ correct: false, feedback, score: 0 });
const good = (feedback: string, extra: Partial<GradeResult> = {}): GradeResult => ({ correct: true, feedback, score: 1, ...extra });

function gradeIndex(index: number, answerIndex: number, labels: string[], okMsg: string, explanation?: string): GradeResult {
  if (!Number.isInteger(index) || index < 0 || index >= labels.length) return bad('Please choose one of the options.');
  if (index === answerIndex) return good(okMsg);
  return {
    correct: false,
    score: 0,
    feedback: explanation ? `Not quite. ${explanation}` : 'Not quite. Try to remember this one.',
    correctAnswer: labels[answerIndex],
  };
}

/** Conversation: all choice turns must be correct. Feedback is that of the first wrong pick, else a success message. */
function gradeConversation(ex: ConversationScenarioExercise, picks: number[]): GradeResult {
  const choiceTurns = ex.turns.filter((t) => t.speaker === 'user' && t.choices && t.choices.length > 0);
  if (picks.length < choiceTurns.length) return bad('Finish the conversation first.');
  const perItem: boolean[] = [];
  let first: GradeResult | undefined;
  for (let i = 0; i < choiceTurns.length; i++) {
    const choices = choiceTurns[i]!.choices!;
    const pick = choices[picks[i]!];
    if (!pick) return bad('Please choose one of the replies.');
    perItem.push(pick.correct);
    if (!pick.correct && !first) {
      const right = choices.find((c) => c.correct);
      first = { correct: false, feedback: pick.feedback, correctAnswer: right?.text, score: 0 };
    }
  }
  const score = perItem.length === 0 ? 1 : perItem.filter(Boolean).length / perItem.length;
  if (first) return { ...first, score, detail: { perItem } };
  return good('Great conversation!', { detail: { perItem } });
}

/** Grade a single choice inside a conversation, for turn-by-turn feedback in the UI. */
export function gradeConversationChoice(ex: ConversationScenarioExercise, choiceTurnIndex: number, pick: number): GradeResult {
  const turn = ex.turns.filter((t) => t.speaker === 'user' && t.choices && t.choices.length > 0)[choiceTurnIndex];
  const choice = turn?.choices?.[pick];
  if (!turn || !choice) return bad('Please choose one of the replies.');
  const right = turn.choices!.find((c) => c.correct);
  return { correct: choice.correct, score: choice.correct ? 1 : 0, feedback: choice.feedback, correctAnswer: choice.correct ? undefined : right?.text };
}

/** Per-question partial credit for reading / listening comprehension. */
function gradeQuestions(questions: ComprehensionQuestion[], picks: number[]): GradeResult {
  if (picks.length < questions.length) return bad('Answer every question first.');
  const perItem = questions.map((q, i) => picks[i] === q.answerIndex);
  const right = perItem.filter(Boolean).length;
  const score = questions.length === 0 ? 1 : right / questions.length;
  const correct = score >= PASS_SCORE;
  const firstWrong = questions.findIndex((_, i) => !perItem[i]);
  const q = firstWrong >= 0 ? questions[firstWrong]! : undefined;
  const feedback = right === questions.length ? 'All correct!' : `${right} of ${questions.length} correct.${q?.explanation ? ` ${q.explanation}` : ''}`;
  return {
    correct,
    score,
    feedback,
    ...(q && !correct ? { correctAnswer: q.options[q.answerIndex] } : {}),
    detail: { perItem },
  };
}

function tilesMatch(tokens: string[], want: string[], lang: string): boolean {
  const got = tokens.map((t) => normalizeText(t, lang)).filter(Boolean);
  const w = want.map((t) => normalizeText(t, lang)).filter(Boolean);
  return got.length === w.length && got.every((t, i) => t === w[i]);
}

/** Word-level overlap (longest common subsequence / target length) for dictation partial credit. */
function wordOverlap(got: string[], want: string[]): number {
  if (want.length === 0) return 0;
  const dp = Array.from({ length: got.length + 1 }, () => new Array<number>(want.length + 1).fill(0));
  for (let i = 1; i <= got.length; i++)
    for (let j = 1; j <= want.length; j++)
      dp[i]![j] = got[i - 1] === want[j - 1] ? dp[i - 1]![j - 1]! + 1 : Math.max(dp[i - 1]![j]!, dp[i]![j - 1]!);
  return dp[got.length]![want.length]! / want.length;
}

/** Grade an answer against an exercise. Never throws; wrong-shaped answers are simply incorrect. */
export function gradeAnswer(exercise: Exercise, ans: Answer, ctx: GradeContext = {}): GradeResult {
  const lang = ctx.lang ?? 'en';
  switch (exercise.type) {
    case 'letter_trace':
      if (ans.kind !== 'trace') return bad('Trace the letter with your finger.');
      return ans.coverage >= TRACE_PASS_COVERAGE ? good('Lovely tracing!') : bad('Try to follow the whole letter. You can do it!');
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
    case 'preposition_choice':
      if (ans.kind !== 'index') return bad('Choose a word.');
      return gradeIndex(ans.index, exercise.answerIndex, exercise.options, 'Correct!', exercise.explanation);
    case 'translate_tiles': {
      if (ans.kind !== 'tiles') return bad('Build the sentence with the tiles.');
      return tilesMatch(ans.tokens, exercise.answer, lang)
        ? good('Correct!')
        : { correct: false, score: 0, feedback: 'Not quite. Check the word order.', correctAnswer: exercise.answer.join(' ') };
    }
    case 'sentence_order': {
      if (ans.kind !== 'tiles') return bad('Put the words in order.');
      return tilesMatch(ans.tokens, exercise.tokens, lang)
        ? good('Correct!')
        : { correct: false, score: 0, feedback: exercise.explanation ? `Not quite. ${exercise.explanation}` : 'Not quite. Check the word order.', correctAnswer: exercise.tokens.join(' ') };
    }
    case 'spell_word': {
      if (ans.kind !== 'tiles') return bad('Spell the word with the letters.');
      const got = normalizeText(ans.tokens.join(''), lang).replace(/ /g, '');
      const want = normalizeText(exercise.word, lang).replace(/ /g, '');
      return got === want ? good('You spelled it!') : { correct: false, score: 0, feedback: 'Almost! Listen again and check the letters.', correctAnswer: exercise.word };
    }
    case 'cloze': {
      if (ans.kind !== 'text') return bad('Fill in the blank.');
      const m = matchAnswer(ans.text, [exercise.answer], exercise.options !== undefined, lang);
      if (m.kind === 'none') return { correct: false, score: 0, feedback: 'Not quite. Look at the sentence again.', correctAnswer: exercise.answer };
      return m.kind === 'exact' ? good('Correct!') : good(`Nearly! The spelling is "${exercise.answer}".`, { near: true });
    }
    case 'type_answer': {
      if (ans.kind !== 'text') return bad('Type your answer.');
      const m = matchAnswer(ans.text, exercise.acceptedAnswers, exercise.exact === true, lang);
      const primary = exercise.acceptedAnswers[0];
      if (m.kind === 'none') return { correct: false, score: 0, feedback: 'Not quite.', correctAnswer: primary };
      if (m.kind === 'exact') return good('Correct!');
      return good(m.kind === 'accent' ? `Correct! Watch the accents: "${m.matched}".` : `Almost! Check the spelling: "${m.matched}".`, { near: true });
    }
    case 'tense_transform': {
      let text: string;
      if (exercise.options) {
        if (ans.kind !== 'index') return bad('Choose an answer.');
        const opt = exercise.options[ans.index];
        if (opt === undefined) return bad('Please choose one of the options.');
        text = opt;
      } else {
        if (ans.kind !== 'text') return bad('Type the new sentence.');
        text = ans.text;
      }
      const m = matchAnswer(text, exercise.acceptedAnswers, true, lang);
      if (m.kind === 'none') return { correct: false, score: 0, feedback: exercise.explanation ? `Not quite. ${exercise.explanation}` : 'Not quite.', correctAnswer: exercise.acceptedAnswers[0] };
      return good('Correct!');
    }
    case 'dictation': {
      if (ans.kind !== 'text') return bad('Type what you hear.');
      const m = matchAnswer(ans.text, exercise.acceptedAnswers, false, lang);
      if (m.kind === 'exact') return good('Perfect!');
      if (m.kind === 'accent' || m.kind === 'typo') return good(`Nearly perfect! Check the spelling: "${m.matched}".`, { near: true, score: 0.9 });
      const got = normalizeText(ans.text, lang).split(' ').filter(Boolean);
      const best = Math.max(...exercise.acceptedAnswers.map((a) => wordOverlap(got, normalizeText(a, lang).split(' ').filter(Boolean))));
      return { correct: false, score: Math.round(best * 100) / 100 * 0.8, feedback: 'Not quite. Listen again and compare.', correctAnswer: exercise.acceptedAnswers[0] };
    }
    case 'error_spotting':
      if (ans.kind !== 'index') return bad('Tap the word that is wrong.');
      if (!Number.isInteger(ans.index) || ans.index < 0 || ans.index >= exercise.tokens.length) return bad('Tap one of the words.');
      return ans.index === exercise.errorIndex
        ? good(`Yes! ${exercise.explanation}`)
        : { correct: false, score: 0, feedback: `Not quite. The mistake is "${exercise.tokens[exercise.errorIndex]}". ${exercise.explanation}`, correctAnswer: exercise.correction };
    case 'synonym_match':
    case 'antonym_match': {
      if (ans.kind !== 'pairs') return bad('Match each word with its partner.');
      if (ans.matches.length < exercise.pairs.length) return bad('Match every word first.');
      const perItem = exercise.pairs.map((_, i) => ans.matches[i] === i);
      const right = perItem.filter(Boolean).length;
      const score = right / exercise.pairs.length;
      return right === exercise.pairs.length
        ? good('All matched!', { detail: { perItem } })
        : { correct: false, score, feedback: `${right} of ${exercise.pairs.length} matched. Check the others.`, correctAnswer: exercise.pairs.map((p) => `${p[0]} - ${p[1]}`).join(', '), detail: { perItem } };
    }
    case 'conversation_scenario':
      if (ans.kind !== 'picks') return bad('Choose your replies.');
      return gradeConversation(exercise, ans.picks);
    case 'reading_comprehension':
    case 'listening_comprehension':
      if (ans.kind !== 'picks') return bad('Answer the questions.');
      return gradeQuestions(exercise.questions, ans.picks);
    case 'grammar_note':
      return good('Got it!');
    case 'phonics_sound': {
      if (exercise.mode === 'learn') return good('Got it!');
      if (ans.kind !== 'index') return bad('Choose a letter.');
      const options = exercise.options ?? [];
      return gradeIndex(ans.index, exercise.answerIndex ?? options.indexOf(exercise.grapheme), options, 'Yes! Great listening!', exercise.explanation);
    }
    case 'speak_word':
    case 'speak_sentence': {
      if (ans.kind !== 'speech') return bad('Say it out loud.');
      if (ans.selfAssessed) return good('Well done for saying it!', { detail: { selfAssessed: true } });
      const r = scorePronunciation(exercise.target, ans.alternatives, {
        lang,
        track: ctx.track ?? 'adult',
        acceptAlso: exercise.acceptAlso,
        minScore: exercise.minScore,
      });
      if (r.passed) return { correct: true, score: r.score, feedback: r.score >= 0.9 ? 'Great saying!' : 'Good! You can be clearer, but I understood you.', detail: { pronunciation: r } };
      return { correct: false, score: r.score, feedback: r.hint ?? 'Not quite. Listen again and try once more.', correctAnswer: exercise.target, detail: { pronunciation: r } };
    }
    case 'guided_writing':
    case 'essay':
      if (ans.kind !== 'writing') return bad('Write your answer.');
      if (ans.text.trim() === '') return bad('Write something first.');
      return { correct: false, pending: true, feedback: 'Checking your writing...' };
    default: {
      const _never: never = exercise;
      void _never;
      return bad('This exercise is not supported in this version of the app.');
    }
  }
}

/**
 * Like `gradeAnswer`, but also resolves writing (guided_writing / essay) through the registered WritingGrader.
 * The returned result is never `pending`.
 */
export async function gradeAnswerAsync(exercise: Exercise, ans: Answer, ctx: GradeContext = {}): Promise<GradeResult> {
  const first = gradeAnswer(exercise, ans, ctx);
  if (!first.pending || ans.kind !== 'writing' || (exercise.type !== 'guided_writing' && exercise.type !== 'essay')) return first;
  const task = taskFromExercise(exercise, ctx.lang ?? 'en');
  const report = await getGrader().grade(task, ans.text);
  const score = Math.round(report.score) / 100;
  return {
    correct: score >= PASS_SCORE,
    score,
    feedback: `${report.band}: ${report.score} out of 100.`,
    detail: { writing: report },
  };
}
