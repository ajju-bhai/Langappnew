/**
 * How a single letter is shown on a card: "Bb" for scripts with capitals, the letter alone for scripts without them
 * (Devanagari "क" stays "क", never "कक"). Letter teams and syllables are shown as written.
 */
export function letterFace(g: string): string {
  if (Array.from(g).length !== 1) return g;
  const upper = g.toUpperCase();
  return upper === g ? g : `${upper}${g}`;
}
