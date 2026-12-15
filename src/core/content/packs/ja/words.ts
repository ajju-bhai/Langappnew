import type { ExerciseDraft, GlossaryEntry } from '../../types';
import { ex, lesson, place, unit, type LessonDraft, type UnitDraft } from '../en/builders';
import { take, withImage } from '../en/kids/helpers';
import { MY, type JaWord, type WordSet } from './data';

/**
 * First-word units built from a word set. Kids learn from pictures and sound only; teens and adults also read,
 * type (in kana, romaji or kanji), hear and say each word, and use わたしの (my) with things they own.
 */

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

/** Other words of the set for distractors (never the same Japanese or English text). */
function others(set: WordSet, word: JaWord, n: number, seed: number, key: (x: JaWord) => string): string[] {
  const pool = Array.from(new Set(set.words.filter((x) => x !== word && key(x) !== key(word)).map(key)));
  return take(pool, n, seed);
}

function picOthers(set: WordSet, word: JaWord, n: number, seed: number): string[] {
  const pool = set.words.filter((x) => x !== word && x.imageId && x.imageId !== word.imageId).map((x) => x.imageId!);
  return take(Array.from(new Set(pool)), n, seed);
}

const accepted = (w: JaWord) => Array.from(new Set([w.ja, w.roman, ...(w.kanji ? [w.kanji] : []), ...(w.alt ?? [])]));
const alsoSay = (w: JaWord) => Array.from(new Set([w.roman, ...(w.kanji ? [w.kanji] : []), ...(w.alt ?? [])]));

// ------------------------------------------------------------------ kids

function kidsChunkLesson(set: WordSet, words: JaWord[], n: number): LessonDraft {
  const pics = words.filter((w) => w.imageId);
  const exs: ExerciseDraft[] = [];
  pics.forEach((w, i) => exs.push(ex.pictureMatch(w.ja, w.imageId!, picOthers(set, w, 2, n + i), (n + i) % 3)));
  pics.forEach((w, i) => exs.push(ex.listenTap(w.ja, w.imageId!, picOthers(set, w, 2, n + i + 3), (n + i + 1) % 3)));
  pics.slice(0, 2).forEach((w) => exs.push(ex.speakWord(w.ja, { display: w.ja, imageId: w.imageId!, acceptAlso: alsoSay(w) })));
  return lesson({ title: words.map((w) => w.ja).join(', '), objectives: [`Say ${words.map((w) => w.ja).join(', ')}`, 'Match each word to its picture'], skill: 'vocabulary', words: words.map((w) => w.ja) }, exs);
}

function kidsReviewLesson(set: WordSet, n: number): LessonDraft {
  const pics = set.words.filter((w) => w.imageId);
  const pickWords = take(pics, 6, n);
  const exs: ExerciseDraft[] = pickWords.map((w, i) => ex.listenTap(w.ja, w.imageId!, picOthers(set, w, 2, i + 7), (i + n) % 3));
  pickWords.slice(0, 2).forEach((w, i) => exs.push(withImage(ex.mcAnswer('Which word goes with the picture?', w.ja, others(set, w, 2, i + 2, (x) => x.ja), (i + 1) % 3), w.imageId!)));
  const s = pickWords[pickWords.length - 1]!;
  exs.push(ex.speakWord(s.ja, { display: s.ja, imageId: s.imageId!, acceptAlso: alsoSay(s) }));
  return lesson({ title: 'Play it again', objectives: ['Remember the words of this unit'], skill: 'listening', words: pickWords.map((w) => w.ja) }, exs);
}

export function kidsWordUnit(set: WordSet, seed: number): UnitDraft {
  const pics = set.words.filter((w) => w.imageId);
  const lessons = chunks(pics, 4).map((c, i) => kidsChunkLesson(set, c, seed + i));
  lessons.push(kidsReviewLesson(set, seed));
  return unit({ title: set.kidsTitle, description: set.description, objectives: [`Learn ${pics.length} Japanese words`, 'Hear, find and say each word'], skills: ['vocabulary', 'listening', 'speaking'], imageId: set.imageId }, lessons);
}

// ------------------------------------------------------------------ teens and adults

function wordNote(words: JaWord[], adult: boolean): ExerciseDraft {
  const lines = words.map((w) => `- **${w.ja}** (${w.roman}): ${w.en}`).join('\n');
  const owned = words.some((w) => w.n);
  const tip = owned ? `\n\n${adult ? 'Japanese has no words for "a" or "the", and nouns have no plural. "My" is **わたしの** (watashi no) for every noun: **これは わたしの ほんです。** This is my book. **です** (desu) at the end works like "is", politely.' : 'Say **わたしの** (my) before a word: **わたしの いぬ**, my dog. **これは わたしの いぬです。** This is my dog.'}` : '';
  return ex.grammarNote('New words', `${lines}${tip}`);
}

