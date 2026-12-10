/**
 * Emoji version guard. Phones with older Android versions render newer emoji as empty boxes, so
 * content may only use emoji up to Unicode/Emoji 11 (2018). This checks the code points of a glyph against
 * the ranges that were added in Emoji 12 and later.
 */
const NEWER_THAN_11: Array<[number, number]> = [
  [0x1f6d5, 0x1f6d7], // hindu temple, hut, elevator
  [0x1f6dc, 0x1f6df],
  [0x1f6fa, 0x1f6fc], // auto rickshaw, pickup truck, roller skate
  [0x1f7e0, 0x1f7f0], // coloured circles and squares
  [0x1f90c, 0x1f90f], // pinched fingers, white/brown heart, pinching hand
  [0x1f971, 0x1f972], // yawning face, smiling face with tear
  [0x1f977, 0x1f979],
  [0x1f97b, 0x1f97b], // sari
  [0x1f9a3, 0x1f9af], // mammoth ... probing cane (all 12+)
  [0x1f9ba, 0x1f9bf], // safety vest ... mechanical leg
  [0x1f9c3, 0x1f9cf], // beverage box, mate, ice, standing person ...
  [0x1fa70, 0x1faff], // Symbols and Pictographs Extended-A (all 12+)
];

export function emojiCodePoints(glyph: string): number[] {
  return Array.from(glyph).map((c) => c.codePointAt(0)!);
}

/** True when every code point of the glyph is available in Emoji 11 or earlier. */
export function isEmojiSupported(glyph: string): boolean {
  return emojiCodePoints(glyph).every((cp) => !NEWER_THAN_11.some(([lo, hi]) => cp >= lo && cp <= hi));
}
