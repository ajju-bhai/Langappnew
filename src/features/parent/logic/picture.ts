/** Maps a core picture id to the shape the <Picture> component takes (pure). */
import { getPicture } from '../../../core/media/pictures';

export type PictureSourceLike =
  | { kind: 'svg'; svgId: string }
  | { kind: 'emoji'; glyph: string; tint: 'sun' | 'sky' | 'grass' | 'berry' | 'rose' | 'violet' | 'teal' | 'amber' };

export function pictureSourceFor(id: string): PictureSourceLike {
  const def = getPicture(id);
  if (!def) return { kind: 'emoji', glyph: '⭐', tint: 'amber' };
  if (def.kind === 'svg') return { kind: 'svg', svgId: def.svgId };
  return { kind: 'emoji', glyph: def.glyph, tint: def.tint === 'neutral' ? 'violet' : def.tint };
}
