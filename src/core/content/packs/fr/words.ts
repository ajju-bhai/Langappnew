import type { ExerciseDraft, GlossaryEntry } from '../../types';
import { ex, lesson, place, unit, type LessonDraft, type UnitDraft } from '../en/builders';
import { take, withImage } from '../en/kids/helpers';
import { enDef, withDef, withIndef, type FrWord, type WordSet } from './data';

/**
 * First-word units built from a word set. Kids learn from pictures and sound only; teens and adults also read,
 * type, hear and say each word with its article (le, la, un, une).
 */

type Track = 'kids' | 'teen' | 'adult';

function chunks<T>(list: readonly T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
  // Avoid a lonely last chunk: fold 1-2 leftover words into the previous one.
  if (out.length > 1 && out[out.length - 1]!.length < 3) {
    const last = out.pop()!;
    out[out.length - 1]!.push(...last);
  }
  return out;
}

const said = (w: FrWord) => (w.g ? withDef(w) : w.fr);

/** Other words of the set for distractors (never the same French or English text). */
function others(set: WordSet, word: FrWord, n: number, seed: number, key: (x: FrWord) => string): string[] {
  const pool = Array.from(new Set(set.words.filter((x) => x !== word && key(x) !== key(word)).map(key)));
  return take(pool, n, seed);
}

function picOthers(set: WordSet, word: FrWord, n: number, seed: number): string[] {
  const pool = set.words.filter((x) => x !== word && x.imageId && x.imageId !== word.imageId).map((x) => x.imageId!);
  return take(Array.from(new Set(pool)), n, seed);
}

// ------------------------------------------------------------------ kids

function kidsChunkLesson(set: WordSet, words: FrWord[], n: number): LessonDraft {
  const pics = words.filter((w) => w.imageId);
  const exs: ExerciseDraft[] = [];
  pics.forEach((w, i) => exs.push(ex.pictureMatch(w.fr, w.imageId!, picOthers(set, w, 2, n + i), (n + i) % 3)));
  pics.forEach((w, i) => exs.push(ex.listenTap(w.fr, w.imageId!, picOthers(set, w, 2, n + i + 3), (n + i + 1) % 3)));
  pics.slice(0, 2).forEach((w) => exs.push(ex.speakWord(w.fr, { display: w.fr, imageId: w.imageId! })));
  return lesson({ title: words.map((w) => w.fr).join(', '), objectives: [`Say ${words.map((w) => w.fr).join(', ')}`, 'Match each word to its picture'], skill: 'vocabulary', words: words.map((w) => w.fr) }, exs);
}

function kidsReviewLesson(set: WordSet, n: number): LessonDraft {
  const pics = set.words.filter((w) => w.imageId);
  const pickWords = take(pics, 6, n);
  const exs: ExerciseDraft[] = pickWords.map((w, i) => ex.listenTap(w.fr, w.imageId!, picOthers(set, w, 2, i + 7), (i + n) % 3));
  pickWords.slice(0, 2).forEach((w, i) => exs.push(withImage(ex.mcAnswer('Which word goes with the picture?', w.fr, others(set, w, 2, i + 2, (x) => x.fr), (i + 1) % 3), w.imageId!)));
  const s = pickWords[pickWords.length - 1]!;
  exs.push(ex.speakWord(s.fr, { display: s.fr, imageId: s.imageId! }));
  return lesson({ title: 'Play it again', objectives: ['Remember the words of this unit'], skill: 'listening', words: pickWords.map((w) => w.fr) }, exs);
}

export function kidsWordUnit(set: WordSet, seed: number): UnitDraft {
  const pics = set.words.filter((w) => w.imageId);
  const lessons = chunks(pics, 4).map((c, i) => kidsChunkLesson(set, c, seed + i));
  lessons.push(kidsReviewLesson(set, seed));
  return unit({ title: set.kidsTitle, description: set.description, objectives: [`Learn ${pics.length} French words`, 'Hear, find and say each word'], skills: ['vocabulary', 'listening', 'speaking'], imageId: set.imageId }, lessons);
}

// ------------------------------------------------------------------ teens and adults

function wordNote(words: FrWord[], adult: boolean): ExerciseDraft {
  const lines = words.map((w) => `- **${said(w)}**: ${enDef(w)}`).join('\n');
  const gendered = words.some((w) => w.g && !w.pl);
  const tip = gendered ? `\n\n${adult ? 'Learn every noun with its article: **le/un** for masculine, **la/une** for feminine, **l\'** before a vowel.' : 'Learn each noun with le or la. It is the only way to know if it is masculine or feminine.'}` : '';
  return ex.grammarNote('New words', `${lines}${tip}`);
}

