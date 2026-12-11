/** Word-bank logic for translate_tiles. Pure TS. */
export interface Tile {
  id: string;
  label: string;
}

/** Deterministic small PRNG (mulberry32), local so this file has no cross-imports. */
function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Shuffled tiles with unique ids (duplicate words allowed). Seeded so re-renders keep order. */
export function makeTiles(answer: readonly string[], distractors: readonly string[], seed: number): Tile[] {
  const tiles: Tile[] = [...answer, ...distractors].map((label, i) => ({ id: `t${i}`, label }));
  const r = rng(seed);
  for (let i = tiles.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [tiles[i], tiles[j]] = [tiles[j]!, tiles[i]!];
  }
  // Avoid presenting the solved order when there is something to shuffle.
  if (tiles.length > 1 && answer.length > 1 && tiles.slice(0, answer.length).every((t, i) => t.label === answer[i])) {
    tiles.push(tiles.shift()!);
  }
  return tiles;
}

/** placed = ordered tile ids. */
export function placeTile(placed: readonly string[], id: string): string[] {
  return placed.includes(id) ? [...placed] : [...placed, id];
}
export function removeTile(placed: readonly string[], id: string): string[] {
  return placed.filter((p) => p !== id);
}
export function placedLabels(tiles: readonly Tile[], placed: readonly string[]): string[] {
  return placed.map((id) => tiles.find((t) => t.id === id)?.label).filter((l): l is string => l !== undefined);
}
export function bankTiles(tiles: readonly Tile[], placed: readonly string[]): Tile[] {
  return tiles.filter((t) => !placed.includes(t.id));
}
