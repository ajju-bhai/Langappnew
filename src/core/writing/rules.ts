import type { Register, Tense, WritingGenre } from '../content/types';
import type { LangData } from '../lang';
import { LINK_GROUPS } from '../lang';
import { countPhrase, LETTER_GENRES, type Analysis, type Sentence, type Token } from './analyze';

export type Severity = 'error' | 'warn' | 'tip';
export type Criterion = 'task' | 'organisation' | 'grammar' | 'vocabulary' | 'cohesion';

export interface WritingIssue {
  rule: string;
  message: string;
  severity: Severity;
  /** [start, end) offsets in the submitted text. */
  span?: [number, number];
  suggestion?: string;
}

export interface WritingTask {
  exerciseId: string;
  genre: WritingGenre;
  register?: Register;
  prompt: string;
  minWords: number;
  maxWords: number;
  paragraphs?: [number, number];
  targetVocab?: string[];
  expectedTense?: Tense;
  rubric?: Partial<Record<Criterion, number>>;
  lang: string;
}

export interface RuleContext {
  task: WritingTask;
  a: Analysis;
  lang: LangData;
  /** Total words in the whole text (including greeting / sign-off). */
  totalWords: number;
  formal: boolean;
}

type Rule = { id: string; criterion: Criterion; run: (c: RuleContext) => WritingIssue[] };

const VOWEL_LETTERS = /^[aeiou]/i;
const AN_ACRONYM_INITIALS = 'AEFHILMNORSX';
const GENERIC_PROMPT_WORDS = new Set(
  'write describe explain essay paragraph letter email message report about should would could your what give reasons reason opinion think discuss whether agree disagree following words least more than your own include example examples tell friend share please also answer question these those their there which where have been with from that this into what when some many much make sure'.split(' '),
);

export function isFormalTask(task: WritingTask): boolean {
  return task.register === 'formal' || task.genre === 'email_formal' || task.genre === 'formal_letter' || task.genre === 'report';
}

/** Content keywords of the prompt (>= 4 letters, not a stopword or a generic task word). */
export function promptKeywords(prompt: string, lang: LangData): string[] {
  const stop = new Set(lang.stopwords);
  const seen = new Set<string>();
  for (const m of prompt.toLowerCase().matchAll(/[a-z]{4,}/g)) {
    const w = m[0];
    if (!stop.has(w) && !GENERIC_PROMPT_WORDS.has(w)) seen.add(w);
  }
  return [...seen];
}

const stem = (w: string) => w.slice(0, Math.max(4, Math.min(5, w.length)));

export function keywordsFound(task: WritingTask, a: Analysis): { keywords: string[]; found: string[] } {
  const keywords = promptKeywords(task.prompt, a.lang);
  const stems = new Set(a.tokens.map((t) => stem(t.lower)));
  return { keywords, found: keywords.filter((k) => stems.has(stem(k))) };
}

const span = (t: Token): [number, number] => [t.start, t.end];

// ---------------------------------------------------------------- grammar & mechanics

const capitalStart: Rule = {
  id: 'capital_start',
  criterion: 'grammar',
  run: ({ a }) => {
    const out: WritingIssue[] = [];
    for (const s of a.sentences) {
      const first = s.tokens[0];
      if (!first || first.lower === 'i' || first.lower.startsWith("i'")) continue;
      const ch = first.text[0]!;
      if (ch !== ch.toUpperCase() && /[a-z]/.test(ch) && first.text === first.text.toLowerCase())
        out.push({ rule: 'capital_start', severity: 'error', span: span(first), message: 'A sentence starts with a capital letter.', suggestion: first.text[0]!.toUpperCase() + first.text.slice(1) });
    }
    return out;
  },
};

