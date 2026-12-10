/**
 * Content builders for the English pack. Level files describe content as plain data using these helpers;
 * ids are assigned from position, so they are deterministic: `en-kids.k1.u2.l3.e4`.
 *
 *   export const level: Level = buildLevel('en-kids', { code: 'K1', ... }, [
 *     unit({ title, description, objectives, skills }, [
 *       lesson({ title, objectives, skill: 'phonics', words: ['sun'] }, [
 *         ex.phonicsLearn('s'),
 *         ex.pictureMatch('sun', 'sun', ['pig', 'nest'], 0),
 *       ]),
 *     ]),
 *   ]);
 */
import type {
  ClozeExercise,
  ComprehensionQuestion,
  ConversationChoice,
  ConversationTurn,
  EssayExercise,
  ExerciseDraft,
  GoalTag,
  GuidedWritingExercise,
  ImageOption,
  Level,
  Lesson,
  LessonKind,
  Register,
  ScriptLine,
  Skill,
  Status,
  Tense,
  Unit,
  UnitKind,
  CefrLevel,
  WritingGenre,
} from '../../types';
import { pictureLabel } from '../../../media/pictures';

// ------------------------------------------------------------------ structure builders

export interface LessonSpec {
  title: string;
  objectives: string[];
  skill: Skill;
  kind?: LessonKind;
  estMinutes?: number;
  words?: string[];
}
export interface LessonDraft extends Omit<Lesson, 'id' | 'exercises'> {
  exercises: ExerciseDraft[];
}

/** One lesson (6-14 exercises). `kind` defaults from the skill; `estMinutes` from the exercise count. */
export function lesson(spec: LessonSpec, exercises: ExerciseDraft[]): LessonDraft {
  const kindBySkill: Record<Skill, LessonKind> = { phonics: 'learn', vocabulary: 'practice', grammar: 'practice', listening: 'listen', speaking: 'speak', reading: 'read', writing: 'write' };
  return {
    title: spec.title,
    objectives: spec.objectives,
    skill: spec.skill,
    kind: spec.kind ?? kindBySkill[spec.skill],
    estMinutes: spec.estMinutes ?? Math.max(2, Math.round(exercises.length * 0.6)),
    ...(spec.words ? { words: spec.words } : {}),
    exercises,
  };
}

export interface UnitSpec {
  title: string;
  description: string;
  objectives: string[];
  /** Defaults to the distinct skills of the lessons. */
  skills?: Skill[];
  goalTags?: GoalTag[];
  kind?: UnitKind;
  imageId?: string;
  status?: Status;
}
export interface UnitDraft extends Omit<Unit, 'id' | 'lessons'> {
  lessons: LessonDraft[];
}

export function unit(spec: UnitSpec, lessons: LessonDraft[]): UnitDraft {
  return {
    title: spec.title,
    description: spec.description,
    objectives: spec.objectives,
    skills: spec.skills ?? Array.from(new Set(lessons.map((l) => l.skill))),
    goalTags: spec.goalTags ?? ['everyday'],
    kind: spec.kind ?? 'core',
    ...(spec.imageId ? { imageId: spec.imageId } : {}),
    status: spec.status ?? (lessons.length > 0 ? 'available' : 'coming_soon'),
    lessons,
  };
}

/** A unit announced but not written yet. */
export function comingSoonUnit(spec: Omit<UnitSpec, 'status'>): UnitDraft {
  return unit({ ...spec, status: 'coming_soon', skills: spec.skills ?? ['grammar'] }, []);
}

export interface LevelSpec {
  /** 'K1'..'K4', 'T1'..'T4', 'A1', 'A2', 'B1', 'B2', 'C1'. */
  code: string;
  cefr?: CefrLevel;
  title: string;
  description: string;
  canDo: string[];
  status?: Status;
}

/** Ids: level `course.code`, unit `.uN`, lesson `.lN`, exercise `.eN` (1-based, by position). */
export function buildLevel(courseId: string, spec: LevelSpec, units: UnitDraft[]): Level {
  const levelId = `${courseId}.${spec.code.toLowerCase()}`;
  return {
    id: levelId,
    code: spec.code,
    ...(spec.cefr ? { cefr: spec.cefr } : {}),
    title: spec.title,
    description: spec.description,
    canDo: spec.canDo,
    status: spec.status ?? (units.length > 0 ? 'available' : 'coming_soon'),
    units: units.map((u, ui) => {
      const unitId = `${levelId}.u${ui + 1}`;
      return {
        ...u,
        id: unitId,
        lessons: u.lessons.map((l, li) => {
          const lessonId = `${unitId}.l${li + 1}`;
          return { ...l, id: lessonId, exercises: l.exercises.map((e, ei) => ({ ...e, id: `${lessonId}.e${ei + 1}` })) as Lesson['exercises'] };
        }),
      };
    }),
  };
}

