import { ILLUSTRATIONS } from './illustrations';
import { COMMON_PICTURES } from './pictures.common';
import { KIDS_PICTURES } from './pictures.kids';

/** Background tile colour families; the UI maps these names to theme tokens (never raw hex). */
export type PictureTint = 'sun' | 'sky' | 'grass' | 'berry' | 'rose' | 'violet' | 'teal' | 'amber' | 'neutral';

export type PictureDef =
  | { kind: 'svg'; svgId: string; label: string }
  | { kind: 'emoji'; glyph: string; tint: PictureTint; label: string };

/** Registry entry as written in the pictures.*.ts files (label optional: defaults to the id). */
export type PictureEntry = { kind: 'svg'; svgId: string; label?: string } | { kind: 'emoji'; glyph: string; tint: PictureTint; label?: string };

function finish(id: string, e: PictureEntry): PictureDef {
  return { ...e, label: e.label ?? id.replace(/_/g, ' ') } as PictureDef;
}

const merged: Record<string, PictureDef> = {};
for (const [id, e] of Object.entries(COMMON_PICTURES)) merged[id] = finish(id, e);
// Hand-drawn illustrations win over emoji for the same id.
for (const info of Object.values(ILLUSTRATIONS)) merged[info.id] = { kind: 'svg', svgId: info.id, label: info.label };
for (const [id, e] of Object.entries(KIDS_PICTURES)) merged[id] = finish(id, e);

/** All pictures: id -> definition. Render `svg` through the illustration components, `emoji` as a glyph on a tinted tile. */
export const PICTURES: Readonly<Record<string, PictureDef>> = merged;
export const PICTURE_IDS: readonly string[] = Object.keys(merged);

export function hasPicture(id: string): boolean {
  return Object.prototype.hasOwnProperty.call(merged, id);
}

export function getPicture(id: string): PictureDef | undefined {
  return hasPicture(id) ? merged[id] : undefined;
}

/** Accessible name of a picture (falls back to the id). */
export function pictureLabel(id: string): string {
  return merged[id]?.label ?? id;
}
