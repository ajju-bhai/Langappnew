import type { Course, Exercise, PlacementBank, PlacementItem, Skill } from '../../src/core';
import { buildLevel, ex, lesson, unit, type UnitDraft } from '../../src/core/content/packs/en/builders';

const mcs = (n: number, prefix: string) =>
  Array.from({ length: n }, (_, i) => ex.mc(`${prefix} question ${i + 1}?`, ['right', 'wrong', 'other'], 0));

/** A lesson with 6 gradable exercises plus a grammar note, a speak_word and an essay (never auto-graded). */
export function mixedLesson(title: string, skill: Skill = 'grammar') {
  return lesson({ title, objectives: [`Learn ${title}`], skill }, [
    ex.grammarNote(title, 'A **note**.'),
    ...mcs(4, title),
    ex.cloze('I ___ here.', 'am', ['am', 'is']),
    ex.speakWord('hello'),
    ex.typeAnswer(`Type ${title}`, ['yes']),
    ex.essay({ genre: 'paragraph', register: 'neutral', prompt: 'Write a few lines about your day at school.', minWords: 10, maxWords: 50, paragraphs: [1, 1], planTips: ['t'], modelAnswer: 'I go to school every day.', checklist: ['c'] }),
  ]);
}

const u = (title: string, lessons: number): UnitDraft => unit({ title, description: title, objectives: [title], skills: ['grammar'] }, Array.from({ length: lessons }, (_, i) => mixedLesson(`${title} ${i + 1}`)));

/** A1: units of 3 and 2 lessons; A2: 4 and 2; B1: 1 and 1; B2 is a coming_soon stub. */
export function makeCourse(): Course {
  const id = 'fx-course';
  return {
    id,
    title: 'Fixture course',
    track: 'adult',
    sourceLang: 'any',
    targetLang: 'en',
    levels: [
      buildLevel(id, { code: 'A1', cefr: 'A1', title: 'A1', description: 'd', canDo: ['x'] }, [u('Alpha', 3), u('Beta', 2)]),
      buildLevel(id, { code: 'A2', cefr: 'A2', title: 'A2', description: 'd', canDo: ['x'] }, [u('Gamma', 4), u('Delta', 2)]),
      buildLevel(id, { code: 'B1', cefr: 'B1', title: 'B1', description: 'd', canDo: ['x'] }, [u('Epsilon', 1), u('Zeta', 1)]),
      buildLevel(id, { code: 'B2', cefr: 'B2', title: 'B2', description: 'd', canDo: ['x'], status: 'coming_soon' }, []),
    ],
  };
}

const SKILLS: Skill[] = ['grammar', 'vocabulary', 'reading', 'listening'];

/** Synthetic placement bank: one stage per code with 12 auto-gradable items (mixed skills). */
export function makeBank(codes: string[], track: 'adult' | 'teen' | 'kids' = 'adult', perStage = 12): PlacementBank {
  return {
    id: `fx-bank-${track}`,
    track,
    stages: codes.map((code) => ({
      levelCode: code,
      items: Array.from({ length: perStage }, (_, i): PlacementItem => {
        const exercise = { id: `px.${code}.${i}`, type: 'multiple_choice', prompt: `${code} item ${i}`, options: ['right', 'wrong'], answerIndex: 0 } as Exercise;
        return { id: `p.${code}.${i}`, levelCode: code, skill: SKILLS[i % SKILLS.length]!, exercise };
      }),
    })),
  };
}
