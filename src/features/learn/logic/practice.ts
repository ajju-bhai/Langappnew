/** Practice hub lists: speaking, listening, writing tasks and the review card view. Pure TS. */
import type { Course, GlossaryEntry, Lesson, Level, Unit } from '../../../core/content/types';
import { glossaryEntry, isPlayableUnit } from '../../../core/content/query';
import { unlockedFlags, type Progress, type UnlockOptions } from '../../../core/engine';

export type PracticeKind = 'speaking' | 'listening';

export interface PracticeItem {
  lesson: Lesson;
  unit: Unit;
  level: Level;
  unlocked: boolean;
  done: boolean;
  /** 0..1 best accuracy when done. */
  score?: number;
}

const isSpeaking = (l: Lesson): boolean => l.skill === 'speaking' || l.kind === 'speak' || l.exercises.some((e) => e.type === 'speak_word' || e.type === 'speak_sentence' || e.type === 'conversation_scenario');
const isListening = (l: Lesson): boolean => l.skill === 'listening' || l.kind === 'listen' || l.exercises.some((e) => e.type === 'listening_comprehension' || e.type === 'dictation');

/** Lessons of one practice kind. Open and unfinished first, then finished, then ones that build on earlier units. Course order within each group. */
export function practiceLessons(course: Course, progress: Progress, kind: PracticeKind, opts: UnlockOptions = {}): PracticeItem[] {
  const flags = unlockedFlags(course, progress, opts);
  const match = kind === 'speaking' ? isSpeaking : isListening;
  const items: PracticeItem[] = [];
  let flat = 0;
  for (const level of course.levels) {
    for (const unit of level.units) {
      const idx = flat++;
      if (!isPlayableUnit(level, unit)) continue;
      for (const lesson of unit.lessons) {
        if (!match(lesson)) continue;
        const rec = progress.completedLessons[lesson.id];
        items.push({ lesson, unit, level, unlocked: !!flags[idx], done: !!rec, score: rec?.accuracy });
      }
    }
  }
  const rank = (i: PracticeItem): number => (i.unlocked && !i.done ? 0 : i.unlocked ? 1 : 2);
  return items
    .map((x, i) => ({ x, i }))
    .sort((a, b) => rank(a.x) - rank(b.x) || a.i - b.i)
    .map((e) => e.x);
}

export interface WritingTaskItem {
  exerciseId: string;
  kind: 'guided_writing' | 'essay';
  /** Lesson title. */
  title: string;
  unitTitle: string;
  levelCode: string;
  prompt: string;
  genre?: string;
  minWords: number;
  maxWords: number;
  /** 0..100 */
  lastScore?: number;
  hasDraft: boolean;
  unlocked: boolean;
}

/** Writing tasks across the course. Tasks with a saved draft come first, then new ones, then finished ones. */
export function writingTasks(course: Course, progress: Progress, opts: UnlockOptions = {}): WritingTaskItem[] {
  const flags = unlockedFlags(course, progress, opts);
  const out: WritingTaskItem[] = [];
  let flat = 0;
  for (const level of course.levels) {
    for (const unit of level.units) {
      const idx = flat++;
      if (!isPlayableUnit(level, unit)) continue;
      for (const lesson of unit.lessons) {
        for (const ex of lesson.exercises) {
          if (ex.type !== 'guided_writing' && ex.type !== 'essay') continue;
          const rec = progress.writing[ex.id];
          out.push({
            exerciseId: ex.id,
            kind: ex.type,
            title: lesson.title,
            unitTitle: unit.title,
            levelCode: level.code,
            prompt: ex.prompt,
            genre: ex.type === 'essay' ? ex.genre : undefined,
            minWords: ex.minWords,
            maxWords: ex.maxWords,
            lastScore: rec?.lastScore,
            hasDraft: !!rec?.draft && rec.draft.trim().length > 0 && rec.submittedAt === undefined,
            unlocked: !!flags[idx],
          });
        }
      }
    }
  }
  const rank = (t: WritingTaskItem): number => (t.hasDraft ? 0 : t.lastScore === undefined ? 1 : 2);
  return out
    .map((x, i) => ({ x, i }))
    .sort((a, b) => rank(a.x) - rank(b.x) || a.i - b.i)
    .map((e) => e.x);
}

export function genreLabel(genre: string | undefined): string {
  if (!genre) return '';
  const words = genre.replace(/_/g, ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export interface ReviewCardView {
  word: string;
  meaning?: string;
  example?: string;
  pos?: string;
  ipa?: string;
  synonyms?: string[];
}

/** What the back of a review card shows. Cards without a glossary entry fall back to the lesson that introduced the word. */
export function reviewCardView(course: Course | undefined, cardId: string): ReviewCardView {
  if (!course) return { word: cardId };
  const g: GlossaryEntry | undefined = glossaryEntry(course, cardId);
  if (g) return { word: g.word, meaning: g.meaning, example: g.example, pos: g.pos, ipa: g.ipa, synonyms: g.synonyms };
  return { word: cardId };
}