/** A level stub that content agents replace with `buildLevel(courseId, spec, units)`. */
export function levelStub(courseId: string, spec: Omit<LevelSpec, 'status'>): Level {
  return buildLevel(courseId, { ...spec, status: 'coming_soon' }, []);
}

// ------------------------------------------------------------------ exercise helpers

export const img = (imageId: string): ImageOption => ({ imageId, label: pictureLabel(imageId) });

/** Put `answer` at index `pos` among `others` (clamped). Returns the list and the answer index. */
export function place<T>(answer: T, others: readonly T[], pos: number): { list: T[]; answerIndex: number } {
  const list = [...others];
  const at = Math.max(0, Math.min(pos, list.length));
  list.splice(at, 0, answer);
  return { list, answerIndex: at };
}

/** Comprehension question with the right answer at `pos`. */
export function question(prompt: string, answer: string, distractors: string[], pos: number, explanation?: string): ComprehensionQuestion {
  const { list, answerIndex } = place(answer, distractors, pos);
  return { prompt, options: list, answerIndex, ...(explanation ? { explanation } : {}) };
}

/** Conversation turns. */
export const turn = {
  npc: (text: string, translation?: string): ConversationTurn => ({ speaker: 'npc', text, ...(translation ? { translation } : {}) }),
  /** `choices` are [text, correct, feedback]. */
  user: (choices: Array<[string, boolean, string]>): ConversationTurn => ({
    speaker: 'user',
    text: '',
    choices: choices.map(([text, correct, feedback]): ConversationChoice => ({ text, correct, feedback })),
  }),
};

export interface ExtraFields {
  translation?: string;
  explanation?: string;
  imageId?: string;
}
const extras = (e?: ExtraFields) => ({ ...(e?.translation ? { translation: e.translation } : {}), ...(e?.explanation ? { explanation: e.explanation } : {}), ...(e?.imageId ? { imageId: e.imageId } : {}) });

