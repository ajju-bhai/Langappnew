import type { EssayExercise, GuidedWritingExercise } from '../content/types';
import { analyzeText, countWords, linkerCount, LETTER_GENRES, type Analysis, type TextStats } from './analyze';
import { keywordsFound, runRules, targetLinkerGroups, type Criterion, type WritingIssue, type WritingTask, RULE_CRITERION } from './rules';

export type { Criterion, Severity, WritingIssue, WritingTask } from './rules';
export type { TextStats } from './analyze';
export { ALL_RULE_IDS } from './rules';

export type Band = 'Needs work' | 'Developing' | 'Good' | 'Excellent';

export interface CriterionResult {
  id: Criterion;
  label: string;
  score: number;
  max: number;
  comments: string[];
}

export interface WritingReport {
  /** 0..100. */
  score: number;
  band: Band;
  criteria: CriterionResult[];
  issues: WritingIssue[];
  stats: TextStats;
  graderId: string;
}

/** Anything that can mark a text. The built-in `RuleBasedGrader` is offline; an AI grader can register itself with the same report shape. */
export interface WritingGrader {
  id: string;
  grade(task: WritingTask, text: string): Promise<WritingReport>;
}

export const DEFAULT_WEIGHTS: Record<Criterion, number> = { task: 20, organisation: 20, grammar: 25, vocabulary: 20, cohesion: 15 };
const LABELS: Record<Criterion, string> = {
  task: 'Task and length',
  organisation: 'Organisation',
  grammar: 'Grammar and mechanics',
  vocabulary: 'Vocabulary',
  cohesion: 'Cohesion',
};

export function bandFor(score: number): Band {
  if (score >= 80) return 'Excellent';
  if (score >= 60) return 'Good';
  if (score >= 40) return 'Developing';
  return 'Needs work';
}

const clamp01 = (n: number) => Math.max(0, Math.min(1, n));
const round1 = (n: number) => Math.round(n * 10) / 10;

function weightsFor(task: WritingTask): Record<Criterion, number> {
  const w = { ...DEFAULT_WEIGHTS, ...(task.rubric ?? {}) };
  const sum = Object.values(w).reduce((s, x) => s + x, 0);
  const out = { ...w };
  for (const k of Object.keys(out) as Criterion[]) out[k] = (w[k] / sum) * 100;
  return out;
}

export function lengthFactor(words: number, min: number, max: number): number {
  if (words >= min && words <= max) return 1;
  if (words < min) return clamp01((words - min * 0.5) / (min * 0.5));
  return clamp01(1 - (words - max) / (max * 0.5));
}

function taskFraction(task: WritingTask, a: Analysis, totalWords: number, comments: string[]): number {
  if (totalWords === 0) return 0;
  const lf = lengthFactor(totalWords, task.minWords, task.maxWords);
  const { keywords, found } = keywordsFound(task, a);
  const kf = keywords.length === 0 ? 1 : clamp01(found.length / Math.min(2, keywords.length));
  comments.push(lf === 1 ? `Length is right: ${totalWords} words.` : `Length: ${totalWords} words (aim for ${task.minWords} to ${task.maxWords}).`);
  comments.push(kf === 1 ? 'You stayed on the topic.' : 'Use more key words from the task so your answer stays on topic.');
  return 0.75 * lf + 0.25 * kf;
}

