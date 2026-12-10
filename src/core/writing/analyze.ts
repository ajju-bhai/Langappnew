import { getLang, type LangData, type LinkGroup, LINK_GROUPS } from '../lang';
import type { WritingGenre } from '../content/types';

export interface Token {
  text: string;
  lower: string;
  start: number;
  end: number;
}

export interface Sentence {
  text: string;
  start: number;
  end: number;
  tokens: Token[];
  /** True when the sentence ends with . ! or ? (optionally followed by a closing quote/bracket). */
  terminated: boolean;
}

export interface Paragraph {
  text: string;
  start: number;
  end: number;
  sentences: Sentence[];
  words: number;
}

export interface TextStats {
  chars: number;
  words: number;
  sentences: number;
  /** Body paragraphs (greeting, sign-off and title lines excluded). */
  paragraphs: number;
  uniqueWords: number;
  /** Type-token ratio 0..1. */
  ttr: number;
  /** Guiraud's index: types / sqrt(tokens). Length-robust vocabulary diversity (about 6-8 for good essays). */
  guiraud: number;
  avgSentenceLength: number;
  longestSentence: number;
  /** Distinct linking-word groups used. */
  linkerGroups: LinkGroup[];
  readingTimeSec: number;
}

export interface Analysis {
  text: string;
  lang: LangData;
  tokens: Token[];
  /** Body paragraphs. */
  paragraphs: Paragraph[];
  /** Body sentences (flattened). */
  sentences: Sentence[];
  greeting?: Paragraph;
  closing?: Paragraph;
  signature?: Paragraph;
  title?: Paragraph;
  stats: TextStats;
}