export const ex = {
  letterTrace: (letter: string, strokes: string[], word: string, imageId: string): ExerciseDraft => ({ type: 'letter_trace', letter, strokes, word, imageId }),

  pictureMatch: (promptWord: string, answerId: string, distractorIds: string[], pos: number, audioText: string = promptWord): ExerciseDraft => {
    const { list, answerIndex } = place(answerId, distractorIds, pos);
    return { type: 'picture_match', promptWord, audioText, options: list.map(img), answerIndex };
  },
  listenTap: (audioText: string, answerId: string, distractorIds: string[], pos: number): ExerciseDraft => {
    const { list, answerIndex } = place(answerId, distractorIds, pos);
    return { type: 'listen_tap', audioText, options: list.map(img), answerIndex };
  },
  /** `audioText` must be one of `options`. */
  soundPick: (audioText: string, options: string[], hint?: string): ExerciseDraft => {
    const answerIndex = options.indexOf(audioText);
    if (answerIndex < 0) throw new Error(`soundPick: "${audioText}" not in options`);
    return { type: 'sound_discrimination', audioText, options, answerIndex, ...(hint ? { hint } : {}) };
  },
  mc: (prompt: string, options: string[], answerIndex: number, explanation?: string, translation?: string): ExerciseDraft => ({ type: 'multiple_choice', prompt, options, answerIndex, ...extras({ explanation, translation }) }),
  /** Multiple choice with the right answer inserted at `pos` among `distractors`. */
  mcAnswer: (prompt: string, answer: string, distractors: string[], pos: number, explanation?: string): ExerciseDraft => {
    const { list, answerIndex } = place(answer, distractors, pos);
    return { type: 'multiple_choice', prompt, options: list, answerIndex, ...extras({ explanation }) };
  },
  cloze: (sentenceWithBlank: string, answer: string, options?: string[], translation?: string): ExerciseDraft => ({ type: 'cloze', sentenceWithBlank, answer, ...(options ? { options } : {}), ...extras({ translation }) }) as Omit<ClozeExercise, 'id'>,
  tiles: (source: string, answer: string[], distractors: string[]): ExerciseDraft => ({ type: 'translate_tiles', source, answer, distractors }),
  typeAnswer: (prompt: string, acceptedAnswers: string[], exact = false): ExerciseDraft => ({ type: 'type_answer', prompt, acceptedAnswers, ...(exact ? { exact: true } : {}) }),
  conversation: (title: string, turns: ConversationTurn[]): ExerciseDraft => ({ type: 'conversation_scenario', title, turns }),
  grammarNote: (title: string, markdown: string): ExerciseDraft => ({ type: 'grammar_note', title, markdown }),

  phonicsLearn: (grapheme: string): ExerciseDraft => ({ type: 'phonics_sound', grapheme, mode: 'learn' }),
  /** `options` are graphemes; `grapheme` must be one of them (the spoken sound is the answer). */
  phonicsPick: (grapheme: string, options: string[]): ExerciseDraft => {
    const answerIndex = options.indexOf(grapheme);
    if (answerIndex < 0) throw new Error(`phonicsPick: "${grapheme}" not in options`);
    return { type: 'phonics_sound', grapheme, mode: 'pick', options, answerIndex };
  },
  speakWord: (target: string, o: { display?: string; ipa?: string; acceptAlso?: string[]; minScore?: number } & ExtraFields = {}): ExerciseDraft => ({
    type: 'speak_word',
    target,
    ...(o.display ? { display: o.display } : {}),
    ...(o.ipa ? { ipa: o.ipa } : {}),
    ...(o.acceptAlso ? { acceptAlso: o.acceptAlso } : {}),
    ...(o.minScore ? { minScore: o.minScore } : {}),
    ...extras(o),
  }),
  speakSentence: (target: string, o: { display?: string; ipa?: string; acceptAlso?: string[]; minScore?: number; audioFirst?: boolean } & ExtraFields = {}): ExerciseDraft => ({
    type: 'speak_sentence',
    target,
    ...(o.display ? { display: o.display } : {}),
    ...(o.ipa ? { ipa: o.ipa } : {}),
    ...(o.acceptAlso ? { acceptAlso: o.acceptAlso } : {}),
    ...(o.minScore ? { minScore: o.minScore } : {}),
    ...(o.audioFirst !== undefined ? { audioFirst: o.audioFirst } : {}),
    ...extras(o),
  }),
  spellWord: (word: string, imageId: string, letters: string[] = []): ExerciseDraft => ({ type: 'spell_word', word, imageId, letters }),
  synonymMatch: (pairs: Array<[string, string]>, distractors?: string[]): ExerciseDraft => ({ type: 'synonym_match', pairs, ...(distractors ? { distractors } : {}) }),
  antonymMatch: (pairs: Array<[string, string]>, distractors?: string[]): ExerciseDraft => ({ type: 'antonym_match', pairs, ...(distractors ? { distractors } : {}) }),
  tenseTransform: (sentence: string, from: Tense, to: Tense, instruction: string, acceptedAnswers: string[], options?: string[], explanation?: string): ExerciseDraft => ({
    type: 'tense_transform',
    sentence,
    from,
    to,
    instruction,
    acceptedAnswers,
    ...(options ? { options } : {}),
    ...extras({ explanation }),
  }),
  /** `answer` is the right option (string) or its index. */
  prepositionChoice: (sentenceWithBlank: string, options: string[], answer: string | number, imageId?: string): ExerciseDraft => {
    const answerIndex = typeof answer === 'number' ? answer : options.indexOf(answer);
    if (answerIndex < 0) throw new Error(`prepositionChoice: "${String(answer)}" not in options`);
    return { type: 'preposition_choice', sentenceWithBlank, options, answerIndex, ...extras({ imageId }) };
  },
  sentenceOrder: (tokens: string[], distractors?: string[]): ExerciseDraft => ({ type: 'sentence_order', tokens, ...(distractors ? { distractors } : {}) }),
  /** `sentence` is split on spaces; `errorIndex` points at the wrong word. */
  errorSpotting: (sentence: string | string[], errorIndex: number, correction: string, explanation: string): ExerciseDraft => ({
    type: 'error_spotting',
    tokens: Array.isArray(sentence) ? sentence : sentence.split(' '),
    errorIndex,
    correction,
    explanation,
  }),
  reading: (title: string, passage: string, questions: ComprehensionQuestion[]): ExerciseDraft => ({ type: 'reading_comprehension', title, passage, questions }),
  listening: (script: ScriptLine[], questions: ComprehensionQuestion[], o: { rate?: number; transcriptAfter?: boolean } = {}): ExerciseDraft => ({
    type: 'listening_comprehension',
    script,
    questions,
    transcriptAfter: o.transcriptAfter ?? true,
    ...(o.rate ? { rate: o.rate } : {}),
  }),
  /** `acceptedAnswers` defaults to `[audioText]`. */
  dictation: (audioText: string, acceptedAnswers: string[] = [audioText], rate?: number): ExerciseDraft => ({ type: 'dictation', audioText, acceptedAnswers, ...(rate ? { rate } : {}) }),
  guidedWriting: (o: Omit<GuidedWritingExercise, 'id' | 'type'>): ExerciseDraft => ({ type: 'guided_writing', ...o }),
  essay: (o: Omit<EssayExercise, 'id' | 'type' | 'genre' | 'register'> & { genre: WritingGenre; register: Register }): ExerciseDraft => ({ type: 'essay', ...o }),
};