const lowercaseI: Rule = {
  id: 'lowercase_i',
  criterion: 'grammar',
  run: ({ a }) =>
    a.tokens
      .filter((t) => t.text === 'i' || /^i'(m|ve|ll|d)$/.test(t.text))
      .map((t) => ({ rule: 'lowercase_i', severity: 'error' as const, span: span(t), message: 'Write "I" with a capital letter.', suggestion: 'I' + t.text.slice(1) })),
};

const endPunctuation: Rule = {
  id: 'end_punctuation',
  criterion: 'grammar',
  run: ({ a }) => {
    const out: WritingIssue[] = [];
    for (const p of a.paragraphs) {
      const last = p.sentences[p.sentences.length - 1];
      if (last && !last.terminated && !/^[-*•\d]/.test(last.text) && last.tokens.length >= 2)
        out.push({ rule: 'end_punctuation', severity: 'error', span: [last.end - 1, last.end], message: 'This sentence needs a full stop, question mark or exclamation mark at the end.', suggestion: '.' });
    }
    return out;
  },
};

const punctSpacing: Rule = {
  id: 'punct_spacing',
  criterion: 'grammar',
  run: ({ a }) => {
    const out: WritingIssue[] = [];
    const t = a.text;
    for (const m of t.matchAll(/[ \t]+([,.;:!?])/g)) {
      const next = t[m.index! + m[0].length];
      if (m[1] === '.' && next === '.') continue; // spaced ellipsis
      out.push({ rule: 'punct_spacing', severity: 'error', span: [m.index!, m.index! + m[0].length], message: `Remove the space before "${m[1]}".`, suggestion: m[1] });
    }
    for (const m of t.matchAll(/([A-Za-z]{2,})([,;!?])(?=[A-Za-z])/g)) {
      out.push({ rule: 'punct_spacing', severity: 'error', span: [m.index! + m[1]!.length, m.index! + m[1]!.length + 1], message: `Add a space after "${m[2]}".`, suggestion: `${m[2]} ` });
    }
    for (const m of t.matchAll(/([a-z]{2,})\.(?=[A-Z][a-z])/g)) {
      const around = t.slice(Math.max(0, m.index! - 8), m.index! + m[0].length + 12);
      if (/@|https?:|www\./i.test(around)) continue;
      out.push({ rule: 'punct_spacing', severity: 'error', span: [m.index! + m[1]!.length, m.index! + m[1]!.length + 1], message: 'Add a space after the full stop.', suggestion: '. ' });
    }
    return out;
  },
};

const repeatedPunct: Rule = {
  id: 'repeated_punct',
  criterion: 'grammar',
  run: ({ a }) => [...a.text.matchAll(/[!?]{2,}/g)].map((m) => ({ rule: 'repeated_punct', severity: 'warn' as const, span: [m.index!, m.index! + m[0].length] as [number, number], message: 'One "!" or "?" is enough in writing.', suggestion: m[0][0]! })),
};

const doubleSpace: Rule = {
  id: 'double_space',
  criterion: 'grammar',
  run: ({ a }) => [...a.text.matchAll(/[^\s] {2,}(?=[^\s])/g)].map((m) => ({ rule: 'double_space', severity: 'warn' as const, span: [m.index! + 1, m.index! + m[0].length] as [number, number], message: 'Use a single space between words.', suggestion: ' ' })),
};

const runOn: Rule = {
  id: 'run_on',
  criterion: 'grammar',
  run: ({ a }) =>
    a.sentences
      .filter((s) => s.tokens.length > 35)
      .map((s) => ({ rule: 'run_on', severity: 'warn' as const, span: [s.start, s.end] as [number, number], message: `This sentence has ${s.tokens.length} words. Try splitting it into two shorter sentences.` })),
};

const fragment: Rule = {
  id: 'fragment',
  criterion: 'grammar',
  run: ({ a }) =>
    a.sentences
      .filter((s) => s.tokens.length < 3 && !/[?!]["'’”)]*$/.test(s.text))
      .map((s) => ({ rule: 'fragment', severity: 'warn' as const, span: [s.start, s.end] as [number, number], message: 'This looks like an incomplete sentence. Add a subject and a verb.' })),
};

const aAn: Rule = {
  id: 'a_an',
  criterion: 'grammar',
  run: ({ a, lang }) => {
    const out: WritingIssue[] = [];
    const t = a.text;
    for (const m of t.matchAll(/\b([Aa]n?)\s+([A-Za-z][A-Za-z'-]*)/g)) {
      const art = m[1]!;
      const word = m[2]!;
      const lw = word.toLowerCase().split('-')[0]!;
      const acronym = word.length >= 2 && word === word.toUpperCase();
      let needsAn: boolean;
      if (acronym) needsAn = AN_ACRONYM_INITIALS.includes(word[0]!);
      else if (lang.aAnExceptions.an.includes(lw)) needsAn = true;
      else if (lang.aAnExceptions.a.includes(lw)) needsAn = false;
      else needsAn = VOWEL_LETTERS.test(word);
      const isAn = art.toLowerCase() === 'an';
      if (needsAn !== isAn) {
        const fixed = (art[0] === 'A' ? 'A' : 'a') + (needsAn ? 'n' : '');
        out.push({ rule: 'a_an', severity: 'error', span: [m.index!, m.index! + art.length], message: `Use "${fixed}" before "${word}".`, suggestion: fixed });
      }
    }
    return out;
  },
};

const misspelling: Rule = {
  id: 'misspelling',
  criterion: 'grammar',
  run: ({ a, lang }) => {
    const out: WritingIssue[] = [];
    for (const t of a.tokens) {
      const fix = lang.misspellings[t.lower.replace(/'/g, '')] ?? lang.misspellings[t.lower];
      if (fix) out.push({ rule: 'misspelling', severity: 'error', span: span(t), message: `Check the spelling of "${t.text}".`, suggestion: t.text[0] === t.text[0]!.toUpperCase() && fix[0] === fix[0]!.toLowerCase() ? fix[0]!.toUpperCase() + fix.slice(1) : fix });
    }
    return out;
  },
};

const repeatedWord: Rule = {
  id: 'repeated_word',
  criterion: 'grammar',
  run: ({ a }) => {
    const out: WritingIssue[] = [];
    const ok = new Set(['had', 'that']);
    for (let i = 1; i < a.tokens.length; i++) {
      const p = a.tokens[i - 1]!;
      const c = a.tokens[i]!;
      if (p.lower === c.lower && !ok.has(c.lower) && /^[ \t]+$/.test(a.text.slice(p.end, c.start)))
        out.push({ rule: 'repeated_word', severity: 'error', span: [p.start, c.end], message: `"${c.text}" is repeated.`, suggestion: c.text });
    }
    return out;
  },
};

const subjectVerb: Rule = {
  id: 'subject_verb',
  criterion: 'grammar',
  run: ({ a }) => {
    const out: WritingIssue[] = [];
    const third = /\b(he|she|it)\s+(go|have|do|are|were|don't|want|like|need|think|know|make|take|play|live|work|study|say|come|get|see|look|eat|use|help|give)\b/gi;
    const plural = /\b(i|you|we|they)\s+(is|has|does|doesn't|goes)\b/gi;
    for (const m of a.text.matchAll(third)) {
      const fixes: Record<string, string> = { go: 'goes', have: 'has', do: 'does', are: 'is', were: 'was', "don't": "doesn't" };
      const v = m[2]!.toLowerCase();
      const fix = fixes[v] ?? (v.endsWith('y') && !/[aeiou]y$/.test(v) ? v.slice(0, -1) + 'ies' : v + 's');
      out.push({ rule: 'subject_verb', severity: 'error', span: [m.index!, m.index! + m[0].length], message: `With "${m[1]}", use "${fix}".`, suggestion: `${m[1]} ${fix}` });
    }
    for (const m of a.text.matchAll(plural)) {
      const subj = m[1]!.toLowerCase();
      const v = m[2]!.toLowerCase();
      const fixes: Record<string, string> = { is: subj === 'i' ? 'am' : 'are', has: 'have', does: 'do', "doesn't": "don't", goes: 'go' };
      const fix = fixes[v]!;
      out.push({ rule: 'subject_verb', severity: 'error', span: [m.index!, m.index! + m[0].length], message: `With "${m[1]}", use "${fix}".`, suggestion: `${m[1]} ${fix}` });
    }
    return out;
  },
};

// Tense heuristics (warnings only).
type Group = 'past' | 'present' | 'future' | 'perfect';

function irregularSets(lang: LangData) {
  const past = new Set<string>();
  const part = new Set<string>();
  for (const v of lang.irregularVerbs) {
    if (v.past !== v.base) past.add(v.past);
    if (v.participle !== v.base) part.add(v.participle);
  }
  return { past, part };
}
const NOT_PAST_ED = new Set(['need', 'indeed', 'speed', 'seed', 'feed', 'breed', 'weed', 'bleed', 'proceed', 'succeed', 'exceed', 'hundred', 'red', 'bed', 'wed', 'shed', 'sled', 'bread', 'thread', 'instead', 'ahead', 'ned', 'ted', 'led', 'fed', 'bled']);

export function sentenceTense(s: Sentence, lang: LangData): Group | undefined {
  const text = s.text.replace(/["“”][^"“”]*["“”]/g, ' ');
  const words = text.toLowerCase().match(/[a-z']+/g) ?? [];
  if (words.length < 3) return undefined;
  const { past, part } = irregularSets(lang);
  const m = lang.tenseMarkers;
  const joined = words.join(' ');
  if (words.some((w) => w === 'will' || w === 'shall' || w === "won't") || /\bgoing to\b/.test(joined)) return 'future';
  for (let i = 0; i < words.length - 1; i++) {
    if (m.perfectAux.includes(words[i]!)) {
      const n1 = words[i + 1]!;
      const n2 = words[i + 2] ?? '';
      const isPart = (w: string) => part.has(w) || (w.endsWith('ed') && !NOT_PAST_ED.has(w)) || w === 'been' || w === 'had';
      if (isPart(n1) || (['not', 'never', 'already', 'just', 'ever', 'also'].includes(n1) && isPart(n2))) return 'perfect';
    }
  }
  const isEd = (w: string) => w.endsWith('ed') && w.length > 4 && !NOT_PAST_ED.has(w);
  const hasBe = words.some((w) => w === 'am' || w === 'is' || w === 'are');
  const strongPast =
    words.some((w) => ['was', 'were', 'did', 'had'].includes(w) || (!hasBe && past.has(w)) || (m.pastTimeWords.includes(w) && w !== 'last' && w !== 'once')) ||
    /\blast (week|year|night|month|summer|weekend|time)\b/.test(joined);
  if (strongPast) return 'past';
  // "They are tired" / "is closed": -ed after am/is/are is an adjective or passive, not a past tense.
  if (words.some((w) => m.presentAux.includes(w) || w === 'has' || w === 'have') || words.some((w) => m.presentTimeWords.includes(w))) return 'present';
  if (words.some(isEd)) return 'past';
  return undefined;
}

function expectedGroup(t: Tense): Group {
  if (t.startsWith('past')) return 'past';
  if (t === 'present_perfect') return 'perfect';
  if (t.startsWith('present')) return 'present';
  return 'future';
}

const tenseConsistency: Rule = {
  id: 'tense_consistency',
  criterion: 'grammar',
  run: ({ a, lang, task }) => {
    const classified = a.sentences.map((s) => ({ s, g: sentenceTense(s, lang) })).filter((x): x is { s: Sentence; g: Group } => x.g !== undefined);
    const out: WritingIssue[] = [];
    const flag = (s: Sentence, g: Group, want: Group) =>
      out.push({ rule: 'tense_consistency', severity: 'warn', span: [s.start, s.end], message: `This sentence looks like ${g} tense, but the text is mostly in ${want} tense. Check the verb forms.` });
    if (task.expectedTense) {
      const want = expectedGroup(task.expectedTense);
      for (const { s, g } of classified) {
        const ok = g === want || (want === 'perfect' && g === 'present') || (want === 'present' && g === 'future' && false);
        if (!ok && !(want === 'past' && g === 'perfect') && g !== 'future') {
          flag(s, g, want);
          if (out.length >= 3) break;
        }
      }
      return out;
    }
    if (classified.length < 4) return out;
    const counts: Record<Group, number> = { past: 0, present: 0, future: 0, perfect: 0 };
    for (const x of classified) counts[x.g]++;
    const dom = (Object.keys(counts) as Group[]).sort((x, y) => counts[y] - counts[x])[0]!;
    if ((dom === 'past' || dom === 'present') && counts[dom] / classified.length >= 0.7) {
      for (const { s, g } of classified) {
        if ((g === 'past' || g === 'present') && g !== dom) {
          flag(s, g, dom);
          if (out.length >= 3) break;
        }
      }
    }
    return out;
  },
};

// ---------------------------------------------------------------- vocabulary

const weakWord: Rule = {
  id: 'weak_word',
  criterion: 'vocabulary',
  run: ({ a, lang, task }) => {
    const out: WritingIssue[] = [];
    const lower = a.text.toLowerCase();
    const narrative = task.genre === 'narrative' || task.genre === 'descriptive';
    for (const [weak, better] of Object.entries(lang.weakWords)) {
      if (weak === 'said' && !narrative) continue;
      const pattern = weak === 'a lot' ? /(?<![A-Za-z'])a\s+lot(?!\s+of)(?![A-Za-z'])/ : new RegExp(`(?<![A-Za-z'])${weak.replace(/ /g, '\\s+')}(?![A-Za-z'])`);
      const m = pattern.exec(lower);
      if (m) out.push({ rule: 'weak_word', severity: 'tip', span: [m.index, m.index + m[0].length], message: `"${weak}" is a weak word. Try a stronger one.`, suggestion: better.slice(0, 3).join(', ') });
    }
    return out;
  },
};

const repeatedContent: Rule = {
  id: 'repeated_content_word',
  criterion: 'vocabulary',
  run: ({ a, lang, task }) => {
    const stop = new Set(lang.stopwords);
    const skip = new Set([...promptKeywords(task.prompt, lang), ...(task.targetVocab ?? []).map((w) => w.toLowerCase())]);
    const counts = new Map<string, number>();
    for (const t of a.tokens) {
      if (t.lower.length < 4 || stop.has(t.lower) || skip.has(t.lower)) continue;
      counts.set(t.lower, (counts.get(t.lower) ?? 0) + 1);
    }
    const limit = Math.max(3, Math.floor(a.stats.words / 40));
    const out: WritingIssue[] = [];
    for (const [w, n] of counts) {
      if (n > limit) {
        const first = a.tokens.find((t) => t.lower === w)!;
        out.push({ rule: 'repeated_content_word', severity: 'tip', span: span(first), message: `You use "${w}" ${n} times. Try a synonym or a pronoun.` });
      }
    }
    return out;
  },
};

const formalContraction: Rule = {
  id: 'formal_contraction',
  criterion: 'vocabulary',
  run: ({ a, formal }) => {
    if (!formal) return [];
    const out: WritingIssue[] = [];
    for (const t of a.tokens) {
      if (/^[a-z]+'(t|re|ve|ll|d|m|s)$/.test(t.lower) && !/^(let's|o'clock)$/.test(t.lower) && !(t.lower.endsWith("'s") && !/^(it|he|she|that|there|what|who|here)'s$/.test(t.lower)))
        out.push({ rule: 'formal_contraction', severity: 'warn', span: span(t), message: 'Avoid contractions in formal writing. Write the full form.' });
    }
    return out;
  },
};

const formalSlang: Rule = {
  id: 'formal_slang',
  criterion: 'vocabulary',
  run: ({ a, lang, formal }) => {
    if (!formal) return [];
    const slang = new Set(lang.formal.slang);
    return a.tokens.filter((t) => slang.has(t.lower)).map((t) => ({ rule: 'formal_slang', severity: 'warn' as const, span: span(t), message: `"${t.text}" is too informal for this kind of writing.` }));
  },
};

const targetVocab: Rule = {
  id: 'target_vocab',
  criterion: 'vocabulary',
  run: ({ a, task }) => {
    const targets = task.targetVocab ?? [];
    if (targets.length === 0) return [];
    const lower = a.text.toLowerCase();
    const missing = targets.filter((w) => countPhrase(lower, w.toLowerCase()) === 0);
    return missing.length === 0 ? [] : [{ rule: 'target_vocab', severity: 'tip', message: `Try to use these words: ${missing.join(', ')}.` }];
  },
};

// ---------------------------------------------------------------- task & organisation

const lengthShort: Rule = {
  id: 'length_short',
  criterion: 'task',
  run: ({ task, totalWords }) => (totalWords < task.minWords ? [{ rule: 'length_short', severity: 'warn', message: `You wrote ${totalWords} words. Aim for at least ${task.minWords}.` }] : []),
};
const lengthLong: Rule = {
  id: 'length_long',
  criterion: 'task',
  run: ({ task, totalWords }) => (totalWords > task.maxWords ? [{ rule: 'length_long', severity: 'warn', message: `You wrote ${totalWords} words. Try to stay under ${task.maxWords}.` }] : []),
};
const offTopic: Rule = {
  id: 'off_topic',
  criterion: 'task',
  run: ({ task, a }) => {
    const { keywords, found } = keywordsFound(task, a);
    const need = Math.min(2, keywords.length);
    return found.length < need ? [{ rule: 'off_topic', severity: 'warn', message: `Your text may not answer the task. Use key words from the prompt, such as: ${keywords.slice(0, 4).join(', ')}.` }] : [];
  },
};

const paragraphCount: Rule = {
  id: 'paragraph_count',
  criterion: 'organisation',
  run: ({ task, a }) => {
    if (!task.paragraphs) return [];
    const [lo, hi] = task.paragraphs;
    const n = a.stats.paragraphs;
    if (n < lo) return [{ rule: 'paragraph_count', severity: 'warn', message: `You have ${n} paragraph${n === 1 ? '' : 's'}. Aim for ${lo === hi ? lo : `${lo} to ${hi}`}. Start a new paragraph for each new idea.` }];
    if (n > hi) return [{ rule: 'paragraph_count', severity: 'warn', message: `You have ${n} paragraphs. Try to join ideas so you have ${hi} or fewer.` }];
    return [];
  },
};

const ARGUMENT_GENRES: readonly WritingGenre[] = ['persuasive', 'opinion', 'expository'];

const noConclusion: Rule = {
  id: 'no_conclusion',
  criterion: 'organisation',
  run: ({ task, a, lang }) => {
    if (!ARGUMENT_GENRES.includes(task.genre) || a.paragraphs.length < 2) return [];
    const last = a.paragraphs[a.paragraphs.length - 1]!;
    const lower = last.text.toLowerCase();
    const hasMarker = lang.linkingWords.conclusion.some((w) => countPhrase(lower, w) > 0);
    return hasMarker ? [] : [{ rule: 'no_conclusion', severity: 'warn', span: [last.start, last.end], message: 'Finish with a conclusion. Start the last paragraph with "In conclusion" or "To sum up" and repeat your main idea.' }];
  },
};

const longIntro: Rule = {
  id: 'long_intro',
  criterion: 'organisation',
  run: ({ task, a }) => {
    if (!ARGUMENT_GENRES.includes(task.genre) || a.paragraphs.length < 3) return [];
    const first = a.paragraphs[0]!;
    return first.words > a.stats.words * 0.4 ? [{ rule: 'long_intro', severity: 'warn', span: [first.start, first.end], message: 'Your introduction is very long. Keep it short and put your arguments in the body paragraphs.' }] : [];
  },
};

const missingGreeting: Rule = {
  id: 'missing_greeting',
  criterion: 'organisation',
  run: ({ task, a }) => (LETTER_GENRES.includes(task.genre) && !a.greeting ? [{ rule: 'missing_greeting', severity: 'warn', message: 'Start with a greeting, for example "Dear Ms Rao," or "Hi Sam,".' }] : []),
};

const missingClosing: Rule = {
  id: 'missing_closing',
  criterion: 'organisation',
  run: ({ task, a }) => (LETTER_GENRES.includes(task.genre) && !a.closing ? [{ rule: 'missing_closing', severity: 'warn', message: 'End with a closing phrase such as "Kind regards," or "Best wishes," and your name.' }] : []),
};

const greetingMismatch: Rule = {
  id: 'greeting_closing_mismatch',
  criterion: 'organisation',
  run: ({ task, a, lang }) => {
    if (!LETTER_GENRES.includes(task.genre) || !a.greeting || !a.closing) return [];
    const g = a.greeting.text.toLowerCase();
    const c = a.closing.text.toLowerCase();
    const noName = lang.letters.formalSalutations.some((s) => g.startsWith(s));
    const named = /^dear\s+(mr|mrs|ms|miss|dr|prof)\b/.test(g) || (/^dear\s+[a-z]+/.test(g) && !noName);
    if (noName && c.startsWith('yours sincerely')) return [{ rule: 'greeting_closing_mismatch', severity: 'warn', span: [a.closing.start, a.closing.end], message: 'You do not know the name, so close with "Yours faithfully".', suggestion: 'Yours faithfully,' }];
    if (named && /^dear\s+(mr|mrs|ms|miss|dr|prof)\b/.test(g) && c.startsWith('yours faithfully')) return [{ rule: 'greeting_closing_mismatch', severity: 'warn', span: [a.closing.start, a.closing.end], message: 'You used a name, so close with "Yours sincerely".', suggestion: 'Yours sincerely,' }];
    return [];
  },
};

// ---------------------------------------------------------------- cohesion

export function targetLinkerGroups(genre: WritingGenre): number {
  return ['persuasive', 'opinion', 'expository', 'report', 'narrative'].includes(genre) ? 3 : 2;
}

const fewLinkers: Rule = {
  id: 'few_linkers',
  criterion: 'cohesion',
  run: ({ task, a, lang }) => {
    const need = targetLinkerGroups(task.genre);
    const have = a.stats.linkerGroups.length;
    if (have >= need) return [];
    const missing = LINK_GROUPS.filter((g) => !a.stats.linkerGroups.includes(g));
    const examples = missing.slice(0, 3).map((g) => lang.linkingWords[g][0]).filter(Boolean);
    return [{ rule: 'few_linkers', severity: 'tip', message: `Use more linking words to connect your ideas (${have} of ${need} kinds so far). For example: ${examples.join(', ')}.` }];
  },
};

export const RULES: readonly Rule[] = [
  capitalStart,
  lowercaseI,
  endPunctuation,
  punctSpacing,
  repeatedPunct,
  doubleSpace,
  runOn,
  fragment,
  aAn,
  misspelling,
  repeatedWord,
  subjectVerb,
  tenseConsistency,
  weakWord,
  repeatedContent,
  formalContraction,
  formalSlang,
  targetVocab,
  lengthShort,
  lengthLong,
  offTopic,
  paragraphCount,
  noConclusion,
  longIntro,
  missingGreeting,
  missingClosing,
  greetingMismatch,
  fewLinkers,
];

export const ALL_RULE_IDS: readonly string[] = RULES.map((r) => r.id);
export const RULE_CRITERION: Readonly<Record<string, Criterion>> = Object.fromEntries(RULES.map((r) => [r.id, r.criterion]));

/** Run every rule; issues are ordered by position (issues without a span last). */
export function runRules(task: WritingTask, a: Analysis, totalWords: number): WritingIssue[] {
  const ctx: RuleContext = { task, a, lang: a.lang, totalWords, formal: isFormalTask(task) };
  const issues = RULES.flatMap((r) => r.run(ctx));
  return issues.sort((x, y) => (x.span?.[0] ?? Infinity) - (y.span?.[0] ?? Infinity));
}
