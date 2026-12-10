/**
 * WordTrail content data model.
 * Pure TypeScript: no React / React Native / Expo imports allowed in src/core.
 */

export type AgeTrack = 'kids' | 'teen' | 'adult';
export type CefrLevel = 'PRE_A1' | 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
export type GoalTag = 'travel' | 'work' | 'exam' | 'everyday';

export interface Language {
  /** BCP-47-ish short code used in content, e.g. 'en', 'es', 'ta'. */
  code: string;
  name: string;
  nativeName: string;
  /** Locale passed to text-to-speech, e.g. 'en-US', 'es-ES'. */
  ttsLocale: string;
}

export interface Lexeme {
  id: string;
  lang: string;
  text: string;
  translation?: string;
  imageId?: string;
  ipa?: string;
}

/** An image choice. `imageId` is resolved by the UI `Illustration` component. */
export interface ImageOption {
  imageId: string;
  label: string;
}

/** Fields shared by every exercise. */
interface ExerciseBase {
  /** Unique within its pack. */
  id: string;
  /** Optional translation / gloss shown on request (adult courses). */
  translation?: string;
}

/** Trace an uppercase letter. Strokes are SVG path strings in a 300x330 box, in drawing order. */
export interface LetterTraceExercise extends ExerciseBase {
  type: 'letter_trace';
  letter: string;
  strokes: string[];
  word: string;
  imageId: string;
}

/** Hear/see a word, tap the matching picture. */
export interface PictureMatchExercise extends ExerciseBase {
  type: 'picture_match';
  promptWord: string;
  audioText: string;
  options: ImageOption[];
  answerIndex: number;
}

/** Hear audio only, tap the matching picture. */
export interface ListenTapExercise extends ExerciseBase {
  type: 'listen_tap';
  audioText: string;
  options: ImageOption[];
  answerIndex: number;
}

/** Hear a sound/word, pick which of the written options was spoken. */
export interface SoundDiscriminationExercise extends ExerciseBase {
  type: 'sound_discrimination';
  audioText: string;
  options: string[];
  answerIndex: number;
  hint?: string;
}

export interface MultipleChoiceExercise extends ExerciseBase {
  type: 'multiple_choice';
  prompt: string;
  options: string[];
  answerIndex: number;
  explanation?: string;
}

/** Build the target sentence from tiles. `answer` is the token order; `distractors` are extra tiles. */
export interface TranslateTilesExercise extends ExerciseBase {
  type: 'translate_tiles';
  source: string;
  answer: string[];
  distractors: string[];
}

/** `sentenceWithBlank` contains the marker `___` exactly once. */
export interface ClozeExercise extends ExerciseBase {
  type: 'cloze';
  sentenceWithBlank: string;
  answer: string;
  options?: string[];
}

export interface TypeAnswerExercise extends ExerciseBase {
  type: 'type_answer';
  prompt: string;
  acceptedAnswers: string[];
  /** When true, only exact (normalised) matches pass: no typo tolerance. Use for spelling-of-forms drills. */
  exact?: boolean;
}

export interface ConversationChoice {
  text: string;
  correct: boolean;
  feedback: string;
}
export interface ConversationTurn {
  speaker: 'npc' | 'user';
  text: string;
  translation?: string;
  /** Only meaningful on `user` turns: when present the learner picks one. */
  choices?: ConversationChoice[];
}
export interface ConversationScenarioExercise extends ExerciseBase {
  type: 'conversation_scenario';
  title: string;
  turns: ConversationTurn[];
}

/** Non-scored teaching card. `markdown` supports **bold**, *italic*, `- ` bullets and blank-line paragraphs. */
export interface GrammarNoteExercise extends ExerciseBase {
  type: 'grammar_note';
  title: string;
  markdown: string;
}

export type Exercise =
  | LetterTraceExercise
  | PictureMatchExercise
  | ListenTapExercise
  | SoundDiscriminationExercise
  | MultipleChoiceExercise
  | TranslateTilesExercise
  | ClozeExercise
  | TypeAnswerExercise
  | ConversationScenarioExercise
  | GrammarNoteExercise;

export type ExerciseType = Exercise['type'];

export const EXERCISE_TYPES: readonly ExerciseType[] = [
  'letter_trace',
  'picture_match',
  'listen_tap',
  'sound_discrimination',
  'multiple_choice',
  'translate_tiles',
  'cloze',
  'type_answer',
  'conversation_scenario',
  'grammar_note',
];

export interface Lesson {
  id: string;
  title: string;
  /** Words/ideas introduced; used to seed SRS and wordsKnown. */
  words?: string[];
  /** Unknown exercise types (from newer packs) are tolerated at runtime and skipped. */
  exercises: Exercise[];
}

export interface Unit {
  id: string;
  title: string;
  goalTags: GoalTag[];
  /** Optional illustration id for the unit tile. */
  imageId?: string;
  lessons: Lesson[];
}

export interface Level {
  id: string;
  cefr: CefrLevel;
  title: string;
  units: Unit[];
}

export interface Course {
  id: string;
  title: string;
  track: AgeTrack;
  /** Learner's own language ('any' = not language specific). */
  sourceLang: string;
  /** Language being learned. */
  targetLang: string;
  levels: Level[];
}

export interface PackManifest {
  id: string;
  version: number;
  title: string;
}

export interface ContentPack {
  manifest: PackManifest;
  languages: Language[];
  courses: Course[];
  lexemes?: Lexeme[];
}

/** Learner-facing description of what a Course is for (used by welcome UI). */
export function flattenUnits(course: Course): Unit[] {
  return course.levels.flatMap((l) => l.units);
}

export function flattenLessons(course: Course): Lesson[] {
  return flattenUnits(course).flatMap((u) => u.lessons);
}

export function findLesson(course: Course, lessonId: string): Lesson | undefined {
  return flattenLessons(course).find((l) => l.id === lessonId);
}
