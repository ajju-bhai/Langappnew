import { CEFR_ORDER, EXERCISE_TYPES, LESSON_KINDS, SKILLS, TENSES, UNIT_KINDS, WRITING_GENRES } from './types';
import { isAutoGradable } from '../engine/grade';
import { hasPicture } from '../media/pictures';
import { isEmojiSupported } from '../media/emoji';
import type { Exercise } from './types';

export interface ValidationResult {
  ok: boolean;
  errors: string[];
  /** Non-fatal: unknown exercise types, unknown picture ids, emoji newer than Unicode 11. */
  warnings: string[];
}

type Rec = Record<string, unknown>;
const isObj = (v: unknown): v is Rec => typeof v === 'object' && v !== null && !Array.isArray(v);
const isStr = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0;
const isStrArr = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === 'string');
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const STATUSES = ['available', 'coming_soon'];
const REGISTERS = ['informal', 'neutral', 'formal'];
const POS = ['noun', 'verb', 'adjective', 'adverb', 'preposition', 'pronoun', 'conjunction', 'determiner', 'interjection', 'phrase'];

/** Collect every string inside a value (for the emoji scan). */
function strings(v: unknown, out: string[] = []): string[] {
  if (typeof v === 'string') out.push(v);
  else if (Array.isArray(v)) v.forEach((x) => strings(x, out));
  else if (isObj(v)) Object.values(v).forEach((x) => strings(x, out));
  return out;
}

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
    if (!Number.isInteger(manifest.version) || (manifest.version as number) < 1) err('manifest.version', 'must be a positive integer');
    if (!isStr(manifest.title)) err('manifest.title', 'missing');
  }
  if (!Array.isArray(pack.languages)) err('languages', 'must be an array');
  if (!Array.isArray(pack.courses) || pack.courses.length === 0) {
    err('courses', 'must be a non-empty array');
    return { ok: errors.length === 0, errors, warnings };
  }
  const bankIds = new Set<string>();
  if (pack.placementBanks !== undefined) {
    if (!Array.isArray(pack.placementBanks)) err('placementBanks', 'must be an array');
    else pack.placementBanks.forEach((b, bi) => isObj(b) && isStr(b.id) && bankIds.add(b.id));
  }

  function checkImage(path: string, id: unknown, required = true) {
    if (id === undefined && !required) return;
    if (!isStr(id)) return err(path, 'missing imageId');
    if (!hasPicture(id)) warn(path, `unknown picture "${id}" (UI will show a fallback)`);
  }
  function checkIndex(path: string, ex: Rec, len: number) {
    const a = ex.answerIndex;
    if (!Number.isInteger(a) || (a as number) < 0 || (a as number) >= len) err(`${path}.answerIndex`, 'out of range');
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
    checkIndex(path, ex, opts.length);
    if (images) {
      const keys = opts.map((o) => (isObj(o) ? o.imageId : undefined));
      if (new Set(keys).size !== keys.length) err(`${path}.options`, 'duplicate imageIds');
    } else if (new Set(opts).size !== opts.length) err(`${path}.options`, 'duplicate options');
  }
  function checkQuestions(path: string, qs: unknown) {
    if (!Array.isArray(qs) || qs.length === 0) return err(`${path}.questions`, 'need at least 1 question');
    qs.forEach((q, i) => {
      const qp = `${path}.questions[${i}]`;
      if (!isObj(q)) return err(qp, 'must be an object');
      if (!isStr(q.prompt)) err(`${qp}.prompt`, 'missing');
      checkOptions(qp, q, false);
    });
  }
  function checkBlank(path: string, s: unknown, key: string) {
    if (!isStr(s) || s.split('___').length !== 2) err(`${path}.${key}`, 'must contain "___" exactly once');
  }

  function validateExercise(ex: unknown, path: string, phonics: Set<string> | undefined) {
    if (!isObj(ex)) return err(path, 'must be an object');
    uniq(`${path}.id`, ex.id);
    const type = ex.type;
    if (typeof type !== 'string' || !(EXERCISE_TYPES as readonly string[]).includes(type)) {
      return warn(path, `unknown exercise type "${String(type)}" (engine will skip it)`);
    }
    if (ex.translation !== undefined && typeof ex.translation !== 'string') err(`${path}.translation`, 'must be a string');
    if (ex.explanation !== undefined && typeof ex.explanation !== 'string') err(`${path}.explanation`, 'must be a string');
    if (ex.imageId !== undefined) checkImage(`${path}.imageId`, ex.imageId, false);
    for (const s of strings(ex)) {
      if (!isEmojiSupported(s)) {
        warn(path, 'contains an emoji newer than Unicode 11 (older phones show an empty box)');
        break;
      }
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
        checkBlank(path, ex.sentenceWithBlank, 'sentenceWithBlank');
        if (!isStr(ex.answer)) err(`${path}.answer`, 'missing');
        if (ex.options !== undefined) {
          if (!isStrArr(ex.options) || ex.options.length < 2) err(`${path}.options`, 'need >=2 strings');
          else if (!ex.options.includes(ex.answer as string)) err(`${path}.options`, 'must include the answer');
        }
        break;
      }
      case 'type_answer':
        if (!isStr(ex.prompt)) err(`${path}.prompt`, 'missing');
        if (!isStrArr(ex.acceptedAnswers) || ex.acceptedAnswers.length === 0) err(`${path}.acceptedAnswers`, 'need >=1 accepted answer');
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
              if (!isObj(c) || !isStr(c.text) || typeof c.correct !== 'boolean' || !isStr(c.feedback)) err(`${tp}.choices[${ci}]`, 'needs {text, correct:boolean, feedback}');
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
      case 'phonics_sound':
        if (!isStr(ex.grapheme)) err(`${path}.grapheme`, 'missing');
        else if (phonics && !phonics.has(ex.grapheme)) warn(`${path}.grapheme`, `"${ex.grapheme}" is not in the course phonics table`);
        if (ex.mode !== 'learn' && ex.mode !== 'pick') err(`${path}.mode`, 'must be learn|pick');
        if (ex.mode === 'pick') {
          if (!isStrArr(ex.options) || ex.options.length < 2) err(`${path}.options`, 'pick mode needs >=2 options');
          else {
            if (new Set(ex.options).size !== ex.options.length) err(`${path}.options`, 'duplicate options');
            checkIndex(path, ex, ex.options.length);
            if (Number.isInteger(ex.answerIndex) && ex.options[ex.answerIndex as number] !== ex.grapheme) err(`${path}.answerIndex`, 'must point at the grapheme');
          }
        }
        break;
      case 'speak_word':
      case 'speak_sentence':
        if (!isStr(ex.target)) err(`${path}.target`, 'missing');
        if (ex.display !== undefined && !isStr(ex.display)) err(`${path}.display`, 'must be a non-empty string');
        if (ex.acceptAlso !== undefined && !isStrArr(ex.acceptAlso)) err(`${path}.acceptAlso`, 'must be string[]');
        if (ex.minScore !== undefined && (!isNum(ex.minScore) || ex.minScore <= 0 || ex.minScore > 1)) err(`${path}.minScore`, 'must be in (0, 1]');
        if (ex.audioFirst !== undefined && typeof ex.audioFirst !== 'boolean') err(`${path}.audioFirst`, 'must be boolean');
        break;
      case 'spell_word':
        if (!isStr(ex.word) || !/^[A-Za-z'-]+$/.test(ex.word)) err(`${path}.word`, 'must be letters only');
        checkImage(`${path}.imageId`, ex.imageId);
        if (!isStrArr(ex.letters)) err(`${path}.letters`, 'must be string[] (distractor letters)');
        break;
      case 'synonym_match':
      case 'antonym_match': {
        const pairs = ex.pairs;
        if (!Array.isArray(pairs) || pairs.length < 3 || pairs.length > 5) return err(`${path}.pairs`, 'need 3-5 pairs');
        const lefts: string[] = [];
        const rights: string[] = [];
        pairs.forEach((p, i) => {
          if (!Array.isArray(p) || p.length !== 2 || !isStr(p[0]) || !isStr(p[1])) err(`${path}.pairs[${i}]`, 'must be [string, string]');
          else {
            lefts.push(p[0]);
            rights.push(p[1]);
          }
        });
        if (ex.distractors !== undefined && !isStrArr(ex.distractors)) err(`${path}.distractors`, 'must be string[]');
        const all = [...rights, ...(isStrArr(ex.distractors) ? ex.distractors : [])];
        if (new Set(all).size !== all.length) err(`${path}.pairs`, 'right-hand items (and distractors) must be unique');
        if (new Set(lefts).size !== lefts.length) err(`${path}.pairs`, 'left-hand items must be unique');
        break;
      }
      case 'tense_transform':
        if (!isStr(ex.sentence)) err(`${path}.sentence`, 'missing');
        if (!(TENSES as readonly string[]).includes(ex.from as string)) err(`${path}.from`, 'unknown tense');
        if (!(TENSES as readonly string[]).includes(ex.to as string)) err(`${path}.to`, 'unknown tense');
        if (!isStr(ex.instruction)) err(`${path}.instruction`, 'missing');
        if (!isStrArr(ex.acceptedAnswers) || ex.acceptedAnswers.length === 0) err(`${path}.acceptedAnswers`, 'need >=1 accepted answer');
        else if (ex.options !== undefined) {
          if (!isStrArr(ex.options) || ex.options.length < 2) err(`${path}.options`, 'need >=2 strings');
          else if (!ex.options.includes(ex.acceptedAnswers[0]!)) err(`${path}.options`, 'must include acceptedAnswers[0]');
        }
        break;
      case 'preposition_choice':
        checkBlank(path, ex.sentenceWithBlank, 'sentenceWithBlank');
        checkOptions(path, ex, false);
        break;
      case 'sentence_order':
        if (!isStrArr(ex.tokens) || ex.tokens.length < 2) err(`${path}.tokens`, 'need >=2 tokens');
        if (ex.distractors !== undefined && !isStrArr(ex.distractors)) err(`${path}.distractors`, 'must be string[]');
        break;
      case 'error_spotting':
        if (!isStrArr(ex.tokens) || ex.tokens.length < 2) err(`${path}.tokens`, 'need >=2 tokens');
        else if (!Number.isInteger(ex.errorIndex) || (ex.errorIndex as number) < 0 || (ex.errorIndex as number) >= ex.tokens.length) err(`${path}.errorIndex`, 'out of range');
        if (!isStr(ex.correction)) err(`${path}.correction`, 'missing');
        if (!isStr(ex.explanation)) err(`${path}.explanation`, 'missing');
        break;
      case 'reading_comprehension':
        if (!isStr(ex.title)) err(`${path}.title`, 'missing');
        if (!isStr(ex.passage)) err(`${path}.passage`, 'missing');
        checkQuestions(path, ex.questions);
        break;
      case 'listening_comprehension':
        if (!Array.isArray(ex.script) || ex.script.length === 0) err(`${path}.script`, 'need >=1 line');
        else ex.script.forEach((l, i) => (!isObj(l) || !isStr(l.text) || (l.speaker !== undefined && typeof l.speaker !== 'string')) && err(`${path}.script[${i}]`, 'needs {text, speaker?}'));
        if (ex.rate !== undefined && (!isNum(ex.rate) || ex.rate < 0.3 || ex.rate > 1.5)) err(`${path}.rate`, 'must be 0.3-1.5');
        if (typeof ex.transcriptAfter !== 'boolean') err(`${path}.transcriptAfter`, 'must be boolean');
        checkQuestions(path, ex.questions);
        break;
      case 'dictation':
        if (!isStr(ex.audioText)) err(`${path}.audioText`, 'missing');
        if (!isStrArr(ex.acceptedAnswers) || ex.acceptedAnswers.length === 0) err(`${path}.acceptedAnswers`, 'need >=1 accepted answer');
        if (ex.rate !== undefined && (!isNum(ex.rate) || ex.rate < 0.3 || ex.rate > 1.5)) err(`${path}.rate`, 'must be 0.3-1.5');
        break;
      case 'guided_writing':
      case 'essay': {
        if (!isStr(ex.prompt)) err(`${path}.prompt`, 'missing');
        if (!isNum(ex.minWords) || !isNum(ex.maxWords) || ex.minWords < 1 || ex.minWords > ex.maxWords) err(`${path}.minWords`, 'need 1 <= minWords <= maxWords');
        if (!isStr(ex.modelAnswer)) err(`${path}.modelAnswer`, 'missing');
        if (!isStrArr(ex.checklist) || ex.checklist.length === 0) err(`${path}.checklist`, 'need >=1 item');
        if (type === 'guided_writing') {
          if (!isStrArr(ex.starters)) err(`${path}.starters`, 'must be string[]');
          if (ex.targetWords !== undefined && !isStrArr(ex.targetWords)) err(`${path}.targetWords`, 'must be string[]');
        } else {
          if (!(WRITING_GENRES as readonly string[]).includes(ex.genre as string)) err(`${path}.genre`, 'unknown genre');
          if (!REGISTERS.includes(ex.register as string)) err(`${path}.register`, 'must be informal|neutral|formal');
          const p = ex.paragraphs;
          if (!Array.isArray(p) || p.length !== 2 || !Number.isInteger(p[0]) || !Number.isInteger(p[1]) || p[0] < 1 || p[0] > p[1]) err(`${path}.paragraphs`, 'need [min, max] integers');
          if (!isStrArr(ex.planTips) || ex.planTips.length === 0) err(`${path}.planTips`, 'need >=1 tip');
          if (ex.targetVocab !== undefined && !isStrArr(ex.targetVocab)) err(`${path}.targetVocab`, 'must be string[]');
          if (ex.expectedTense !== undefined && !(TENSES as readonly string[]).includes(ex.expectedTense as string)) err(`${path}.expectedTense`, 'unknown tense');
        }
        break;
      }
    }
  }

  function validateGlossary(path: string, glossary: unknown) {
    if (glossary === undefined) return;
    if (!Array.isArray(glossary)) return err(path, 'must be an array');
    const seen = new Set<string>();
    glossary.forEach((g, i) => {
      const gp = `${path}[${i}]`;
      if (!isObj(g)) return err(gp, 'must be an object');
      if (!isStr(g.word)) err(`${gp}.word`, 'missing');
      if (!POS.includes(g.pos as string)) err(`${gp}.pos`, 'invalid part of speech');
      if (!isStr(g.meaning)) err(`${gp}.meaning`, 'missing');
      if (!isStr(g.example)) err(`${gp}.example`, 'missing');
      for (const k of ['synonyms', 'antonyms'] as const) if (g[k] !== undefined && !isStrArr(g[k])) err(`${gp}.${k}`, 'must be string[]');
      if (g.imageId !== undefined) checkImage(`${gp}.imageId`, g.imageId, false);
      const key = `${String(g.word).toLowerCase()}|${String(g.pos)}`;
      if (seen.has(key)) err(gp, `duplicate glossary entry "${String(g.word)}" (${String(g.pos)})`);
      seen.add(key);
    });
  }

  function validatePhonics(path: string, phonics: unknown): Set<string> | undefined {
    if (phonics === undefined) return undefined;
    if (!Array.isArray(phonics)) {
      err(path, 'must be an array');
      return undefined;
    }
    const set = new Set<string>();
    phonics.forEach((p, i) => {
      const pp = `${path}[${i}]`;
      if (!isObj(p)) return err(pp, 'must be an object');
      for (const k of ['grapheme', 'ipa', 'ttsSound', 'letterName', 'anchor', 'anchorImage', 'mouthHint'] as const) if (!isStr(p[k])) err(`${pp}.${k}`, 'missing');
      if (!isStrArr(p.acceptAlso)) err(`${pp}.acceptAlso`, 'must be string[]');
      if (isStr(p.anchorImage)) checkImage(`${pp}.anchorImage`, p.anchorImage);
      if (isStr(p.grapheme)) {
        if (set.has(p.grapheme)) err(pp, `duplicate grapheme "${p.grapheme}"`);
        set.add(p.grapheme);
      }
    });
    return set;
  }

  pack.courses.forEach((course, ci) => {
    const cp = `courses[${ci}]`;
    if (!isObj(course)) return err(cp, 'must be an object');
    uniq(`${cp}.id`, course.id);
    if (!isStr(course.title)) err(`${cp}.title`, 'missing');
    if (!['kids', 'teen', 'adult'].includes(course.track as string)) err(`${cp}.track`, 'invalid');
    if (!isStr(course.sourceLang)) err(`${cp}.sourceLang`, 'missing');
    if (!isStr(course.targetLang)) err(`${cp}.targetLang`, 'missing');
    if (course.placementBankId !== undefined && !bankIds.has(course.placementBankId as string)) err(`${cp}.placementBankId`, `no placement bank "${String(course.placementBankId)}" in this pack`);
    validateGlossary(`${cp}.glossary`, course.glossary);
    const phonics = validatePhonics(`${cp}.phonics`, course.phonics);
    if (!Array.isArray(course.levels) || course.levels.length === 0) return err(`${cp}.levels`, 'must be non-empty');
    course.levels.forEach((level, li) => {
      const lp = `${cp}.levels[${li}]`;
      if (!isObj(level)) return err(lp, 'must be an object');
      uniq(`${lp}.id`, level.id);
      if (!isStr(level.code)) err(`${lp}.code`, 'missing');
      if (level.cefr !== undefined && !(CEFR_ORDER as readonly string[]).includes(level.cefr as string)) err(`${lp}.cefr`, 'invalid');
      if (!isStr(level.title)) err(`${lp}.title`, 'missing');
      if (!isStr(level.description)) err(`${lp}.description`, 'missing');
      if (!isStrArr(level.canDo)) err(`${lp}.canDo`, 'must be string[]');
      if (!STATUSES.includes(level.status as string)) err(`${lp}.status`, 'must be available|coming_soon');
      if (!Array.isArray(level.units)) return err(`${lp}.units`, 'must be an array');
      if (level.status === 'available' && level.units.length === 0) err(`${lp}.units`, 'an available level needs units (use status coming_soon for a stub)');
      level.units.forEach((unit, ui) => {
        const up = `${lp}.units[${ui}]`;
        if (!isObj(unit)) return err(up, 'must be an object');
        uniq(`${up}.id`, unit.id);
        if (!isStr(unit.title)) err(`${up}.title`, 'missing');
        if (!isStr(unit.description)) err(`${up}.description`, 'missing');
        if (!isStrArr(unit.objectives) || unit.objectives.length === 0) err(`${up}.objectives`, 'need >=1 objective');
        if (!Array.isArray(unit.skills) || unit.skills.length === 0 || !unit.skills.every((s) => (SKILLS as readonly string[]).includes(s as string))) err(`${up}.skills`, 'need >=1 valid skill');
        if (!isStrArr(unit.goalTags)) err(`${up}.goalTags`, 'must be string[]');
        if (!(UNIT_KINDS as readonly string[]).includes(unit.kind as string)) err(`${up}.kind`, 'invalid unit kind');
        if (!STATUSES.includes(unit.status as string)) err(`${up}.status`, 'must be available|coming_soon');
        if (unit.imageId !== undefined) checkImage(`${up}.imageId`, unit.imageId, false);
        if (!Array.isArray(unit.lessons)) return err(`${up}.lessons`, 'must be an array');
        if (unit.status === 'available' && unit.lessons.length === 0) err(`${up}.lessons`, 'an available unit needs lessons');
        unit.lessons.forEach((lesson, si) => {
          const sp = `${up}.lessons[${si}]`;
          if (!isObj(lesson)) return err(sp, 'must be an object');
          uniq(`${sp}.id`, lesson.id);
          if (!isStr(lesson.title)) err(`${sp}.title`, 'missing');
          if (!isStrArr(lesson.objectives) || lesson.objectives.length === 0) err(`${sp}.objectives`, 'need >=1 objective');
          if (!(SKILLS as readonly string[]).includes(lesson.skill as string)) err(`${sp}.skill`, 'invalid skill');
          if (!(LESSON_KINDS as readonly string[]).includes(lesson.kind as string)) err(`${sp}.kind`, 'invalid lesson kind');
          if (!isNum(lesson.estMinutes) || lesson.estMinutes <= 0) err(`${sp}.estMinutes`, 'must be a positive number');
          if (lesson.words !== undefined && !isStrArr(lesson.words)) err(`${sp}.words`, 'must be string[]');
          if (!Array.isArray(lesson.exercises) || lesson.exercises.length === 0) return err(`${sp}.exercises`, 'must be non-empty');
          lesson.exercises.forEach((ex, ei) => validateExercise(ex, `${sp}.exercises[${ei}]`, phonics));
        });
      });
    });
  });

  if (Array.isArray(pack.placementBanks)) {
    pack.placementBanks.forEach((bank, bi) => {
      const bp = `placementBanks[${bi}]`;
      if (!isObj(bank)) return err(bp, 'must be an object');
      uniq(`${bp}.id`, bank.id);
      if (!['kids', 'teen', 'adult'].includes(bank.track as string)) err(`${bp}.track`, 'invalid');
      if (!Array.isArray(bank.stages)) return err(`${bp}.stages`, 'must be an array');
      bank.stages.forEach((stage, si) => {
        const sp = `${bp}.stages[${si}]`;
        if (!isObj(stage)) return err(sp, 'must be an object');
        if (!isStr(stage.levelCode)) err(`${sp}.levelCode`, 'missing');
        if (!Array.isArray(stage.items)) return err(`${sp}.items`, 'must be an array');
        stage.items.forEach((item, ii) => {
          const ip = `${sp}.items[${ii}]`;
          if (!isObj(item)) return err(ip, 'must be an object');
          uniq(`${ip}.id`, item.id);
          if (item.levelCode !== stage.levelCode) err(`${ip}.levelCode`, 'must equal the stage levelCode');
          if (!(SKILLS as readonly string[]).includes(item.skill as string)) err(`${ip}.skill`, 'invalid skill');
          validateExercise(item.exercise, `${ip}.exercise`, undefined);
          if (isObj(item.exercise) && (EXERCISE_TYPES as readonly string[]).includes(item.exercise.type as string) && !isAutoGradable(item.exercise as unknown as Exercise))
            err(`${ip}.exercise`, `type "${String(item.exercise.type)}" cannot be auto-graded (placement needs instantly gradable items)`);
        });
      });
    });
  }

  return { ok: errors.length === 0, errors, warnings };
}
