/**
 * WordTrail content data model (v2).
 * Pure TypeScript: no React / React Native / Expo imports allowed in src/core.
 */

export type AgeTrack = 'kids' | 'teen' | 'adult';
export type Track = AgeTrack;
export type CefrLevel = 'PRE_A1' | 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
export type GoalTag = 'travel' | 'work' | 'exam' | 'everyday';
export type Skill = 'phonics' | 'vocabulary' | 'grammar' | 'listening' | 'speaking' | 'reading' | 'writing';
export type Status = 'available' | 'coming_soon';
export type Tense =
  | 'present_simple'
  | 'present_continuous'
  | 'past_simple'
  | 'past_continuous'
  | 'present_perfect'
  | 'past_perfect'
  | 'future_will'
  | 'future_going_to'
  | 'future_continuous';
export type WritingGenre =
  | 'paragraph'
  | 'narrative'
  | 'descriptive'
  | 'persuasive'
  | 'opinion'
  | 'expository'
  | 'email_informal'
  | 'email_formal'
  | 'formal_letter'
  | 'report';
export type Register = 'informal' | 'neutral' | 'formal';

export const SKILLS: readonly Skill[] = ['phonics', 'vocabulary', 'grammar', 'listening', 'speaking', 'reading', 'writing'];
export const TENSES: readonly Tense[] = [
  'present_simple',
  'present_continuous',
  'past_simple',
  'past_continuous',
  'present_perfect',
  'past_perfect',
  'future_will',
  'future_going_to',
  'future_continuous',
];
export const WRITING_GENRES: readonly WritingGenre[] = [
  'paragraph',
  'narrative',
  'descriptive',
  'persuasive',
  'opinion',
  'expository',
  'email_informal',
  'email_formal',
  'formal_letter',
  'report',
];
export const CEFR_ORDER: readonly CefrLevel[] = ['PRE_A1', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

export interface Language {
  /** BCP-47-ish short code used in content, e.g. 'en', 'fr'. */
  code: string;
  name: string;
  nativeName: string;
  /** Locale passed to text-to-speech, e.g. 'en-US'. */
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

/** An image choice. `imageId` is resolved through the picture registry (core/media/pictures.ts). */
export interface ImageOption {
  imageId: string;
  label: string;
}

/** Fields shared by every exercise. */
interface ExerciseBase {
  /** Unique within its pack. Builders generate deterministic ids like `en-kids.k1.u2.l3.e4`. */
  id: string;
  /** Optional translation / gloss shown on request. */
  translation?: string;
  /** Optional explanation shown in the feedback sheet. */
  explanation?: string;
  imageId?: string;
}

/** Trace an uppercase/lowercase letter. Strokes are SVG path strings in a 300x330 box, in drawing order. */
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
  /** When true, only exact (normalised) matches pass: no typo tolerance. */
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

/** Teach (`learn`, not scored) or test (`pick`) a letter sound. Sound/hint/anchor come from `course.phonics`. */
export interface PhonicsSoundExercise extends ExerciseBase {
  type: 'phonics_sound';
  grapheme: string;
  mode: 'learn' | 'pick';
  /** pick mode: graphemes to choose from (the spoken sound is `grapheme`'s `ttsSound`). */
  options?: string[];
  answerIndex?: number;
}

/** Say a word (or letter sound). */
export interface SpeakWordExercise extends ExerciseBase {
  type: 'speak_word';
  /** What the learner should say (what the recogniser is compared with). */
  target: string;
  /** What to show on screen if different from `target` (e.g. "Aa"). */
  display?: string;
  ipa?: string;
  /** Alternative accepted utterances (letter name, sound spelling, anchor word...). */
  acceptAlso?: string[];
  /** Overrides the track default (kids 0.6, teen 0.7, adult 0.75). */
  minScore?: number;
}

/** Say a sentence. */
export interface SpeakSentenceExercise extends ExerciseBase {
  type: 'speak_sentence';
  target: string;
  display?: string;
  ipa?: string;
  acceptAlso?: string[];
  minScore?: number;
  /** Play the model first before enabling the mic. */
  audioFirst?: boolean;
}

/** Spell the word shown in the picture from letter tiles (`word` letters + `letters` distractors). */
export interface SpellWordExercise extends ExerciseBase {
  type: 'spell_word';
  word: string;
  imageId: string;
  /** Distractor letters. */
  letters: string[];
}

interface MatchPairsBase extends ExerciseBase {
  /** 3-5 pairs [left, right]. */
  pairs: Array<[string, string]>;
  /** Extra right-hand items with no partner. */
  distractors?: string[];
}
export interface SynonymMatchExercise extends MatchPairsBase {
  type: 'synonym_match';
}
export interface AntonymMatchExercise extends MatchPairsBase {
  type: 'antonym_match';
}

/** Rewrite `sentence` from tense `from` into tense `to`. With `options`, the learner picks instead of typing. */
export interface TenseTransformExercise extends ExerciseBase {
  type: 'tense_transform';
  sentence: string;
  from: Tense;
  to: Tense;
  instruction: string;
  acceptedAnswers: string[];
  /** If present: pick mode. acceptedAnswers[0] must be one of the options. */
  options?: string[];
}

export interface PrepositionChoiceExercise extends ExerciseBase {
  type: 'preposition_choice';
  sentenceWithBlank: string;
  options: string[];
  answerIndex: number;
}

/** Put the shuffled tokens in order. `tokens` is the correct order. */
export interface SentenceOrderExercise extends ExerciseBase {
  type: 'sentence_order';
  tokens: string[];
  distractors?: string[];
}

/** Tap the token that contains the mistake. */
export interface ErrorSpottingExercise extends ExerciseBase {
  type: 'error_spotting';
  tokens: string[];
  errorIndex: number;
  correction: string;
  explanation: string;
}

export interface ComprehensionQuestion {
  prompt: string;
  options: string[];
  answerIndex: number;
  explanation?: string;
}

export interface ReadingComprehensionExercise extends ExerciseBase {
  type: 'reading_comprehension';
  title: string;
  passage: string;
  questions: ComprehensionQuestion[];
}

export interface ScriptLine {
  speaker?: string;
  text: string;
}
export interface ListeningComprehensionExercise extends ExerciseBase {
  type: 'listening_comprehension';
  script: ScriptLine[];
  rate?: number;
  questions: ComprehensionQuestion[];
  /** Show the transcript after the questions are answered. */
  transcriptAfter: boolean;
}

export interface DictationExercise extends ExerciseBase {
  type: 'dictation';
  audioText: string;
  acceptedAnswers: string[];
  rate?: number;
}

export interface GuidedWritingExercise extends ExerciseBase {
  type: 'guided_writing';
  prompt: string;
  starters: string[];
  targetWords?: string[];
  minWords: number;
  maxWords: number;
  modelAnswer: string;
  checklist: string[];
}

export interface RubricWeights {
  task: number;
  organisation: number;
  grammar: number;
  vocabulary: number;
  cohesion: number;
}

export interface EssayExercise extends ExerciseBase {
  type: 'essay';
  genre: WritingGenre;
  register: Register;
  prompt: string;
  minWords: number;
  maxWords: number;
  /** [minParagraphs, maxParagraphs]. */
  paragraphs: [number, number];
  targetVocab?: string[];
  expectedTense?: Tense;
  planTips: string[];
  modelAnswer: string;
  checklist: string[];
  rubric?: Partial<RubricWeights>;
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
  | GrammarNoteExercise
  | PhonicsSoundExercise
  | SpeakWordExercise
  | SpeakSentenceExercise
  | SpellWordExercise
  | SynonymMatchExercise
  | AntonymMatchExercise
  | TenseTransformExercise
  | PrepositionChoiceExercise
  | SentenceOrderExercise
  | ErrorSpottingExercise
  | ReadingComprehensionExercise
  | ListeningComprehensionExercise
  | DictationExercise
  | GuidedWritingExercise
  | EssayExercise;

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
  'phonics_sound',
  'speak_word',
  'speak_sentence',
  'spell_word',
  'synonym_match',
  'antonym_match',
  'tense_transform',
  'preposition_choice',
  'sentence_order',
  'error_spotting',
  'reading_comprehension',
  'listening_comprehension',
  'dictation',
  'guided_writing',
  'essay',
];

/** Distributive Omit so the discriminated union survives (used for exercise "drafts" without ids). */
export type DistributiveOmit<T, K extends keyof never> = T extends unknown ? Omit<T, K> : never;
export type ExerciseDraft = DistributiveOmit<Exercise, 'id'>;

export type LessonKind = 'learn' | 'practice' | 'speak' | 'write' | 'listen' | 'read';
export const LESSON_KINDS: readonly LessonKind[] = ['learn', 'practice', 'speak', 'write', 'listen', 'read'];
export type UnitKind = 'core' | 'goal' | 'writing' | 'review';
export const UNIT_KINDS: readonly UnitKind[] = ['core', 'goal', 'writing', 'review'];

export interface Lesson {
  id: string;
  title: string;
  objectives: string[];
  skill: Skill;
  kind: LessonKind;
  estMinutes: number;
  /** Words/ideas introduced; used to seed SRS (look them up in `course.glossary`) and wordsKnown. */
  words?: string[];
  /** Unknown exercise types (from newer packs) are tolerated at runtime and skipped. */
  exercises: Exercise[];
}

export interface Unit {
  id: string;
  title: string;
  description: string;
  objectives: string[];
  skills: Skill[];
  goalTags: GoalTag[];
  kind: UnitKind;
  /** Optional picture id for the unit tile. */
  imageId?: string;
  status: Status;
  lessons: Lesson[];
}

export interface Level {
  id: string;
  /** Short code: 'K1'..'K4', 'T1'..'T4', 'A1','A2','B1','B2','C1'. */
  code: string;
  cefr?: CefrLevel;
  title: string;
  description: string;
  /** "I can ..." statements. */
  canDo: string[];
  status: Status;
  units: Unit[];
}

export type PartOfSpeech =
  | 'noun'
  | 'verb'
  | 'adjective'
  | 'adverb'
  | 'preposition'
  | 'pronoun'
  | 'conjunction'
  | 'determiner'
  | 'interjection'
  | 'phrase';

export interface GlossaryEntry {
  word: string;
  pos: PartOfSpeech;
  meaning: string;
  example: string;
  synonyms?: string[];
  antonyms?: string[];
  imageId?: string;
  ipa?: string;
}

export interface PhonemeInfo {
  /** 's', 'sh', 'a' ... */
  grapheme: string;
  ipa: string;
  /** Text spoken by TTS for the sound, e.g. 'sss'. */
  ttsSound: string;
  /** Text spoken by TTS for the letter name, e.g. 'ess'. */
  letterName: string;
  /** Anchor word, e.g. 'sun'. */
  anchor: string;
  anchorImage: string;
  /** Mouth hint, e.g. "Teeth together, push air: sss". */
  mouthHint: string;
  /** Alternative utterances the recogniser may return for this sound (letter name, spelling, anchor). */
  acceptAlso: string[];
  /** Optional bundled recording (asset key); TTS used when absent. */
  audio?: string;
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
  glossary?: GlossaryEntry[];
  phonics?: PhonemeInfo[];
  placementBankId?: string;
}

/** An auto-gradable exercise used by placement. */
export interface PlacementItem {
  id: string;
  levelCode: string;
  skill: Skill;
  exercise: Exercise;
}
export interface PlacementStage {
  levelCode: string;
  items: PlacementItem[];
}
export interface PlacementBank {
  id: string;
  track: AgeTrack;
  /** Ordered from easiest to hardest. */
  stages: PlacementStage[];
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
  placementBanks?: PlacementBank[];
  lexemes?: Lexeme[];
}
