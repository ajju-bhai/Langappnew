/**
 * WordTrail design tokens. PURE TypeScript (no React Native imports) so it can be unit tested with node:test.
 * This is the only file in the app allowed to contain raw colour literals.
 */

export type Track = 'kids' | 'teen' | 'adult';
export type Scheme = 'light' | 'dark';
export type Variant = 'kids' | 'pro';

/* ------------------------------------------------------------------ primitives */

export const violet = {
  50: '#F5F3FF',
  100: '#EDE9FE',
  200: '#DDD6FE',
  300: '#C4B5FD',
  400: '#A78BFA',
  500: '#8B5CF6',
  600: '#7C3AED',
  700: '#6D28D9',
  800: '#5B21B6',
  900: '#4C1D95',
} as const;

export const teal = {
  50: '#F0FDFA',
  100: '#CCFBF1',
  300: '#5EEAD4',
  400: '#2DD4BF',
  600: '#0D9488',
  700: '#0F766E',
  800: '#115E59',
  900: '#134E4A',
} as const;

export const neutral = {
  0: '#FFFFFF',
  25: '#FBFAFE',
  50: '#F6F5FA',
  100: '#EEEDF5',
  200: '#E2E0EC',
  300: '#CBC8DA',
  400: '#A19DB5',
  /** Added for 3:1 UI borders on light surfaces. */
  450: '#8A86A0',
  500: '#757189',
  600: '#57536A',
  700: '#3D3A4F',
  /** Added for 3:1 UI borders on dark surfaces. */
  750: '#6B6788',
  800: '#26243A',
  900: '#17152A',
  950: '#0E0D1A',
} as const;

export const kidsPalette = {
  sun: '#F97316',
  sunPressed: '#C2410C',
  sunContainer: '#FFEDD5',
  sunContainerDark: '#3A2412',
  sunOnContainer: '#7C2D12',
  sunOnContainerDark: '#FED7AA',
  sky: '#38BDF8',
  grass: '#22C55E',
  berry: '#A855F7',
  berry400: '#C084FC',
  berry700: '#7E22CE',
  cream: '#FFF7ED',
  bgDark: '#1E1A2E',
  surfaceDark: '#2A2540',
  surfaceAltDark: '#353052',
  borderLight: '#FED7AA',
  borderDark: '#4A4370',
} as const;

export const status = {
  // Light inks are one step darker than usual so they stay 4.5:1 on the tinted, colourful page backgrounds.
  success: { light: '#166534', dark: '#4ADE80' },
  warning: { light: '#92400E', dark: '#FBBF24' },
  danger: { light: '#B91C1C', dark: '#F87171' },
  info: { light: '#1D4ED8', dark: '#60A5FA' },
} as const;

export const amber = '#F59E0B';

const statusContainers = {
  light: {
    success: { bg: '#DCFCE7', on: '#14532D' },
    warning: { bg: '#FEF3C7', on: '#78350F' },
    danger: { bg: '#FEE2E2', on: '#7F1D1D' },
    info: { bg: '#DBEAFE', on: '#1E3A8A' },
  },
  dark: {
    success: { bg: '#0F2E1B', on: '#BBF7D0' },
    warning: { bg: '#33260A', on: '#FDE68A' },
    danger: { bg: '#3B1414', on: '#FECACA' },
    info: { bg: '#14233F', on: '#BFDBFE' },
  },
} as const;

/** Tints used by emoji picture tiles. Each is {light tile bg, dark tile bg}. */
export const pictureTints = {
  violet: { light: '#EDE9FE', dark: '#2A1F4D' },
  teal: { light: '#CCFBF1', dark: '#0F2E2C' },
  sun: { light: '#FFEDD5', dark: '#3A2412' },
  sky: { light: '#E0F2FE', dark: '#0C2A3D' },
  grass: { light: '#DCFCE7', dark: '#0F2E1B' },
  berry: { light: '#F3E8FF', dark: '#2E1A47' },
  rose: { light: '#FFE4E6', dark: '#3B1420' },
  amber: { light: '#FEF3C7', dark: '#33260A' },
  neutral: { light: '#EEEDF3', dark: '#25243A' },
} as const;
export type PictureTint = keyof typeof pictureTints;

/* ------------------------------------------------------------------ pro (teen + adult) accents */

export type SkillKey = 'phonics' | 'vocabulary' | 'grammar' | 'listening' | 'speaking' | 'reading' | 'writing';

/** One colour family per skill so tiles, icons and bars read at a glance. `fg` is >= 4.5:1 on `container` and >= 3:1 on surface. */
export interface SkillColor {
  fg: string;
  container: string;
}

export const skillPalette: Record<SkillKey, Record<Scheme, SkillColor>> = {
  vocabulary: { light: { fg: '#1D4ED8', container: '#DBEAFE' }, dark: { fg: '#93C5FD', container: '#14233F' } },
  grammar: { light: { fg: violet[700], container: violet[100] }, dark: { fg: violet[300], container: '#2A1F4D' } },
  listening: { light: { fg: teal[700], container: teal[100] }, dark: { fg: teal[300], container: '#0F2E2C' } },
  speaking: { light: { fg: '#C2410C', container: '#FFEDD5' }, dark: { fg: '#FDBA74', container: '#3A2412' } },
  reading: { light: { fg: '#15803D', container: '#DCFCE7' }, dark: { fg: '#86EFAC', container: '#0F2E1B' } },
  writing: { light: { fg: '#BE185D', container: '#FCE7F3' }, dark: { fg: '#F9A8D4', container: '#3B1430' } },
  phonics: { light: { fg: '#B45309', container: '#FEF3C7' }, dark: { fg: '#FCD34D', container: '#33260A' } },
};

/** Hero banner gradient (top-left to bottom-right) and the ink that sits on it. White text is >= 4.5:1 on every stop. */
export interface HeroGradient {
  stops: readonly [string, string, string];
  /** Main text and icons on the hero. */
  on: string;
  /** Secondary text on the hero (already blended so it is a solid colour). */
  onMuted: string;
  /** Translucent panel laid over the hero (glass card, pills). */
  glass: string;
  glassBorder: string;
}

