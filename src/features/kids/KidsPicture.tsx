import React from 'react';
import { getPicture } from '../../core';
import { Picture, type PictureSource } from '../../components/Picture';
import type { PictureTint as UiTint } from '../../design/tokens';
import { registerKidsIllustrations } from '../../ui/illustrations/kids';

let registered = false;
/** Makes sure the SVG renderer for the kids drawings is registered (the app should also call registerKidsIllustrations() at startup). */
export function ensureKidsIllustrations(): void {
  if (registered) return;
  registered = true;
  registerKidsIllustrations();
}

export function pictureSource(id: string): PictureSource {
  const p = getPicture(id);
  if (!p) return { kind: 'svg', svgId: id };
  if (p.kind === 'svg') return { kind: 'svg', svgId: p.svgId };
  const tint: UiTint = p.tint === 'neutral' ? 'sky' : p.tint;
  return { kind: 'emoji', glyph: p.glyph, tint };
}

/** A registry picture (emoji tile or drawing) by id. */
export function KidsPicture({ id, size = 72, label }: { id: string; size?: number; label?: string }) {
  ensureKidsIllustrations();
  return <Picture source={pictureSource(id)} size={size} label={label} tile />;
}