function proChunkLesson(set: WordSet, words: JaWord[], n: number, adult: boolean, first: boolean): LessonDraft {
  const exs: ExerciseDraft[] = [wordNote(words, adult)];
  // Meet: picture match where there is a picture, otherwise English to Japanese.
  words.forEach((w, i) => {
    if (w.imageId && set.words.filter((x) => x.imageId).length >= 3) exs.push(ex.pictureMatch(w.ja, w.imageId, picOthers(set, w, 2, n + i), (n + i) % 3));
    else exs.push(ex.mcAnswer(`How do you say "${w.en}" in Japanese?`, w.ja, others(set, w, 2, n + i, (x) => x.ja), (n + i) % 3));
  });
  // Understand: Japanese to English.
  words.slice(0, 2).forEach((w, i) => exs.push(ex.mcAnswer(`What does "${w.ja}" mean?`, w.en, others(set, w, 2, n + i + 1, (x) => x.en), (n + i + 2) % 3)));
  // Hear: pick the word you hear.
  words.slice(-2).forEach((w, i) => {
    const opts = others(set, w, 2, n + i + 4, (x) => x.ja);
    exs.push(ex.soundPick(w.ja, place(w.ja, opts, (n + i) % 3).list, 'Which word do you hear?'));
  });
  // Write and say.
  const tw = words[(n + 1) % words.length]!;
  exs.push(ex.typeAnswer(`Write "${tw.en}" in Japanese (kana, romaji or kanji).`, accepted(tw)));
  const dw = words[(n + 2) % words.length]!;
  exs.push(ex.dictation(dw.ja, accepted(dw)));
  const sw = words[n % words.length]!;
  exs.push(ex.speakWord(sw.ja, { display: sw.ja, translation: sw.en, ...(sw.imageId ? { imageId: sw.imageId } : {}), acceptAlso: alsoSay(sw) }));
  const title = first ? `${set.title}: ${words.slice(0, 3).map((w) => w.ja).join(', ')}` : words.slice(0, 3).map((w) => w.ja).join(', ');
  return lesson({ title, objectives: [`Learn ${words.map((w) => w.ja).join(', ')}`, 'Read, hear, write and say each word'], skill: 'vocabulary', words: words.map((w) => w.ja) }, exs);
}

function proReviewLesson(set: WordSet, n: number, adult: boolean): LessonDraft {
  const ws = take(set.words, 8, n);
  const exs: ExerciseDraft[] = [];
  ws.slice(0, 3).forEach((w, i) => exs.push(ex.soundPick(w.ja, place(w.ja, others(set, w, 2, i + 3, (x) => x.ja), i % 3).list, 'Which word do you hear?')));
  ws.slice(3, 6).forEach((w, i) => exs.push(ex.mcAnswer(`What does "${w.ja}" mean?`, w.en, others(set, w, 2, i + 5, (x) => x.en), (i + 1) % 3)));
  const nouns = set.words.filter((w) => w.n);
  if (nouns.length >= 3) {
    take(nouns, 3, n + 1).forEach((w, i) => exs.push(ex.cloze(`これは ${MY} ___ です。`, w.ja, place(w.ja, others(set, w, 2, i + 9, (x) => x.ja), i % 3).list, `This is my ${w.en}.`)));
  } else {
    const a = ws[6] ?? ws[0]!;
    const b = ws[7] ?? ws[1]!;
    exs.push(ex.typeAnswer(`Write "${a.en}" in Japanese.`, accepted(a)));
    exs.push(ex.typeAnswer(`Write "${b.en}" in Japanese.`, accepted(b)));
  }
  const dw = ws[ws.length - 1]!;
  exs.push(ex.dictation(dw.ja, accepted(dw)));
  const sw = ws[0]!;
  exs.push(ex.speakWord(sw.ja, { display: sw.ja, translation: sw.en, acceptAlso: alsoSay(sw) }));
  return lesson({ title: adult ? 'Review' : 'Quick review', objectives: ['Remember the words of this unit', ...(nouns.length >= 3 ? ['Say what is yours with わたしの'] : [])], skill: 'vocabulary', words: ws.map((w) => w.ja) }, exs);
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
      if (seen.has(w.ja)) continue;
      seen.add(w.ja);
      const noun = w.n || (w.imageId && set.key !== 'colours' && set.key !== 'numbers');
      out.push({
        word: w.ja,
        pos: noun ? 'noun' : set.key === 'numbers' || set.key === 'numbers2' ? 'determiner' : set.key === 'colours' ? 'adjective' : set.key === 'days' ? 'noun' : 'phrase',
        meaning: `${w.en} (${w.roman})`,
        example: w.n ? `これは ${MY} ${w.ja}です。` : w.ja,
        ...(w.imageId ? { imageId: w.imageId } : {}),
      });
    }
  return out;
}