export const heroGradients: Record<Track, Record<Scheme, HeroGradient>> = {
  // Adults: the track's own violet into magenta and a deep sunset orange.
  adult: {
    light: { stops: ['#6D28D9', '#A21CAF', '#C2410C'], on: neutral[0], onMuted: '#FFF5FA', glass: 'rgba(255,255,255,0.16)', glassBorder: 'rgba(255,255,255,0.28)' },
    dark: { stops: ['#5B21B6', '#86198F', '#9A3412'], on: neutral[0], onMuted: '#FBE4F4', glass: 'rgba(255,255,255,0.12)', glassBorder: 'rgba(255,255,255,0.22)' },
  },
  // Young learners: the track's own teal into bright blue and violet.
  teen: {
    light: { stops: ['#0F766E', '#1D4ED8', '#6D28D9'], on: neutral[0], onMuted: '#ECFEFF', glass: 'rgba(255,255,255,0.16)', glassBorder: 'rgba(255,255,255,0.28)' },
    dark: { stops: ['#0F766E', '#1E40AF', '#5B21B6'], on: neutral[0], onMuted: '#E0F7FA', glass: 'rgba(255,255,255,0.12)', glassBorder: 'rgba(255,255,255,0.22)' },
  },
  // Kids: a warm sunset (orange, pink, purple) for the map greeting, Sounds and Rewards headers.
  kids: {
    light: { stops: [kidsPalette.sunPressed, '#BE185D', kidsPalette.berry700], on: neutral[0], onMuted: '#FFF1E6', glass: 'rgba(255,255,255,0.18)', glassBorder: 'rgba(255,255,255,0.32)' },
    dark: { stops: [kidsPalette.sunPressed, '#BE185D', kidsPalette.berry700], on: neutral[0], onMuted: '#FFF1E6', glass: 'rgba(255,255,255,0.16)', glassBorder: 'rgba(255,255,255,0.28)' },
  },
};

/**
 * French learners get their own, more colourful heroes: blue to violet to raspberry for teens and adults, and blue to
 * magenta to orange for kids. White ink and muted ink stay >= 4.5:1 on every stop.
 */
export const frenchHeroGradients: Record<Track, Record<Scheme, HeroGradient>> = {
  adult: {
    light: { stops: ['#1E3A8A', '#5B21B6', '#BE123C'], on: neutral[0], onMuted: '#FCE7F3', glass: 'rgba(255,255,255,0.14)', glassBorder: 'rgba(255,255,255,0.26)' },
    dark: { stops: ['#172554', '#3B0764', '#881337'], on: neutral[0], onMuted: '#F5D0FE', glass: 'rgba(255,255,255,0.10)', glassBorder: 'rgba(255,255,255,0.20)' },
  },
  teen: {
    light: { stops: ['#1D4ED8', '#7C3AED', '#BE185D'], on: neutral[0], onMuted: '#FDF2F8', glass: 'rgba(255,255,255,0.16)', glassBorder: 'rgba(255,255,255,0.28)' },
    dark: { stops: ['#1E3A8A', '#5B21B6', '#9D174D'], on: neutral[0], onMuted: '#FBCFE8', glass: 'rgba(255,255,255,0.12)', glassBorder: 'rgba(255,255,255,0.22)' },
  },
  kids: {
    light: { stops: ['#1D4ED8', '#A21CAF', '#C2410C'], on: neutral[0], onMuted: '#FFF7ED', glass: 'rgba(255,255,255,0.18)', glassBorder: 'rgba(255,255,255,0.32)' },
    dark: { stops: ['#1D4ED8', '#A21CAF', '#C2410C'], on: neutral[0], onMuted: '#FFF7ED', glass: 'rgba(255,255,255,0.16)', glassBorder: 'rgba(255,255,255,0.28)' },
  },
};

/**
 * Hindi learners get warm, festive heroes: saffron to magenta to peacock blue-green. White ink and muted ink stay
 * >= 4.5:1 on every stop.
 */
export const hindiHeroGradients: Record<Track, Record<Scheme, HeroGradient>> = {
  adult: {
    light: { stops: ['#9A3412', '#9D174D', '#155E75'], on: neutral[0], onMuted: '#FFEDD5', glass: 'rgba(255,255,255,0.14)', glassBorder: 'rgba(255,255,255,0.26)' },
    dark: { stops: ['#7C2D12', '#831843', '#164E63'], on: neutral[0], onMuted: '#FED7AA', glass: 'rgba(255,255,255,0.10)', glassBorder: 'rgba(255,255,255,0.20)' },
  },
  teen: {
    light: { stops: ['#C2410C', '#BE185D', '#0E7490'], on: neutral[0], onMuted: '#FFF7ED', glass: 'rgba(255,255,255,0.16)', glassBorder: 'rgba(255,255,255,0.28)' },
    dark: { stops: ['#9A3412', '#9D174D', '#155E75'], on: neutral[0], onMuted: '#FFEDD5', glass: 'rgba(255,255,255,0.12)', glassBorder: 'rgba(255,255,255,0.22)' },
  },
  kids: {
    light: { stops: ['#C2410C', '#A21CAF', '#0F766E'], on: neutral[0], onMuted: '#FFF7ED', glass: 'rgba(255,255,255,0.18)', glassBorder: 'rgba(255,255,255,0.32)' },
    dark: { stops: ['#C2410C', '#A21CAF', '#0F766E'], on: neutral[0], onMuted: '#FFF7ED', glass: 'rgba(255,255,255,0.16)', glassBorder: 'rgba(255,255,255,0.28)' },
  },
};

/**
 * Tamil learners get silk-sari heroes: temple red to plum to deep green. White ink and muted ink stay >= 4.5:1 on
 * every stop.
 */