function proChunkLesson(set: WordSet, words: FrWord[], n: number, adult: boolean, first: boolean): LessonDraft {
  const exs: ExerciseDraft[] = [wordNote(words, adult)];
  // Meet: picture match where there is a picture, otherwise English to French.
  words.forEach((w, i) => {
    if (w.imageId && set.words.filter((x) => x.imageId).length >= 3) exs.push(ex.pictureMatch(w.fr, w.imageId, picOthers(set, w, 2, n + i), (n + i) % 3));
    else exs.push(ex.mcAnswer(`How do you say "${w.en}" in French?`, w.fr, others(set, w, 2, n + i, (x) => x.fr), (n + i) % 3));
  });
  // Understand: French to English.
  words.slice(0, 2).forEach((w, i) => exs.push(ex.mcAnswer(`What does "${said(w)}" mean?`, w.en, others(set, w, 2, n + i + 1, (x) => x.en), (n + i + 2) % 3)));
  // Hear: pick the word you hear.
  words.slice(-2).forEach((w, i) => {
    const opts = others(set, w, 2, n + i + 4, (x) => x.fr);
    exs.push(ex.soundPick(w.fr, place(w.fr, opts, (n + i) % 3).list, 'Which word do you hear?'));
  });
  // Write and say.
  const tw = words[(n + 1) % words.length]!;
  exs.push(ex.typeAnswer(`Write "${enDef(tw)}" in French.`, Array.from(new Set([said(tw), ...(tw.g ? [] : [tw.fr])]))));
  const dw = words[(n + 2) % words.length]!;
  exs.push(ex.dictation(said(dw)));
  const sw = words[n % words.length]!;
  exs.push(ex.speakWord(said(sw), { display: said(sw), translation: enDef(sw), ...(sw.imageId ? { imageId: sw.imageId } : {}), acceptAlso: [sw.fr] }));
  const title = first ? `${set.title}: ${words.slice(0, 3).map((w) => w.fr).join(', ')}` : words.slice(0, 3).map((w) => w.fr).join(', ');
  return lesson({ title, objectives: [`Learn ${words.map((w) => w.fr).join(', ')}`, 'Read, hear, write and say each word'], skill: 'vocabulary', words: words.map((w) => w.fr) }, exs);
}

function proReviewLesson(set: WordSet, n: number, adult: boolean): LessonDraft {
  const ws = take(set.words, 8, n);
  const exs: ExerciseDraft[] = [];
  ws.slice(0, 3).forEach((w, i) => exs.push(ex.soundPick(w.fr, place(w.fr, others(set, w, 2, i + 3, (x) => x.fr), i % 3).list, 'Which word do you hear?')));
  ws.slice(3, 6).forEach((w, i) => exs.push(ex.mcAnswer(`What does "${said(w)}" mean?`, w.en, others(set, w, 2, i + 5, (x) => x.en), (i + 1) % 3)));
  const nouns = set.words.filter((w) => w.g && !w.pl && w.fr !== 'eau');
  if (nouns.length >= 3) {
    take(nouns, 3, n + 1).forEach((w) => {
      const article = withIndef(w).split(' ')[0]!;
      exs.push(ex.cloze(`C'est ___ ${w.fr}.`, article, ['un', 'une'], `It's a ${w.en}.`));
    });
  } else {
    const a = ws[6] ?? ws[0]!;
    const b = ws[7] ?? ws[1]!;
    exs.push(ex.typeAnswer(`Write "${a.en}" in French.`, [a.fr]));
    exs.push(ex.typeAnswer(`Write "${b.en}" in French.`, [b.fr]));
  }
  const dw = ws[ws.length - 1]!;
  exs.push(ex.dictation(said(dw)));
  const sw = ws[0]!;
  exs.push(ex.speakWord(said(sw), { display: said(sw), translation: enDef(sw), acceptAlso: [sw.fr] }));
  return lesson({ title: adult ? 'Review' : 'Quick review', objectives: ['Remember the words of this unit', ...(nouns.length >= 3 ? ['Choose un or une'] : [])], skill: 'vocabulary', words: ws.map((w) => w.fr) }, exs);
}

export function proWordUnit(set: WordSet, seed: number, adult: boolean): UnitDraft {
  const lessons = chunks(set.words, 4).map((c, i) => proChunkLesson(set, c, seed + i, adult, i === 0));
  lessons.push(proReviewLesson(set, seed, adult));
  return unit({ title: set.title, description: set.description, objectives: [`Learn ${set.words.length} words`, 'Hear, read, write and say them'], skills: ['vocabulary', 'listening', 'speaking'], imageId: set.imageId }, lessons);
}

// ------------------------------------------------------------------ glossary

export function glossaryFor(sets: readonly WordSet[]): GlossaryEntry[] {
  const seen = new Set<string>();
  const out: GlossaryEntry[] = [];
  for (const set of sets)
    for (const w of set.words) {
      if (seen.has(w.fr)) continue;
      seen.add(w.fr);
      out.push({
        word: w.fr,
        pos: w.g ? 'noun' : /^(un|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze|douze|treize|quatorze|quinze|seize|dix-sept|dix-huit|dix-neuf|vingt)$/.test(w.fr) ? 'determiner' : set.key === 'colours' ? 'adjective' : set.key === 'days' ? 'noun' : 'phrase',
        meaning: w.en,
        example: w.g ? `C'est ${withIndef(w)}.` : w.fr,
        ...(w.imageId ? { imageId: w.imageId } : {}),
      });
    }
  return out;
}
