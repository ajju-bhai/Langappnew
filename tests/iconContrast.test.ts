import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildColors, type Scheme, type Track } from '../src/design/tokens';
import { ICONS } from '../src/icons/names';

function lum(hex: string): number {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? Array.from(h).map((c) => c + c).join('') : h.slice(0, 6);
  const [r, g, b] = [0, 2, 4].map((i) => {
    const v = parseInt(full.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function ratio(a: string, b: string): number {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p) as [number, number];
  return (x + 0.05) / (y + 0.05);
}

test('icon colour is clearly visible on the button fill it sits on, for every track and scheme', () => {
  const tracks: Track[] = ['kids', 'teen', 'adult'];
  const schemes: Scheme[] = ['light', 'dark'];
  for (const t of tracks) {
    for (const s of schemes) {
      const c = buildColors(t, s);
      const pairs: Array<[string, string, string]> = [
        ['primary button / mic', c.primary, c.onPrimary],
        ['listening mic', c.danger, c.onDanger],
        ['tonal audio button', c.primaryContainer, c.onPrimaryContainer],
        ['standard icon on page', c.bg, c.text],
        ['selected icon', c.primaryContainer, c.onPrimaryContainer],
      ];
      for (const [what, bg, fg] of pairs) {
        assert.ok(ratio(bg, fg) >= 3, `${t}/${s} ${what}: ${bg} vs ${fg} = ${ratio(bg, fg).toFixed(2)}`);
        assert.notEqual(bg.toLowerCase(), fg.toLowerCase(), `${t}/${s} ${what} icon equals its background`);
      }
    }
  }
});

test('every icon glyph is a plain Material Design Icons name', () => {
  for (const g of Object.values(ICONS)) assert.match(g, /^[a-z]+(-[a-z0-9]+)*$/);
});