export const tamilHeroGradients: Record<Track, Record<Scheme, HeroGradient>> = {
  adult: {
    light: { stops: ['#991B1B', '#701A75', '#065F46'], on: neutral[0], onMuted: '#FFE4E6', glass: 'rgba(255,255,255,0.14)', glassBorder: 'rgba(255,255,255,0.26)' },
    dark: { stops: ['#7F1D1D', '#4A044E', '#064E3B'], on: neutral[0], onMuted: '#FECDD3', glass: 'rgba(255,255,255,0.10)', glassBorder: 'rgba(255,255,255,0.20)' },
  },
  teen: {
    light: { stops: ['#B91C1C', '#86198F', '#047857'], on: neutral[0], onMuted: '#FFF1F2', glass: 'rgba(255,255,255,0.16)', glassBorder: 'rgba(255,255,255,0.28)' },
    dark: { stops: ['#991B1B', '#701A75', '#065F46'], on: neutral[0], onMuted: '#FFE4E6', glass: 'rgba(255,255,255,0.12)', glassBorder: 'rgba(255,255,255,0.22)' },
  },
  kids: {
    light: { stops: ['#B91C1C', '#7E22CE', '#047857'], on: neutral[0], onMuted: '#FFF1F2', glass: 'rgba(255,255,255,0.18)', glassBorder: 'rgba(255,255,255,0.32)' },
    dark: { stops: ['#B91C1C', '#7E22CE', '#047857'], on: neutral[0], onMuted: '#FFF1F2', glass: 'rgba(255,255,255,0.16)', glassBorder: 'rgba(255,255,255,0.28)' },
  },
};

/**
 * German learners get bold heroes after the flag: deep slate or indigo to red to dark gold. White ink and muted ink
 * stay >= 4.5:1 on every stop.
 */
export const germanHeroGradients: Record<Track, Record<Scheme, HeroGradient>> = {
  adult: {
    light: { stops: ['#1F2937', '#991B1B', '#92400E'], on: neutral[0], onMuted: '#FEF3C7', glass: 'rgba(255,255,255,0.14)', glassBorder: 'rgba(255,255,255,0.26)' },
    dark: { stops: ['#111827', '#7F1D1D', '#78350F'], on: neutral[0], onMuted: '#FDE68A', glass: 'rgba(255,255,255,0.10)', glassBorder: 'rgba(255,255,255,0.20)' },
  },
  teen: {
    light: { stops: ['#312E81', '#B91C1C', '#A16207'], on: neutral[0], onMuted: '#FFFBEB', glass: 'rgba(255,255,255,0.16)', glassBorder: 'rgba(255,255,255,0.28)' },
    dark: { stops: ['#1E1B4B', '#991B1B', '#854D0E'], on: neutral[0], onMuted: '#FEF3C7', glass: 'rgba(255,255,255,0.12)', glassBorder: 'rgba(255,255,255,0.22)' },
  },
  kids: {
    light: { stops: ['#3730A3', '#C2410C', '#A16207'], on: neutral[0], onMuted: '#FFFBEB', glass: 'rgba(255,255,255,0.18)', glassBorder: 'rgba(255,255,255,0.32)' },
    dark: { stops: ['#3730A3', '#C2410C', '#A16207'], on: neutral[0], onMuted: '#FFFBEB', glass: 'rgba(255,255,255,0.16)', glassBorder: 'rgba(255,255,255,0.28)' },
  },
};

/**
 * Japanese learners get heroes after indigo cloth and cherry blossom: deep indigo blue to crimson to plum. White ink
 * and muted ink stay >= 4.5:1 on every stop.
 */
export const japaneseHeroGradients: Record<Track, Record<Scheme, HeroGradient>> = {
  adult: {
    light: { stops: ['#0C4A6E', '#9F1239', '#701A75'], on: neutral[0], onMuted: '#FCE7F3', glass: 'rgba(255,255,255,0.14)', glassBorder: 'rgba(255,255,255,0.26)' },
    dark: { stops: ['#082F49', '#881337', '#4A044E'], on: neutral[0], onMuted: '#FBCFE8', glass: 'rgba(255,255,255,0.10)', glassBorder: 'rgba(255,255,255,0.20)' },
  },
  teen: {
    light: { stops: ['#075985', '#BE123C', '#86198F'], on: neutral[0], onMuted: '#FDF2F8', glass: 'rgba(255,255,255,0.16)', glassBorder: 'rgba(255,255,255,0.28)' },
    dark: { stops: ['#0C4A6E', '#9F1239', '#701A75'], on: neutral[0], onMuted: '#FCE7F3', glass: 'rgba(255,255,255,0.12)', glassBorder: 'rgba(255,255,255,0.22)' },
  },
  kids: {
    light: { stops: ['#0369A1', '#BE185D', '#7E22CE'], on: neutral[0], onMuted: '#FDF2F8', glass: 'rgba(255,255,255,0.18)', glassBorder: 'rgba(255,255,255,0.32)' },
    dark: { stops: ['#0369A1', '#BE185D', '#7E22CE'], on: neutral[0], onMuted: '#FDF2F8', glass: 'rgba(255,255,255,0.16)', glassBorder: 'rgba(255,255,255,0.28)' },
  },
};

/** The hero for a track in a language (French, Hindi, Tamil, German and Japanese are colourful; English uses the track's own hero). */
export function heroFor(track: Track, scheme: Scheme, lang = 'en'): HeroGradient {
  if (lang === 'fr') return frenchHeroGradients[track][scheme];
  if (lang === 'hi') return hindiHeroGradients[track][scheme];
  if (lang === 'ta') return tamilHeroGradients[track][scheme];
  if (lang === 'de') return germanHeroGradients[track][scheme];
  if (lang === 'ja') return japaneseHeroGradients[track][scheme];
  return heroGradients[track][scheme];
}

/* ------------------------------------------------------------------ kids accents */

/** Bright colour families for the kids track. Units, letter tiles and stickers cycle through them so the screens feel playful. */
export type CandyKey = 'sun' | 'berry' | 'sky' | 'grass' | 'rose' | 'teal';

