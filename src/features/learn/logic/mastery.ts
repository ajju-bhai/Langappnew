/** Skills strip model. Pure TS. */
import type { Course, Skill } from '../../../core/content/types';
import { isPlayableUnit } from '../../../core/content/query';
import type { IconKey } from './icons';

export interface SkillChip {
  skill: Skill;
  label: string;
  icon: IconKey;
  /** 0..100 */
  pct: number;
  band: 'new' | 'building' | 'solid' | 'strong';
}

export const SKILL_LABEL: Record<Skill, string> = {
  phonics: 'Sounds',
  vocabulary: 'Vocabulary',
  grammar: 'Grammar',
  listening: 'Listening',
  speaking: 'Speaking',
  reading: 'Reading',
  writing: 'Writing',
};

export const SKILL_ICON: Record<Skill, IconKey> = {
  phonics: 'phonics',
  vocabulary: 'vocabulary',
  grammar: 'grammar',
  listening: 'listening',
  speaking: 'speaking',
  reading: 'reading',
  writing: 'writing',
};

const STRIP_ORDER: Skill[] = ['vocabulary', 'grammar', 'listening', 'speaking', 'reading', 'writing', 'phonics'];

export function masteryBand(pct: number): SkillChip['band'] {
  if (pct >= 85) return 'strong';
  if (pct >= 60) return 'solid';
  if (pct > 0) return 'building';
  return 'new';
}

export const BAND_LABEL: Record<SkillChip['band'], string> = { new: 'Not started', building: 'Building', solid: 'Solid', strong: 'Strong' };

/**
 * 6 or 7 skills for the strip: the six skills teens and adults practise, plus phonics when the course has phonics lessons.
 * Percentages come from the `skillMastery` selector (0..100).
 */
export function skillStrip(course: Course | undefined, mastery: Record<Skill, number> | null): SkillChip[] {
  const present = new Set<Skill>();
  if (course) {
    for (const level of course.levels) for (const unit of level.units) if (isPlayableUnit(level, unit)) for (const l of unit.lessons) present.add(l.skill);
  }
  return STRIP_ORDER.filter((s) => s !== 'phonics' || present.has('phonics')).map((skill) => {
    const pct = Math.max(0, Math.min(100, Math.round(mastery?.[skill] ?? 0)));
    return { skill, label: SKILL_LABEL[skill], icon: SKILL_ICON[skill], pct, band: masteryBand(pct) };
  });
}

/** The weakest skill that has been started, for a gentle "work on this" hint. */
export function weakestSkill(chips: readonly SkillChip[]): SkillChip | undefined {
  const started = chips.filter((c) => c.pct > 0);
  return started.length < 2 ? undefined : [...started].sort((a, b) => a.pct - b.pct)[0];
}