const WORD_RE = /[A-Za-z\u00C0-\u024F][A-Za-z\u00C0-\u024F'’-]*/g;
const ABBREV = /\b(?:mr|mrs|ms|dr|prof|st|vs|etc|e\.g|i\.e|a\.m|p\.m)\./gi;

export function tokenizeWords(text: string, offset = 0): Token[] {
  const out: Token[] = [];
  for (const m of text.matchAll(WORD_RE)) {
    const raw = m[0].replace(/[-'’]+$/, '');
    if (!raw) continue;
    out.push({ text: raw, lower: raw.toLowerCase().replace(/’/g, "'"), start: offset + m.index!, end: offset + m.index! + raw.length });
  }
  return out;
}

export function countWords(text: string): number {
  return tokenizeWords(text).length;
}

/** Replace dots that do not end sentences (abbreviations, decimals, initials) with a placeholder of the same length. */
function protectDots(s: string): string {
  return s
    .replace(ABBREV, (m) => m.replace(/\./g, '\u0001'))
    .replace(/(\d)\.(\d)/g, '$1\u0001$2')
    .replace(/\b([A-Z])\.(?=[A-Z]\b)/g, '$1\u0001');
}

function splitSentences(block: string, blockStart: number): Sentence[] {
  const protectedText = protectDots(block);
  const out: Sentence[] = [];
  const re = /[^.!?]+(?:[.!?]+["'’”)\]]*|$)/g;
  for (const m of protectedText.matchAll(re)) {
    const raw = m[0];
    const lead = raw.length - raw.trimStart().length;
    const trimmed = raw.trim();
    if (!/[A-Za-z0-9\u00C0-\u024F]/.test(trimmed)) continue;
    const start = blockStart + m.index! + lead;
    const text = block.slice(m.index! + lead, m.index! + lead + trimmed.length);
    out.push({ text, start, end: start + text.length, tokens: tokenizeWords(text, start), terminated: /[.!?]["'’”)\]]*$/.test(trimmed) });
  }
  return out;
}

interface Block {
  text: string;
  start: number;
  end: number;
}

function splitBlocks(text: string): Block[] {
  const hasBlank = /\n[ \t]*\n/.test(text);
  const sep = hasBlank ? /\n[ \t]*\n\s*/g : /\n+/g;
  const blocks: Block[] = [];
  let last = 0;
  const push = (from: number, to: number) => {
    const raw = text.slice(from, to);
    const lead = raw.length - raw.trimStart().length;
    const t = raw.trim();
    if (t) blocks.push({ text: t, start: from + lead, end: from + lead + t.length });
  };
  for (const m of text.matchAll(sep)) {
    push(last, m.index!);
    last = m.index! + m[0].length;
  }
  push(last, text.length);
  return blocks;
}

function startsWithAny(lower: string, phrases: readonly string[]): boolean {
  return phrases.some((p) => lower === p || lower.startsWith(p + ' ') || lower.startsWith(p + ',') || lower.startsWith(p + '\n') || lower.startsWith(p + '.'));
}

export const LETTER_GENRES: readonly WritingGenre[] = ['email_informal', 'email_formal', 'formal_letter'];

/** Word-boundary count of a linking word or phrase in lower-cased text. */
export function countPhrase(lowerText: string, phrase: string): number {
  const esc = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s+');
  return (lowerText.match(new RegExp(`(?<![A-Za-z'])${esc}(?![A-Za-z'])`, 'g')) ?? []).length;
}

export function linkerGroupsUsed(text: string, lang: LangData): LinkGroup[] {
  const lower = text.toLowerCase();
  return LINK_GROUPS.filter((g) => lang.linkingWords[g].some((w) => countPhrase(lower, w) > 0));
}

export function linkerCount(text: string, lang: LangData): number {
  const lower = text.toLowerCase();
  let n = 0;
  for (const g of LINK_GROUPS) for (const w of lang.linkingWords[g]) n += countPhrase(lower, w);
  return n;
}

/** Break a text into tokens, body paragraphs, sentences and statistics. */
export function analyzeText(text: string, genre: WritingGenre | undefined, langCode: string = 'en'): Analysis {
  const lang = getLang(langCode);
  const blocks = splitBlocks(text);
  const letter = genre !== undefined && LETTER_GENRES.includes(genre);
  let greeting: Paragraph | undefined;
  let closing: Paragraph | undefined;
  let signature: Paragraph | undefined;
  let title: Paragraph | undefined;
  const toPara = (b: Block): Paragraph => {
    const sentences = splitSentences(b.text, b.start);
    return { text: b.text, start: b.start, end: b.end, sentences, words: countWords(b.text) };
  };

  let body = [...blocks];
  if (letter && body.length > 0) {
    const first = body[0]!;
    if (startsWithAny(first.text.toLowerCase(), lang.letters.greeting)) {
      if (countWords(first.text) <= 8) {
        greeting = toPara(first);
        body = body.slice(1);
      } else {
        greeting = toPara({ ...first });
      }
    }
    const closers = [...lang.letters.closingsFormal, ...lang.letters.closingsInformal, 'thanks', 'thank you', 'many thanks', 'bye'];
    const isCloser = (b: Block) => countWords(b.text) <= 8 && startsWithAny(b.text.toLowerCase(), closers);
    const last = body[body.length - 1];
    const prev = body[body.length - 2];
    if (last && isCloser(last)) {
      closing = toPara(last);
      body = body.slice(0, -1);
    } else if (last && prev && countWords(last.text) <= 3 && isCloser(prev)) {
      closing = toPara(prev);
      signature = toPara(last);
      body = body.slice(0, -2);
    }
  } else if (body.length > 1) {
    const first = body[0]!;
    if (countWords(first.text) <= 8 && !/[.!?]["'’”)]*$/.test(first.text)) {
      title = toPara(first);
      body = body.slice(1);
    }
  }
  const paragraphs = body.map(toPara);
  const sentences = paragraphs.flatMap((p) => p.sentences);
  const tokens = paragraphs.flatMap((p) => tokenizeWords(p.text, p.start));
  const words = tokens.length;
  const unique = new Set(tokens.map((t) => t.lower)).size;
  const sentWords = sentences.map((s) => s.tokens.length);
  const stats: TextStats = {
    chars: text.length,
    words,
    sentences: sentences.length,
    paragraphs: paragraphs.length,
    uniqueWords: unique,
    ttr: words === 0 ? 0 : unique / words,
    guiraud: words === 0 ? 0 : unique / Math.sqrt(words),
    avgSentenceLength: sentences.length === 0 ? 0 : words / sentences.length,
    longestSentence: sentWords.length === 0 ? 0 : Math.max(...sentWords),
    linkerGroups: linkerGroupsUsed(paragraphs.map((p) => p.text).join('\n'), lang),
    readingTimeSec: Math.round((words / 200) * 60),
  };
  return { text, lang, tokens, paragraphs, sentences, greeting, closing, signature, title, stats };
}