export interface CandyColor {
  /** Bold fill for map nodes and badges. */
  fill: string;
  /** Ink on `fill` (>= 4.5:1). */
  onFill: string;
  /** The 3D lip under a tile, and its outline (>= 3:1 on surface). */
  edge: string;
  /** Soft tile background. */
  container: string;
  /** Ink on `container`, and on surface/bg (>= 4.5:1). */
  onContainer: string;
}

const ink = neutral[900];
export const candyPalette: Record<CandyKey, Record<Scheme, CandyColor>> = {
  sun: {
    light: { fill: kidsPalette.sun, onFill: ink, edge: kidsPalette.sunPressed, container: kidsPalette.sunContainer, onContainer: '#9A3412' },
    dark: { fill: '#FB923C', onFill: ink, edge: '#EA580C', container: kidsPalette.sunContainerDark, onContainer: kidsPalette.sunOnContainerDark },
  },
  berry: {
    light: { fill: '#9333EA', onFill: neutral[0], edge: '#6B21A8', container: '#F3E8FF', onContainer: '#6B21A8' },
    dark: { fill: kidsPalette.berry400, onFill: ink, edge: '#A855F7', container: '#2E1A47', onContainer: '#E9D5FF' },
  },
  sky: {
    light: { fill: '#0369A1', onFill: neutral[0], edge: '#075985', container: '#E0F2FE', onContainer: '#075985' },
    dark: { fill: kidsPalette.sky, onFill: ink, edge: '#0284C7', container: '#0C2A3D', onContainer: '#BAE6FD' },
  },
  grass: {
    light: { fill: '#15803D', onFill: neutral[0], edge: '#166534', container: '#DCFCE7', onContainer: '#166534' },
    dark: { fill: '#4ADE80', onFill: ink, edge: '#16A34A', container: '#0F2E1B', onContainer: '#BBF7D0' },
  },
  rose: {
    light: { fill: '#E11D48', onFill: neutral[0], edge: '#9F1239', container: '#FFE4E6', onContainer: '#9F1239' },
    dark: { fill: '#FB7185', onFill: ink, edge: '#F43F5E', container: '#3B1420', onContainer: '#FECDD3' },
  },
  teal: {
    light: { fill: teal[700], onFill: neutral[0], edge: '#115E59', container: teal[100], onContainer: '#115E59' },
    dark: { fill: teal[400], onFill: ink, edge: '#0D9488', container: '#0F2E2C', onContainer: '#99F6E4' },
  },
};

/** Order the kids screens cycle through (by unit, letter or sticker index). */
export const CANDY_ORDER: readonly CandyKey[] = ['sun', 'berry', 'sky', 'grass', 'rose', 'teal'];

export function candyFor(scheme: Scheme): Record<CandyKey, CandyColor> {
  const out = {} as Record<CandyKey, CandyColor>;
  (Object.keys(candyPalette) as CandyKey[]).forEach((k) => (out[k] = candyPalette[k][scheme]));
  return out;
}

/** The n-th candy colour (wraps around). */
export function candyAt(index: number, scheme: Scheme): CandyColor {
  const i = ((Math.floor(index) % CANDY_ORDER.length) + CANDY_ORDER.length) % CANDY_ORDER.length;
  return candyPalette[CANDY_ORDER[i]!][scheme];
}

/** One banner gradient per kids level (K1 purple, K2 blue, K3 green, K4 orange). White ink is >= 4.5:1 on every stop. */
const levelGlass = { on: neutral[0], glass: 'rgba(255,255,255,0.18)', glassBorder: 'rgba(255,255,255,0.32)' };
export const kidsLevelHeroes: readonly HeroGradient[] = [
  { stops: ['#5B21B6', '#7E22CE', '#A21CAF'], onMuted: '#F3E8FF', ...levelGlass },
  { stops: ['#1E40AF', '#1D4ED8', '#0369A1'], onMuted: '#E0F2FE', ...levelGlass },
  { stops: ['#166534', '#15803D', '#0F766E'], onMuted: '#DCFCE7', ...levelGlass },
  { stops: ['#9A3412', '#C2410C', '#B45309'], onMuted: '#FFF1E6', ...levelGlass },
];

/** Banner gradient for the n-th kids level (wraps around). */
export function kidsLevelHero(index: number): HeroGradient {
  const n = kidsLevelHeroes.length;
  return kidsLevelHeroes[((Math.floor(index) % n) + n) % n]!;
}

/* ------------------------------------------------------------------ learner picker */

/** Shared header for the "Who's learning?" screens: indigo to violet to berry, so no single track owns it. */
export const familyHero: Record<Scheme, HeroGradient> = {
  light: { stops: ['#312E81', violet[700], '#BE185D'], on: neutral[0], onMuted: '#F3E8FF', glass: 'rgba(255,255,255,0.16)', glassBorder: 'rgba(255,255,255,0.30)' },
  dark: { stops: ['#1E1B4B', violet[800], '#9D174D'], on: neutral[0], onMuted: '#EDE4FB', glass: 'rgba(255,255,255,0.14)', glassBorder: 'rgba(255,255,255,0.26)' },
};

/** Each track's colour on a plain surface: card outline, progress fill and ink (>= 4.5:1 on any track's surface), plus a soft tint. */
export interface LearnerColor {
  accent: string;
  container: string;
}

export const learnerColors: Record<Track, Record<Scheme, LearnerColor>> = {
  kids: { light: { accent: '#9A3412', container: '#FFEDD5' }, dark: { accent: '#FDBA74', container: '#3A2412' } },
  teen: { light: { accent: teal[800], container: teal[100] }, dark: { accent: teal[300], container: '#0F2E2C' } },
  adult: { light: { accent: violet[700], container: violet[100] }, dark: { accent: violet[300], container: '#2A1F4D' } },
};

/* ------------------------------------------------------------------ page colours */

