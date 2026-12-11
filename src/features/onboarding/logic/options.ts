/** Pure data for the onboarding screens (no React). */
import type { AgeTrack, GoalTag } from '../../../core/content/types';
import type { AgeBand, Parental } from '../../../core/engine/progress';
import { isEmojiSupported } from '../../../core/media/emoji';

export interface WhoOption {
  track: AgeTrack;
  ageBand: AgeBand;
  title: string;
  range: string;
  blurb: string;
  glyph: string;
}

/**
 * `AgeBand` in core is '4-8' | '9-15' | '16+'. The three bands are used as labels for the three tracks only;
 * nothing reads the numbers, so the screens say 4-10 / 11-17 / 18+ and store the nearest core value.
 */
export const WHO_OPTIONS: readonly WhoOption[] = [
  { track: 'kids', ageBand: '4-8', title: 'Kids', range: 'Ages 4 to 10', blurb: 'Pictures, sounds and games. A grown-up sets it up.', glyph: '🐣' },
  { track: 'teen', ageBand: '9-15', title: 'Young learner', range: 'Ages 11 to 17', blurb: 'Grammar, vocabulary and writing for school and beyond.', glyph: '🎧' },
  { track: 'adult', ageBand: '16+', title: 'Adult', range: 'Ages 18 and up', blurb: 'Practical English for work, travel and everyday life.', glyph: '🧭' },
];

export const GOAL_OPTIONS: ReadonlyArray<{ id: GoalTag; label: string; adultHint: string; teenHint: string }> = [
  { id: 'everyday', label: 'Everyday life', adultHint: 'Chatting, shopping, getting things done', teenHint: 'Talking with friends, games and the internet' },
  { id: 'work', label: 'Work', adultHint: 'Emails, meetings and phone calls', teenHint: 'Jobs, interviews and future plans' },
  { id: 'travel', label: 'Travel', adultHint: 'Hotels, airports, directions and food', teenHint: 'Trips, holidays and meeting new people' },
  { id: 'exam', label: 'Exams', adultHint: 'Grammar, reading and writing practice', teenHint: 'School tests and certificates' },
];

export const MINUTE_OPTIONS: ReadonlyArray<{ minutes: number; label: string; hint: string }> = [
  { minutes: 5, label: '5 min', hint: 'A light start' },
  { minutes: 10, label: '10 min', hint: 'Most people pick this' },
  { minutes: 15, label: '15 min', hint: 'Steady progress' },
  { minutes: 20, label: '20 min', hint: 'Serious practice' },
];

export const DEFAULT_MINUTES = 10;

export interface AvatarChoice {
  glyph: string;
  label: string;
  tint: 'sun' | 'sky' | 'grass' | 'berry' | 'rose' | 'violet' | 'teal' | 'amber';
}

/** Emoji avatars, all Unicode 11 or older so old Android phones draw them. */
export const KIDS_AVATARS: readonly AvatarChoice[] = [
  { glyph: '🦊', label: 'Fox', tint: 'sun' },
  { glyph: '🐼', label: 'Panda', tint: 'sky' },
  { glyph: '🐯', label: 'Tiger', tint: 'amber' },
  { glyph: '🦁', label: 'Lion', tint: 'amber' },
  { glyph: '🐸', label: 'Frog', tint: 'grass' },
  { glyph: '🐙', label: 'Octopus', tint: 'berry' },
  { glyph: '🦉', label: 'Owl', tint: 'violet' },
  { glyph: '🐢', label: 'Turtle', tint: 'teal' },
  { glyph: '🐵', label: 'Monkey', tint: 'sun' },
  { glyph: '🦄', label: 'Unicorn', tint: 'rose' },
  { glyph: '🐻', label: 'Bear', tint: 'sun' },
  { glyph: '🐰', label: 'Rabbit', tint: 'rose' },
];
export const PRO_AVATARS: readonly AvatarChoice[] = [
  { glyph: '🌿', label: 'Leaf', tint: 'grass' },
  { glyph: '⭐', label: 'Star', tint: 'amber' },
  { glyph: '🚀', label: 'Rocket', tint: 'sky' },
  { glyph: '🎧', label: 'Headphones', tint: 'violet' },
  { glyph: '🎸', label: 'Guitar', tint: 'rose' },
  { glyph: '🌊', label: 'Wave', tint: 'sky' },
  { glyph: '☕', label: 'Coffee', tint: 'sun' },
  { glyph: '🦋', label: 'Butterfly', tint: 'berry' },
  { glyph: '🔥', label: 'Flame', tint: 'sun' },
  { glyph: '🌙', label: 'Moon', tint: 'violet' },
  { glyph: '📚', label: 'Books', tint: 'teal' },
  { glyph: '🎨', label: 'Palette', tint: 'rose' },
];

export function avatarChoices(track: AgeTrack): readonly AvatarChoice[] {
  return (track === 'kids' ? KIDS_AVATARS : PRO_AVATARS).filter((a) => isEmojiSupported(a.glyph));
}

export const MAX_NAME_LENGTH = 24;

/** Trim and collapse inner spaces. Returns '' when there is nothing usable. */
export function cleanName(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ').slice(0, MAX_NAME_LENGTH);
}

/** Parental defaults offered during onboarding (a grown-up changes them behind the gate). */
export function onboardingParentalDefaults(): Parental {
  return { allowSkip: false, allowFreeBrowse: false, dailyLimitMinutes: null, speakingEnabled: true };
}

/** Where a learner lands after onboarding or placement. */
export function homeHref(track: AgeTrack): '/kids' | '/learn' {
  return track === 'kids' ? '/kids' : '/learn';
}