function orgFraction(task: WritingTask, a: Analysis, comments: string[]): number {
  const n = a.stats.paragraphs;
  let parF = 1;
  if (task.paragraphs) {
    const [lo, hi] = task.paragraphs;
    const d = n < lo ? lo - n : n > hi ? n - hi : 0;
    parF = d === 0 ? 1 : clamp01(1 - d / Math.max(1, lo));
    comments.push(d === 0 ? `${n} paragraph${n === 1 ? '' : 's'}: good structure.` : `You have ${n} paragraph${n === 1 ? '' : 's'}; the task asks for ${lo === hi ? lo : `${lo} to ${hi}`}.`);
  }
  let openClose: number;
  if (LETTER_GENRES.includes(task.genre)) {
    openClose = (a.greeting ? 0.5 : 0) + (a.closing ? 0.5 : 0);
    const mismatch = runRulesOnce(task, a).some((i) => i.rule === 'greeting_closing_mismatch');
    if (mismatch) openClose = Math.max(0, openClose - 0.25);
    comments.push(a.greeting && a.closing ? 'Greeting and closing are in place.' : 'Add a greeting and a closing phrase.');
  } else if (['persuasive', 'opinion', 'expository'].includes(task.genre)) {
    const issues = runRulesOnce(task, a);
    const intro = n >= 2 && !issues.some((i) => i.rule === 'long_intro') ? 1 : n >= 2 ? 0.5 : 0.3;
    const concl = n >= 2 && !issues.some((i) => i.rule === 'no_conclusion') ? 1 : 0.3;
    openClose = 0.5 * intro + 0.5 * concl;
    comments.push(concl === 1 ? 'You finish with a clear conclusion.' : 'Add a conclusion that repeats your main idea.');
  } else {
    openClose = a.stats.sentences >= 3 ? 1 : 0.5;
  }
  let structure: number;
  if (n <= 1) structure = clamp01(a.stats.sentences / 3);
  else structure = a.paragraphs.filter((p) => p.sentences.length >= 2).length / n;
  return 0.4 * parF + 0.3 * openClose + 0.3 * structure;
}

// runRules is cheap, but memoise per analysis object so criteria share one pass.
const memo = new WeakMap<Analysis, WritingIssue[]>();
function runRulesOnce(task: WritingTask, a: Analysis): WritingIssue[] {
  let r = memo.get(a);
  if (!r) {
    r = runRules(task, a, countWords(a.text));
    memo.set(a, r);
  }
  return r;
}

function grammarFraction(a: Analysis, issues: WritingIssue[], comments: string[]): number {
  const g = issues.filter((i) => RULE_CRITERION[i.rule] === 'grammar');
  const errors = g.filter((i) => i.severity === 'error').length;
  const warns = g.filter((i) => i.severity !== 'error').length;
  const per100 = (errors + 0.4 * warns) / Math.max(a.stats.words / 100, 0.5);
  comments.push(errors === 0 ? 'No clear spelling or punctuation errors found.' : `${errors} spelling, punctuation or grammar error${errors === 1 ? '' : 's'} to fix.`);
  if (warns > 0) comments.push(`${warns} thing${warns === 1 ? '' : 's'} to double-check.`);
  return clamp01(1 - per100 / 8);
}

function vocabFraction(task: WritingTask, a: Analysis, issues: WritingIssue[], comments: string[]): number {
  const diversity = clamp01((a.stats.guiraud - 3.5) / 3.5);
  const repeated = issues.filter((i) => i.rule === 'repeated_content_word').length;
  const weak = issues.filter((i) => i.rule === 'weak_word').length;
  const targets = task.targetVocab ?? [];
  const missing = issues.find((i) => i.rule === 'target_vocab');
  const targetF = targets.length === 0 ? 1 : missing ? clamp01(1 - (missing.message.split(',').length) / targets.length) : 1;
  const reg = issues.filter((i) => i.rule === 'formal_contraction' || i.rule === 'formal_slang').length;
  comments.push(diversity > 0.7 ? 'Good variety of words.' : 'Use a wider range of words.');
  if (repeated > 0) comments.push('Some words are repeated too often.');
  if (weak > 0) comments.push('Swap weak words like "good" or "very" for stronger ones.');
  if (reg > 0) comments.push('Keep the register formal: no contractions or slang.');
  return 0.4 * diversity + 0.2 * (1 - Math.min(1, repeated / 3)) + 0.15 * (1 - Math.min(1, weak / 4)) + 0.15 * targetF + 0.1 * (1 - Math.min(1, reg / 3));
}