/**
 * Every page sits on a soft, multi-colour wash (top-left to bottom-right) instead of plain grey or near-black. Each
 * language, and each English track, has its own wash and a `hue` that tints cards, bars, inputs and borders so the
 * whole screen reads in that colour family. Light washes stay pale enough for body text and status inks (>= 4.5:1);
 * dark washes are deep colours, not black.
 */
export interface PageSpec {
  /** Tints cards, bars, inputs, borders and skeletons. */
  hue: string;
  light: readonly [string, string, string];
  dark: readonly [string, string, string];
}

export const pageSpecs = {
  // English adults: the adult violet into pink and peach (the hero's violet, magenta and sunset orange).
  'en-adult': { hue: violet[600], light: ['#EFE7FF', '#FBE8F5', '#FFEEDF'], dark: ['#22124A', '#33103F', '#341611'] },
  // English young learners: the teen teal into sky blue and lilac.
  'en-teen': { hue: teal[600], light: ['#DDF7F2', '#E3EDFF', '#EFE8FF'], dark: ['#062E2C', '#0D2150', '#22154D'] },
  // Kids (every language): a pale sunset, cream to blush to lilac; deep plum at night.
  kids: { hue: kidsPalette.berry, light: ['#FFF4E6', '#FFEEF4', '#F6EFFF'], dark: ['#26173D', '#33153A', '#2E1A16'] },
  // French: blue to violet to raspberry.
  fr: { hue: '#4F46E5', light: ['#E5ECFF', '#EEE7FF', '#FFE7EF'], dark: ['#0F1D4A', '#25124D', '#3B1028'] },
  // Hindi: saffron to magenta to peacock.
  hi: { hue: '#BE185D', light: ['#FFEEDB', '#FCE7F2', '#DCF3F5'], dark: ['#381B0A', '#3A0F2D', '#06303A'] },
  // Tamil: temple red to plum to green.
  ta: { hue: '#A21CAF', light: ['#FFE7E7', '#F7E6F8', '#DEF4EA'], dark: ['#3B0F12', '#31103A', '#062E1F'] },
  // German: slate to red to gold.
  de: { hue: '#B45309', light: ['#E2E7F8', '#FFE8E6', '#FFF3D4'], dark: ['#151B2E', '#381010', '#332507'] },
  // Japanese: indigo blue to crimson to plum.
  ja: { hue: '#BE123C', light: ['#E0EFFB', '#FFE6EC', '#F5E6F8'], dark: ['#0A2640', '#3B0F1C', '#2E103A'] },
} as const satisfies Record<string, PageSpec>;
export type PageKey = keyof typeof pageSpecs;

/** Which page colours a learner gets: kids share one sunset, other languages their own, English teen and adult their track's. */
export function pageKeyFor(track: Track, lang = 'en'): PageKey {
  if (track === 'kids') return 'kids';
  if (lang === 'fr' || lang === 'hi' || lang === 'ta' || lang === 'de' || lang === 'ja') return lang;
  return track === 'teen' ? 'en-teen' : 'en-adult';
}

/** The page wash for a track, scheme and language. */
export function pageWashFor(track: Track, scheme: Scheme, lang = 'en'): readonly [string, string, string] {
  return pageSpecs[pageKeyFor(track, lang)][scheme];
}

/* ------------------------------------------------------------------ semantic roles */

export interface ColorRoles {
  bg: string;
  surface: string;
  surfaceAlt: string;
  /** Raised surface (elevated cards, sheets). */
  surfaceRaised: string;
  /** Top header bar and bottom tab bar: a tint of the page colour so the chrome is never plain white or grey. */
  bar: string;
  /** Fill of text inputs and typing boxes. */
  inputBg: string;
  border: string;
  /** Meets 3:1 against bg/surface; use for input outlines and control edges. */
  borderStrong: string;
  text: string;
  textMuted: string;
  textSubtle: string;
  overlay: string;
  focus: string;

  primary: string;
  onPrimary: string;
  /** Darker/lighter variant for pressed state and the kids 3D button edge. */
  primaryPressed: string;
  primaryContainer: string;
  onPrimaryContainer: string;
  /** Primary colour safe to use as TEXT or icon on bg/surface (>=4.5:1). */
  primaryText: string;
  secondary: string;
  onSecondary: string;
  secondaryContainer: string;
  onSecondaryContainer: string;

  success: string;
  onSuccess: string;
  successContainer: string;
  onSuccessContainer: string;
  warning: string;
  onWarning: string;
  warningContainer: string;
  onWarningContainer: string;
  danger: string;
  onDanger: string;
  dangerContainer: string;
  onDangerContainer: string;
  info: string;
  onInfo: string;
  infoContainer: string;
  onInfoContainer: string;

  streak: string;
  star: string;
  disabledBg: string;
  disabledText: string;
  /** Skeleton base + shimmer colours. */
  skeleton: string;
  skeletonHighlight: string;
  white: string;
  black: string;
}

interface Accent {
  primary: string;
  onPrimary: string;
  primaryPressed: string;
  primaryContainer: string;
  onPrimaryContainer: string;
  primaryText: string;
  secondary: string;
  onSecondary: string;
  secondaryContainer: string;
  onSecondaryContainer: string;
}

