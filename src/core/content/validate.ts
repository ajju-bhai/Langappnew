import { EXERCISE_TYPES } from './types';
import { hasIllustration } from '../media/illustrations';

export interface ValidationResult {
  ok: boolean;
  errors: string[];
  /** Non-fatal: unknown exercise types, unknown illustration ids. */
  warnings: string[];
}

type Rec = Record<string, unknown>;
const isObj = (v: unknown): v is Rec => typeof v === 'object' && v !== null && !Array.isArray(v);
const isStr = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0;
const isStrArr = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === 'string');

/** Hand-written structural validation of a content pack (no schema library). */
export function validatePack(pack: unknown): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const ids = new Set<string>();
  const err = (path: string, msg: string) => errors.push(`${path}: ${msg}`);
  const warn = (path: string, msg: string) => warnings.push(`${path}: ${msg}`);
  const uniq = (path: string, id: unknown) => {
    if (!isStr(id)) return err(path, 'missing id');
    if (ids.has(id)) err(path, `duplicate id "${id}"`);
    ids.add(id);
  };

  if (!isObj(pack)) return { ok: false, errors: ['pack: must be an object'], warnings };
  const manifest = pack.manifest;
  if (!isObj(manifest)) err('manifest', 'missing');
  else {
    if (!isStr(manifest.id)) err('manifest.id', 'missing');
    if (!Number.isInteger(manifest.version) || (manifest.version as number) < 1)
      err('manifest.version', 'must be a positive integer');
    if (!isStr(manifest.title)) err('manifest.title', 'missing');
  }
  if (!Array.isArray(pack.languages)) err('languages', 'must be an array');
  if (!Array.isArray(pack.courses) || pack.courses.length === 0) {
    err('courses', 'must be a non-empty array');
    return { ok: errors.length === 0, errors, warnings };
  }

  pack.courses.forEach((course, ci) => {
    const cp = `courses[${ci}]`;
    if (!isObj(course)) return err(cp, 'must be an object');
    uniq(`${cp}.id`, course.id);
    if (!isStr(course.title)) err(`${cp}.title`, 'missing');
    if (!['kids', 'teen', 'adult'].includes(course.track as string)) err(`${cp}.track`, 'invalid');
    if (!isStr(course.sourceLang)) err(`${cp}.sourceLang`, 'missing');
    if (!isStr(course.targetLang)) err(`${cp}.targetLang`, 'missing');
    if (!Array.isArray(course.levels) || course.levels.length === 0) return err(`${cp}.levels`, 'must be non-empty');
    course.levels.forEach((level, li) => {
      const lp = `${cp}.levels[${li}]`;
      if (!isObj(level)) return err(lp, 'must be an object');
      uniq(`${lp}.id`, level.id);
      if (!['PRE_A1', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'].includes(level.cefr as string)) err(`${lp}.cefr`, 'invalid');
      if (!Array.isArray(level.units) || level.units.length === 0) return err(`${lp}.units`, 'must be non-empty');
      level.units.forEach((unit, ui) => {
        const up = `${lp}.units[${ui}]`;
        if (!isObj(unit)) return err(up, 'must be an object');
        uniq(`${up}.id`, unit.id);
        if (!isStr(unit.title)) err(`${up}.title`, 'missing');
        if (!isStrArr(unit.goalTags)) err(`${up}.goalTags`, 'must be string[]');
        if (!Array.isArray(unit.lessons) || unit.lessons.length === 0) return err(`${up}.lessons`, 'must be non-empty');
        unit.lessons.forEach((lesson, si) => {
          const sp = `${up}.lessons[${si}]`;
          if (!isObj(lesson)) return err(sp, 'must be an object');
          uniq(`${sp}.id`, lesson.id);
          if (!isStr(lesson.title)) err(`${sp}.title`, 'missing');
          if (!Array.isArray(lesson.exercises) || lesson.exercises.length === 0)
            return err(`${sp}.exercises`, 'must be non-empty');
          lesson.exercises.forEach((ex, ei) => validateExercise(ex, `${sp}.exercises[${ei}]`));
        });
      });
    });
  });

  function checkImage(path: string, id: unknown) {
    if (!isStr(id)) return err(path, 'missing imageId');
    if (!hasIllustration(id)) warn(path, `unknown illustration "${id}" (UI will show fallback)`);
  }
  function checkOptions(path: string, ex: Rec, images: boolean) {
    const opts = ex.options;
    if (!Array.isArray(opts) || opts.length < 2) return err(`${path}.options`, 'need at least 2 options');
    opts.forEach((o, i) => {
      if (images) {
        if (!isObj(o) || !isStr(o.label)) err(`${path}.options[${i}]`, 'needs {imageId,label}');
        else checkImage(`${path}.options[${i}].imageId`, o.imageId);
      } else if (!isStr(o)) err(`${path}.options[${i}]`, 'must be a non-empty string');
    });
    const a = ex.answerIndex;
    if (!Number.isInteger(a) || (a as number) < 0 || (a as number) >= opts.length)
      err(`${path}.answerIndex`, 'out of range');
    if (images) {
      const labels = opts.map((o) => (isObj(o) ? o.imageId : undefined));
      if (new Set(labels).size !== labels.length) err(`${path}.options`, 'duplicate imageIds');
    } else if (new Set(opts).size !== opts.length) err(`${path}.options`, 'duplicate options');
  }

  function validateExercise(ex: unknown, path: string) {
    if (!isObj(ex)) return err(path, 'must be an object');
    uniq(`${path}.id`, ex.id);
    const type = ex.type;
    if (typeof type !== 'string' || !(EXERCISE_TYPES as readonly string[]).includes(type)) {
      return warn(path, `unknown exercise type "${String(type)}" (engine will skip it)`);
    }
    switch (type) {
      case 'letter_trace':
        if (!isStr(ex.letter)) err(`${path}.letter`, 'missing');
        if (!isStrArr(ex.strokes) || ex.strokes.length === 0 || !ex.strokes.every((s) => /^M/.test(s.trim())))
          err(`${path}.strokes`, 'need >=1 SVG path strings starting with M');
        if (!isStr(ex.word)) err(`${path}.word`, 'missing');
        checkImage(`${path}.imageId`, ex.imageId);
        break;
      case 'picture_match':
        if (!isStr(ex.promptWord)) err(`${path}.promptWord`, 'missing');
        if (!isStr(ex.audioText)) err(`${path}.audioText`, 'missing');
        checkOptions(path, ex, true);
        break;
      case 'listen_tap':
        if (!isStr(ex.audioText)) err(`${path}.audioText`, 'missing');
        checkOptions(path, ex, true);
        break;
      case 'sound_discrimination':
        if (!isStr(ex.audioText)) err(`${path}.audioText`, 'missing');
        checkOptions(path, ex, false);
        break;
      case 'multiple_choice':
        if (!isStr(ex.prompt)) err(`${path}.prompt`, 'missing');
        checkOptions(path, ex, false);
        break;
      case 'translate_tiles':
        if (!isStr(ex.source)) err(`${path}.source`, 'missing');
        if (!isStrArr(ex.answer) || ex.answer.length === 0) err(`${path}.answer`, 'need non-empty token array');
        if (!isStrArr(ex.distractors)) err(`${path}.distractors`, 'must be string[]');
        break;
      case 'cloze': {
        const s = ex.sentenceWithBlank;
        if (!isStr(s) || s.split('___').length !== 2) err(`${path}.sentenceWithBlank`, 'must contain "___" exactly once');
        if (!isStr(ex.answer)) err(`${path}.answer`, 'missing');
        if (ex.options !== undefined) {
          if (!isStrArr(ex.options) || ex.options.length < 2) err(`${path}.options`, 'need >=2 strings');
          else if (!ex.options.includes(ex.answer as string)) err(`${path}.options`, 'must include the answer');
        }
        break;
      }
      case 'type_answer':
        if (!isStr(ex.prompt)) err(`${path}.prompt`, 'missing');
        if (!isStrArr(ex.acceptedAnswers) || ex.acceptedAnswers.length === 0)
          err(`${path}.acceptedAnswers`, 'need >=1 accepted answer');
        break;
      case 'conversation_scenario': {
        if (!isStr(ex.title)) err(`${path}.title`, 'missing');
        const turns = ex.turns;
        if (!Array.isArray(turns) || turns.length < 2) return err(`${path}.turns`, 'need >=2 turns');
        let choiceTurns = 0;
        turns.forEach((t, i) => {
          const tp = `${path}.turns[${i}]`;
          if (!isObj(t)) return err(tp, 'must be an object');
          if (t.speaker !== 'npc' && t.speaker !== 'user') err(`${tp}.speaker`, 'must be npc|user');
          if (!isStr(t.text) && !(t.speaker === 'user' && Array.isArray(t.choices))) err(`${tp}.text`, 'missing');
          if (t.choices !== undefined) {
            if (t.speaker !== 'user') err(`${tp}.choices`, 'only allowed on user turns');
            if (!Array.isArray(t.choices) || t.choices.length < 2) return err(`${tp}.choices`, 'need >=2 choices');
            choiceTurns++;
            let correct = 0;
            t.choices.forEach((c, ci) => {
              if (!isObj(c) || !isStr(c.text) || typeof c.correct !== 'boolean' || !isStr(c.feedback))
                err(`${tp}.choices[${ci}]`, 'needs {text, correct:boolean, feedback}');
              else if (c.correct) correct++;
            });
            if (correct < 1) err(`${tp}.choices`, 'at least one choice must be correct');
          }
        });
        if (choiceTurns === 0) err(`${path}.turns`, 'needs at least one user turn with choices');
        break;
      }
      case 'grammar_note':
        if (!isStr(ex.title)) err(`${path}.title`, 'missing');
        if (!isStr(ex.markdown)) err(`${path}.markdown`, 'missing');
        break;
    }
  }

  return { ok: errors.length === 0, errors, warnings };
}
