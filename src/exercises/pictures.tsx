import React from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { getPicture, pictureLabel } from '@/core';
import { Picture, registerSvgRenderer, type PictureSource } from '@/components';
import { Illustration } from '@/ui/illustrations';

let registered = false;
/** Hook the hand-drawn illustrations into the design-system Picture (once). */
export function ensureSvgRenderer(): void {
  if (registered) return;
  registered = true;
  registerSvgRenderer((svgId, size) => <Illustration id={svgId} size={size} />);
}

export function pictureSource(id: string | undefined): PictureSource | undefined {
  if (!id) return undefined;
  ensureSvgRenderer();
  const p = getPicture(id);
  if (!p) return { kind: 'svg', svgId: id };
  if (p.kind === 'svg') return { kind: 'svg', svgId: p.svgId };
  return { kind: 'emoji', glyph: p.glyph, tint: p.tint === 'neutral' ? 'violet' : p.tint };
}

export interface PictureByIdProps {
  id: string | undefined;
  size?: number;
  /** Spoken name; omit for decorative pictures. */
  label?: string;
  style?: StyleProp<ViewStyle>;
}

/** A picture from the registry by id (SVG illustration or emoji tile). Renders nothing for an empty id. */
export function PictureById({ id, size = 96, label, style }: PictureByIdProps) {
  const source = pictureSource(id);
  if (!source || !id) return null;
  return <Picture source={source} size={size} label={label} style={style} />;
}

export { pictureLabel };