export const trackAccents: Record<Track, Record<Scheme, Accent>> = {
  adult: {
    light: {
      primary: violet[700],
      onPrimary: neutral[0],
      primaryPressed: violet[800],
      primaryContainer: violet[100],
      onPrimaryContainer: violet[900],
      primaryText: violet[700],
      secondary: teal[700],
      onSecondary: neutral[0],
      secondaryContainer: teal[100],
      onSecondaryContainer: teal[900],
    },
    dark: {
      primary: violet[400],
      onPrimary: '#1A1033',
      primaryPressed: violet[300],
      primaryContainer: '#2A1F4D',
      onPrimaryContainer: violet[200],
      primaryText: violet[400],
      secondary: teal[400],
      onSecondary: '#042F2E',
      secondaryContainer: '#0F2E2C',
      onSecondaryContainer: teal[100],
    },
  },
  teen: {
    light: {
      primary: teal[700],
      onPrimary: neutral[0],
      primaryPressed: teal[900],
      primaryContainer: teal[50],
      onPrimaryContainer: teal[900],
      primaryText: teal[800],
      secondary: violet[600],
      onSecondary: neutral[0],
      secondaryContainer: violet[100],
      onSecondaryContainer: violet[900],
    },
    dark: {
      primary: teal[400],
      onPrimary: '#042F2E',
      primaryPressed: teal[300],
      primaryContainer: '#0F2E2C',
      onPrimaryContainer: teal[100],
      primaryText: teal[400],
      secondary: violet[400],
      onSecondary: '#1A1033',
      secondaryContainer: '#2A1F4D',
      onSecondaryContainer: violet[200],
    },
  },
  kids: {
    light: {
      primary: kidsPalette.sun,
      // White on sun orange is only ~2.8:1, so kids buttons use dark ink.
      onPrimary: neutral[900],
      primaryPressed: kidsPalette.sunPressed,
      primaryContainer: kidsPalette.sunContainer,
      onPrimaryContainer: kidsPalette.sunOnContainer,
      primaryText: kidsPalette.sunPressed,
      secondary: kidsPalette.berry700,
      onSecondary: neutral[0],
      secondaryContainer: '#F3E8FF',
      onSecondaryContainer: '#581C87',
    },
    dark: {
      primary: kidsPalette.sun,
      onPrimary: neutral[900],
      primaryPressed: kidsPalette.sunPressed,
      primaryContainer: kidsPalette.sunContainerDark,
      onPrimaryContainer: kidsPalette.sunOnContainerDark,
      primaryText: kidsPalette.sun,
      secondary: kidsPalette.berry400,
      onSecondary: neutral[900],
      secondaryContainer: '#2E1A47',
      onSecondaryContainer: '#E9D5FF',
    },
  },
};

const DARK_BASE = neutral[950];
const WHITE = neutral[0];

function baseColors(scheme: Scheme, track: Track, lang: string): Omit<ColorRoles, keyof Accent> {
  const light = scheme === 'light';
  const kids = track === 'kids';
  const sc = statusContainers[scheme];
  const spec: PageSpec = pageSpecs[pageKeyFor(track, lang)];
  const wash = spec[scheme];
  const hue = spec.hue;
  // Light: near-white cards with a hint of the page hue. Dark: deep coloured cards, never grey.
  const tintL = (a: number) => blend(hue, WHITE, a);
  const tintD = (a: number) => blend(hue, DARK_BASE, a);
  const page = light
    ? {
        bg: wash[0],
        surface: kids ? WHITE : tintL(0.06),
        surfaceAlt: kids ? kidsPalette.sunContainer : tintL(0.12),
        surfaceRaised: kids ? WHITE : tintL(0.03),
        bar: tintL(kids ? 0.1 : 0.19),
        inputBg: tintL(0.08),
        border: kids ? kidsPalette.borderLight : tintL(0.26),
        borderStrong: blend(hue, neutral[500], 0.4),
        disabledBg: tintL(0.1),
        skeleton: tintL(0.14),
        skeletonHighlight: tintL(0.05),
      }
    : {
        bg: wash[0],
        surface: kids ? kidsPalette.surfaceDark : tintD(0.3),
        surfaceAlt: kids ? kidsPalette.surfaceAltDark : tintD(0.4),
        surfaceRaised: kids ? '#302A4C' : tintD(0.35),
        bar: tintD(kids ? 0.27 : 0.33),
        inputBg: tintD(kids ? 0.27 : 0.38),
        border: kids ? kidsPalette.borderDark : tintD(0.58),
        borderStrong: blend(blend(hue, WHITE, 0.45), DARK_BASE, 0.75),
        disabledBg: tintD(0.2),
        skeleton: tintD(0.24),
        skeletonHighlight: tintD(0.36),
      };
  return {
    ...page,
    text: light ? neutral[900] : '#F3F2F8',
    textMuted: light ? neutral[600] : '#B1AEC6',
    textSubtle: light ? neutral[500] : neutral[400],
    overlay: light ? 'rgba(14,13,26,0.48)' : 'rgba(0,0,0,0.6)',
    focus: light ? violet[600] : violet[400],
    success: status.success[scheme],
    onSuccess: light ? neutral[0] : neutral[900],
    successContainer: sc.success.bg,
    onSuccessContainer: sc.success.on,
    warning: status.warning[scheme],
    onWarning: light ? neutral[0] : neutral[900],
    warningContainer: sc.warning.bg,
    onWarningContainer: sc.warning.on,
    danger: status.danger[scheme],
    onDanger: light ? neutral[0] : neutral[900],
    dangerContainer: sc.danger.bg,
    onDangerContainer: sc.danger.on,
    info: status.info[scheme],
    onInfo: light ? neutral[0] : neutral[900],
    infoContainer: sc.info.bg,
    onInfoContainer: sc.info.on,
    streak: amber,
    star: amber,
    disabledText: light ? neutral[600] : neutral[400],
    white: neutral[0],
    black: '#000000',
  };
}

/** All colour roles for a track and scheme. `lang` picks the page colours (each language has its own wash). */
export function buildColors(track: Track, scheme: Scheme, lang = 'en'): ColorRoles {
  return { ...baseColors(scheme, track, lang), ...trackAccents[track][scheme] };
}

/* ------------------------------------------------------------------ typography */

export const fontFamilies = {
  pro: {
    regular: 'Inter_400Regular',
    medium: 'Inter_500Medium',
    semibold: 'Inter_600SemiBold',
    bold: 'Inter_700Bold',
  },
  kids: {
    regular: 'Baloo2_500Medium',
    medium: 'Baloo2_500Medium',
    semibold: 'Baloo2_700Bold',
    bold: 'Baloo2_700Bold',
    extrabold: 'Baloo2_800ExtraBold',
  },
  numeric: {
    semibold: 'SpaceGrotesk_600SemiBold',
    bold: 'SpaceGrotesk_700Bold',
  },
} as const;

