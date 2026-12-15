import type { PictureEntry, PictureTint } from './pictures';

/**
 * Kids-track pictures (letter anchors, phonics words, sight-word scenes). Emoji are Unicode 11 or older; the custom
 * drawings (svg) are rendered by src/ui/illustrations/kids.tsx. Entries here override pictures.common.ts and the
 * illustration registry for the same id.
 */
const e = (glyph: string, tint: PictureTint, label?: string): PictureEntry => ({ kind: 'emoji', glyph, tint, ...(label ? { label } : {}) });
const s = (svgId: string, label?: string): PictureEntry => ({ kind: 'svg', svgId, ...(label ? { label } : {}) });

/** Ids drawn as custom SVG (see src/ui/illustrations/kids.tsx). */
export const KIDS_SVG_IDS = ['jam', 'fan', 'wig', 'log', 'mop', 'hut', 'rug'] as const;

export const KIDS_PICTURES: Record<string, PictureEntry> = {
  // letter anchors
  goat: e('🐐', 'grass'),
  insect: e('🐛', 'grass'),
  moon: e('🌙', 'violet'),
  queen: e('👸', 'berry'),
  van: e('🚐', 'sky'),
  web: e('🕸️', 'neutral'),
  fox: e('🦊', 'amber'),
  yarn: e('🧶', 'rose'),
  // custom drawings
  jam: s('jam', 'jam'),
  fan: s('fan', 'fan'),
  wig: s('wig', 'wig'),
  log: s('log', 'log'),
  mop: s('mop', 'mop'),
  hut: s('hut', 'hut'),
  rug: s('rug', 'rug'),
  // short-vowel words
  cap: e('🧢', 'sky'),
  net: e('🥅', 'teal'),
  jet: e('🛩️', 'sky'),
  leg: e('🦵', 'amber'),
  bin: e('🗑️', 'neutral'),
  lip: e('💋', 'rose'),
  zip: e('🤐', 'sun'),
  pot: e('🥘', 'amber'),
  box: e('📦', 'amber'),
  top: e('👚', 'rose'),
  hop: e('🦘', 'amber'),
  bug: e('🐞', 'rose'),
  nut: e('🥜', 'amber'),
  mug: e('☕', 'amber', 'mug'),
  // digraph words
  ship: e('🚢', 'sky'),
  chip: e('🍟', 'sun', 'chip'),
  chick: e('🐥', 'sun'),
  thumb: e('👍', 'amber'),
  bath: e('🛁', 'sky'),
  // numbers and colours
  num6: e('6️⃣', 'violet', 'six'),
  num7: e('7️⃣', 'violet', 'seven'),
  num8: e('8️⃣', 'violet', 'eight'),
  num9: e('9️⃣', 'violet', 'nine'),
  num10: e('🔟', 'violet', 'ten'),
  black: e('⚫', 'neutral', 'black'),
  white: e('⚪', 'neutral', 'white'),
  // people, body, toys, animals
  mum: e('👩', 'rose', 'mum'),
  dad: e('👨', 'sky', 'dad'),
  grandma: e('👵', 'berry'),
  grandpa: e('👴', 'sky'),
  arm: e('💪', 'amber'),
  teddy: e('🧸', 'amber'),
  blocks: e('🧱', 'rose'),
  drum: e('🥁', 'sun'),
  ant: e('🐜', 'rose'),
  // stickers
  trophy: e('🏆', 'sun'),
  rocket: e('🚀', 'sky'),
  rainbow: e('🌈', 'sky'),
  crown: e('👑', 'sun'),
  medal: e('🏅', 'sun'),
  rainbow_star: e('🌟', 'sun'),
  dino: e('🦖', 'grass'),
  robot: e('🤖', 'neutral'),
  balloon: e('🎈', 'rose'),
  guitar: e('🎸', 'amber'),
  puzzle: e('🧩', 'violet'),
  castle: e('🏰', 'violet'),
  unicorn: e('🦄', 'berry'),
  panda: e('🐼', 'neutral'),
  penguin: e('🐧', 'sky'),
  owl_face: e('🦉', 'violet'),
  rocket_ship: e('🛸', 'violet'),
  paint: e('🎨', 'rose'),
  kite_fish: e('🐠', 'sky'),
  tulip: e('🌷', 'rose'),
  sunflower: e('🌻', 'sun'),
  cupcake: e('🧁', 'rose'),
  bookworm: e('📚', 'sky'),
  lightning: e('⚡', 'sun'),
  volcano: e('🌋', 'rose'),
  // Tamil letter anchors
  purple: e('💜', 'violet', 'purple'),
};