function cohesionFraction(task: WritingTask, a: Analysis, comments: string[]): number {
  const need = targetLinkerGroups(task.genre);
  const have = a.stats.linkerGroups.length;
  const dens = clamp01(linkerCount(a.paragraphs.map((p) => p.text).join('\n'), a.lang) / Math.max(2, a.stats.words / 50));
  comments.push(have >= need ? `Good use of linking words (${have} kinds).` : `Use more kinds of linking words (${have} of ${need}).`);
  return 0.7 * clamp01(have / need) + 0.3 * dens;
}

/** Synchronous grading (the async `RuleBasedGrader.grade` wraps this). */
export function gradeWritingSync(task: WritingTask, text: string): WritingReport {
  const a = analyzeText(text, task.genre, task.lang);
  const totalWords = countWords(text);
  const issues = runRulesOnce(task, a);
  const w = weightsFor(task);
  const comments: Record<Criterion, string[]> = { task: [], organisation: [], grammar: [], vocabulary: [], cohesion: [] };
  const frac: Record<Criterion, number> = {
    task: taskFraction(task, a, totalWords, comments.task),
    organisation: totalWords === 0 ? 0 : orgFraction(task, a, comments.organisation),
    grammar: totalWords === 0 ? 0 : grammarFraction(a, issues, comments.grammar),
    vocabulary: totalWords === 0 ? 0 : vocabFraction(task, a, issues, comments.vocabulary),
    cohesion: totalWords === 0 ? 0 : cohesionFraction(task, a, comments.cohesion),
  };
  const ids: Criterion[] = ['task', 'organisation', 'grammar', 'vocabulary', 'cohesion'];
  const criteria: CriterionResult[] = ids.map((id) => ({ id, label: LABELS[id], score: round1(frac[id] * w[id]), max: round1(w[id]), comments: comments[id] }));
  const score = Math.round(criteria.reduce((s, c) => s + c.score, 0));
  return { score, band: bandFor(score), criteria, issues, stats: { ...a.stats, words: totalWords }, graderId: 'rules' };
}

/** Offline, deterministic grader built from the rules in writing/rules.ts. */
export class RuleBasedGrader implements WritingGrader {
  readonly id = 'rules';
  async grade(task: WritingTask, text: string): Promise<WritingReport> {
    return gradeWritingSync(task, text);
  }
}

const graders = new Map<string, WritingGrader>();
let defaultId = 'rules';

/** Register a grader (e.g. a future AI grader). The first registered id stays default unless `makeDefault` is set. */
export function registerGrader(g: WritingGrader, makeDefault = false): void {
  graders.set(g.id, g);
  if (makeDefault) defaultId = g.id;
}

/** The grader with id `pref`, else the default (the rule-based one). */
export function getGrader(pref?: string): WritingGrader {
  return (pref ? graders.get(pref) : undefined) ?? graders.get(defaultId) ?? graders.get('rules')!;
}

registerGrader(new RuleBasedGrader());

/** Turn a guided_writing / essay exercise into a WritingTask. */
export function taskFromExercise(ex: GuidedWritingExercise | EssayExercise, lang: string = 'en'): WritingTask {
  if (ex.type === 'guided_writing') {
    return { exerciseId: ex.id, genre: 'paragraph', register: 'neutral', prompt: ex.prompt, minWords: ex.minWords, maxWords: ex.maxWords, targetVocab: ex.targetWords, lang };
  }
  return {
    exerciseId: ex.id,
    genre: ex.genre,
    register: ex.register,
    prompt: ex.prompt,
    minWords: ex.minWords,
    maxWords: ex.maxWords,
    paragraphs: ex.paragraphs,
    targetVocab: ex.targetVocab,
    expectedTense: ex.expectedTense,
    rubric: ex.rubric,
    lang,
  };
}