export type TypeRole =
  | 'display'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'title'
  | 'body'
  | 'bodySm'
  | 'label'
  | 'caption'
  | 'overline'
  | 'statLg'
  | 'stat'
  | 'statSm';

export interface TextToken {
  fontFamily: string;
  fontSize: number;
  lineHeight: number;
  letterSpacing?: number;
  textTransform?: 'uppercase';
}
export type TypeScale = Record<TypeRole, TextToken>;

const P = fontFamilies.pro;
const K = fontFamilies.kids;
const N = fontFamilies.numeric;

export const proTypeBase: TypeScale = {
  display: { fontFamily: P.bold, fontSize: 32, lineHeight: 40, letterSpacing: -0.4 },
  h1: { fontFamily: P.bold, fontSize: 26, lineHeight: 32, letterSpacing: -0.2 },
  h2: { fontFamily: P.semibold, fontSize: 22, lineHeight: 28 },
  h3: { fontFamily: P.semibold, fontSize: 18, lineHeight: 24 },
  title: { fontFamily: P.semibold, fontSize: 16, lineHeight: 22 },
  body: { fontFamily: P.regular, fontSize: 16, lineHeight: 24 },
  bodySm: { fontFamily: P.regular, fontSize: 14, lineHeight: 20 },
  label: { fontFamily: P.medium, fontSize: 14, lineHeight: 20 },
  caption: { fontFamily: P.regular, fontSize: 12, lineHeight: 16 },
  overline: { fontFamily: P.semibold, fontSize: 11, lineHeight: 16, letterSpacing: 0.8, textTransform: 'uppercase' },
  statLg: { fontFamily: N.bold, fontSize: 32, lineHeight: 36 },
  stat: { fontFamily: N.bold, fontSize: 24, lineHeight: 28 },
  statSm: { fontFamily: N.semibold, fontSize: 18, lineHeight: 24 },
};

export const kidsTypeBase: TypeScale = {
  display: { fontFamily: K.extrabold, fontSize: 40, lineHeight: 48 },
  h1: { fontFamily: K.extrabold, fontSize: 32, lineHeight: 40 },
  h2: { fontFamily: K.bold, fontSize: 26, lineHeight: 32 },
  h3: { fontFamily: K.bold, fontSize: 22, lineHeight: 28 },
  title: { fontFamily: K.bold, fontSize: 20, lineHeight: 28 },
  body: { fontFamily: K.regular, fontSize: 20, lineHeight: 28 },
  bodySm: { fontFamily: K.regular, fontSize: 18, lineHeight: 24 },
  label: { fontFamily: K.bold, fontSize: 18, lineHeight: 24 },
  caption: { fontFamily: K.regular, fontSize: 16, lineHeight: 20 },
  overline: { fontFamily: K.bold, fontSize: 14, lineHeight: 20, letterSpacing: 0.6, textTransform: 'uppercase' },
  statLg: { fontFamily: K.extrabold, fontSize: 40, lineHeight: 44 },
  stat: { fontFamily: K.extrabold, fontSize: 30, lineHeight: 34 },
  statSm: { fontFamily: K.bold, fontSize: 22, lineHeight: 28 },
};

export const TEXT_SCALES = [1, 1.15, 1.3] as const;
export type TextScale = (typeof TEXT_SCALES)[number];

export function scaleTypeScale(base: TypeScale, scale: number): TypeScale {
  const out = {} as TypeScale;
  (Object.keys(base) as TypeRole[]).forEach((k) => {
    const t = base[k];
    out[k] = { ...t, fontSize: Math.round(t.fontSize * scale), lineHeight: Math.round(t.lineHeight * scale) };
  });
  return out;
}

/* ------------------------------------------------------------------ spacing, radius, elevation, motion, a11y */

export const spacing = {
  none: 0,
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  x3: 40,
  x4: 48,
  x5: 64,
} as const;
export type SpacingKey = keyof typeof spacing;
export const layout = { gutter: 20, cardGap: 16, maxContentWidth: 640 } as const;

export const radiusPro = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, pill: 999 } as const;
export const radiusKids = { xs: 8, sm: 12, md: 20, lg: 28, xl: 36, pill: 999 } as const;
export type Radius = { [K in keyof typeof radiusPro]: number };

export interface ElevationToken {
  shadowColor: string;
  shadowOffset: { width: number; height: number };
  shadowOpacity: number;
  shadowRadius: number;
  elevation: number;
}
export type ElevationLevel = 'e0' | 'e1' | 'e2' | 'e3' | 'e4';

export function buildElevation(scheme: Scheme): Record<ElevationLevel, ElevationToken> {
  const k = scheme === 'dark' ? 1.8 : 1; // dark mode leans on surface steps, so shadows only need to ground the element
  const mk = (y: number, blur: number, op: number, elev: number): ElevationToken => ({
    shadowColor: neutral[950],
    shadowOffset: { width: 0, height: y },
    shadowOpacity: Math.min(0.5, +(op * k).toFixed(2)),
    shadowRadius: blur,
    elevation: elev,
  });
  return {
    e0: { shadowColor: neutral[950], shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0, shadowRadius: 0, elevation: 0 },
    e1: mk(1, 3, 0.06, 1),
    e2: mk(2, 8, 0.08, 3),
    e3: mk(6, 16, 0.12, 8),
    e4: mk(8, 24, 0.16, 12),
  };
}

export const motion = {
  duration: { fast: 120, base: 200, slow: 320, celebrate: 600 },
  /** Cubic-bezier control points [x1, y1, x2, y2]. */
  easing: {
    standard: [0.2, 0, 0, 1] as const,
    emphasized: [0.3, 0, 0, 1] as const,
    exit: [0.3, 0, 1, 1] as const,
  },
  pressScale: 0.97,
  pressSpring: { damping: 18, stiffness: 220, mass: 1 },
  sheetDuration: 320,
  toastOffset: 8,
} as const;

export const a11y = {
  minTarget: 48,
  minTargetKids: 64,
  maxFontSizeMultiplier: 1.6,
  contrastText: 4.5,
  contrastUi: 3,
} as const;

/**
 * How far Android's font size setting may grow each kind of text. Body copy can grow the most so it stays readable;
 * headings, numbers and labels grow less, because they are already large and are what breaks a layout first (a name
 * cut to "Ajhu F...", tab labels cut to "Soun..."). The kids type scale starts bigger, so it grows less again.
 */
const FONT_SCALE_CAP: Record<TypeRole, number> = {
  display: 1.1,
  h1: 1.1,
  h2: 1.15,
  h3: 1.2,
  title: 1.2,
  body: 1.3,
  bodySm: 1.3,
  label: 1.2,
  caption: 1.3,
  overline: 1.15,
  statLg: 1.1,
  stat: 1.1,
  statSm: 1.15,
};
const KIDS_FONT_SCALE_CAP = 1.15;

export function fontScaleCap(role: TypeRole, kids = false): number {
  const cap = FONT_SCALE_CAP[role];
  return kids ? Math.min(cap, KIDS_FONT_SCALE_CAP) : cap;
}

/* ------------------------------------------------------------------ WCAG contrast */

export function hexToRgb(hex: string): [number, number, number] {
  let h = hex.trim().replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  if (h.length === 8) h = h.slice(0, 6);
  if (!/^[0-9a-fA-F]{6}$/.test(h)) throw new Error(`Invalid hex colour: ${hex}`);
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

export function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG 2.x contrast ratio (1..21) between two opaque hex colours. */
export function contrastRatio(fg: string, bg: string): number {
  const a = relativeLuminance(fg);
  const b = relativeLuminance(bg);
  const hi = Math.max(a, b);
  const lo = Math.min(a, b);
  return (hi + 0.05) / (lo + 0.05);
}

/** Alpha-blend `fg` (hex) at `alpha` over `bg` (hex), returning hex. */
export function blend(fg: string, bg: string, alpha: number): string {
  const f = hexToRgb(fg);
  const b = hexToRgb(bg);
  const to = (i: number) => Math.round(f[i]! * alpha + b[i]! * (1 - alpha)).toString(16).padStart(2, '0');
  return `#${to(0)}${to(1)}${to(2)}`.toUpperCase();
}

/* ------------------------------------------------------------------ theme */

export interface Theme {
  track: Track;
  scheme: Scheme;
  variant: Variant;
  isKids: boolean;
  isDark: boolean;
  textScale: number;
  colors: ColorRoles;
  type: TypeScale;
  fonts: { body: string; bodyMedium: string; bodyBold: string; heading: string; numeric: string };
  spacing: typeof spacing;
  layout: typeof layout;
  radius: Radius;
  elevation: Record<ElevationLevel, ElevationToken>;
  motion: typeof motion;
  a11y: typeof a11y;
  /** Minimum interactive target in dp for this variant. */
  minTarget: number;
  /** Hero banner gradient for this track and scheme (and language: French is more colourful). */
  hero: HeroGradient;
  /** The page background wash, top-left to bottom-right (drawn by <PageWash>, used by <Screen>). */
  wash: readonly [string, string, string];
  /** Language being learned ('en', 'fr'). */
  lang: string;
  /** Units and letters cycle through the candy colours (every track and language). */
  colourful: boolean;
  /** Per-skill colour families for this scheme. */
  skills: Record<SkillKey, SkillColor>;
  /** Kids colour families for this scheme (used by the kids screens). */
  candy: Record<CandyKey, CandyColor>;
}

export interface BuildThemeInput {
  track: Track;
  scheme: Scheme;
  textScale?: number;
  /** Language being learned ('en', 'fr', 'hi', 'ta', 'de', 'ja'). Every language but English gets colourful heroes and unit colours. */
  lang?: string;
}

export function variantForTrack(track: Track): Variant {
  return track === 'kids' ? 'kids' : 'pro';
}

export function skillsFor(scheme: Scheme): Record<SkillKey, SkillColor> {
  const out = {} as Record<SkillKey, SkillColor>;
  (Object.keys(skillPalette) as SkillKey[]).forEach((k) => (out[k] = skillPalette[k][scheme]));
  return out;
}

export function buildTheme({ track, scheme, textScale = 1, lang = 'en' }: BuildThemeInput): Theme {
  const variant = variantForTrack(track);
  const kids = variant === 'kids';
  const scale = Number.isFinite(textScale) && textScale > 0 ? textScale : 1;
  const type = scaleTypeScale(kids ? kidsTypeBase : proTypeBase, scale);
  return {
    track,
    scheme,
    variant,
    isKids: kids,
    isDark: scheme === 'dark',
    textScale: scale,
    colors: buildColors(track, scheme, lang),
    type,
    fonts: kids
      ? { body: K.regular, bodyMedium: K.medium, bodyBold: K.bold, heading: K.extrabold, numeric: K.extrabold }
      : { body: P.regular, bodyMedium: P.medium, bodyBold: P.semibold, heading: P.bold, numeric: N.bold },
    spacing,
    layout,
    radius: kids ? radiusKids : radiusPro,
    elevation: buildElevation(scheme),
    motion,
    a11y,
    minTarget: kids ? a11y.minTargetKids : a11y.minTarget,
    hero: heroFor(track, scheme, lang),
    wash: pageWashFor(track, scheme, lang),
    lang,
    colourful: true,
    skills: skillsFor(scheme),
    candy: candyFor(scheme),
  };
}

/** Resolve a stored theme preference + system scheme into a concrete scheme. */
export function resolveScheme(pref: 'system' | 'light' | 'dark' | undefined | null, system: 'light' | 'dark' | null | undefined): Scheme {
  if (pref === 'light' || pref === 'dark') return pref;
  return system === 'dark' ? 'dark' : 'light';
}

/** Snap an arbitrary stored value to a supported text scale. */
export function normaliseTextScale(v: unknown): TextScale {
  return v === 1.15 || v === 1.3 ? v : 1;
}
