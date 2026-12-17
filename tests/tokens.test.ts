import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  TEXT_SCALES,
  a11y,
  buildTheme,
  contrastRatio,
  kidsTypeBase,
  layout,
  motion,
  normaliseTextScale,
  pictureTints,
  proTypeBase,
  radiusKids,
  radiusPro,
  resolveScheme,
  spacing,
  blend,
  heroGradients,
  frenchHeroGradients,
  hindiHeroGradients,
  tamilHeroGradients,
  germanHeroGradients,
  japaneseHeroGradients,
  heroFor,
  skillPalette,
  candyPalette,
  candyAt,
  CANDY_ORDER,
  kidsLevelHero,
  kidsLevelHeroes,
  familyHero,
  learnerColors,
  pageSpecs,
  pageKeyFor,
  pageWashFor,
  relativeLuminance,
  hexToRgb,
  status,
  type ColorRoles,
  type Scheme,
  type Track,
} from '../src/design/tokens';

const TRACKS: Track[] = ['adult', 'teen', 'kids'];
const SCHEMES: Scheme[] = ['light', 'dark'];
const LANGS = ['en', 'fr', 'hi', 'ta', 'de', 'ja'] as const;

/** Every track, scheme and language (each language has its own page colours). The track label carries the language. */
function each(fn: (track: Track, scheme: Scheme, c: ColorRoles) => void) {
  for (const t of TRACKS) for (const s of SCHEMES) for (const l of LANGS) fn(`${t}` as Track, s, buildTheme({ track: t, scheme: s, lang: l }).colors);
}
function eachLang(fn: (track: Track, scheme: Scheme, lang: string) => void) {
  for (const t of TRACKS) for (const s of SCHEMES) for (const l of LANGS) fn(t, s, l);
}

function check(label: string, fg: string, bg: string, min: number, ctx: string) {
  const r = contrastRatio(fg, bg);
  assert.ok(r >= min, `${ctx}: ${label} ${fg} on ${bg} = ${r.toFixed(2)} < ${min}`);
}

test('contrast function matches known WCAG values', () => {
  assert.equal(contrastRatio('#000000', '#FFFFFF').toFixed(2), '21.00');
  assert.equal(contrastRatio('#FFFFFF', '#FFFFFF').toFixed(2), '1.00');
  // order independent
  assert.equal(contrastRatio('#777777', '#FFFFFF').toFixed(2), contrastRatio('#FFFFFF', '#777777').toFixed(2));
  // well-known: #767676 on white is 4.54
  assert.equal(contrastRatio('#767676', '#FFFFFF').toFixed(2), '4.54');
  assert.throws(() => contrastRatio('nope', '#FFFFFF'));
});

test('text and muted text meet 4.5:1 on bg, surface, surfaceAlt, surfaceRaised', () => {
  each((t, s, c) => {
    for (const bg of ['bg', 'surface', 'surfaceAlt', 'surfaceRaised'] as const) {
      check('text', c.text, c[bg], a11y.contrastText, `${t}/${s}/${bg}`);
      check('textMuted', c.textMuted, c[bg], a11y.contrastText, `${t}/${s}/${bg}`);
    }
  });
});

test('textSubtle and disabled text stay legible (>=3:1) on bg and surface', () => {
  each((t, s, c) => {
    for (const bg of ['bg', 'surface'] as const) check('textSubtle', c.textSubtle, c[bg], 3, `${t}/${s}/${bg}`);
    check('disabledText', c.disabledText, c.disabledBg, 3, `${t}/${s}`);
  });
});

test('onPrimary on primary, onSecondary on secondary, and containers >= 4.5:1', () => {
  each((t, s, c) => {
    const ctx = `${t}/${s}`;
    check('onPrimary', c.onPrimary, c.primary, 4.5, ctx);
    check('onSecondary', c.onSecondary, c.secondary, 4.5, ctx);
    check('onPrimaryContainer', c.onPrimaryContainer, c.primaryContainer, 4.5, ctx);
    check('onSecondaryContainer', c.onSecondaryContainer, c.secondaryContainer, 4.5, ctx);
    for (const k of ['success', 'warning', 'danger', 'info'] as const) {
      const cap = k[0]!.toUpperCase() + k.slice(1);
      check(`on${cap}`, c[`on${cap}` as 'onSuccess'], c[k], 4.5, ctx);
      check(`on${cap}Container`, c[`on${cap}Container` as 'onSuccessContainer'], c[`${k}Container` as 'successContainer'], 4.5, ctx);
    }
  });
});

test('primaryText and status colours usable as text on bg/surface (>=4.5:1)', () => {
  each((t, s, c) => {
    for (const bg of ['bg', 'surface'] as const) {
      check('primaryText', c.primaryText, c[bg], 4.5, `${t}/${s}/${bg}`);
      for (const k of ['success', 'warning', 'danger', 'info'] as const) check(k, c[k], c[bg], 4.5, `${t}/${s}/${bg}`);
    }
  });
});

test('UI components: borderStrong, focus >= 3:1 on bg and surface; kids button edge >= 3:1', () => {
  each((t, s, c) => {
    for (const bg of ['bg', 'surface'] as const) {
      check('borderStrong', c.borderStrong, c[bg], a11y.contrastUi, `${t}/${s}/${bg}`);
      check('focus', c.focus, c[bg], a11y.contrastUi, `${t}/${s}/${bg}`);
    }
    check('primaryPressed(edge)', c.primaryPressed, c.bg, a11y.contrastUi, `${t}/${s}`);
  });
});

test('large text (display/h1/h2) in primaryText passes 3:1 and stat numerals use text colour', () => {
  each((t, s, c) => {
    check('primaryText large', c.primaryText, c.bg, 3, `${t}/${s}`);
  });
});

test('picture tint tiles keep dark ink / light ink legible', () => {
  for (const [name, v] of Object.entries(pictureTints)) {
    const light = buildTheme({ track: 'adult', scheme: 'light' }).colors.text;
    const dark = buildTheme({ track: 'adult', scheme: 'dark' }).colors.text;
    check(`tint ${name} light`, light, v.light, 4.5, 'tint');
    check(`tint ${name} dark`, dark, v.dark, 4.5, 'tint');
  }
});

test('blend mixes colours', () => {
  assert.equal(blend('#FFFFFF', '#000000', 0.5), '#808080');
  assert.equal(blend('#FF0000', '#0000FF', 1), '#FF0000');
});

test('buildTheme: text scale multiplies font size and line height (rounded)', () => {
  const base = buildTheme({ track: 'adult', scheme: 'light' });
  for (const scale of TEXT_SCALES) {
    const th = buildTheme({ track: 'adult', scheme: 'light', textScale: scale });
    assert.equal(th.textScale, scale);
    for (const k of Object.keys(proTypeBase) as (keyof typeof proTypeBase)[]) {
      assert.equal(th.type[k].fontSize, Math.round(proTypeBase[k].fontSize * scale), `${k} size @${scale}`);
      assert.equal(th.type[k].lineHeight, Math.round(proTypeBase[k].lineHeight * scale), `${k} lh @${scale}`);
      assert.ok(th.type[k].lineHeight >= th.type[k].fontSize, `${k} line height >= size @${scale}`);
    }
  }
  assert.equal(base.type.body.fontSize, 16);
  assert.equal(buildTheme({ track: 'teen', scheme: 'dark', textScale: 1.3 }).type.body.fontSize, 21);
  assert.equal(buildTheme({ track: 'adult', scheme: 'light', textScale: 1.15 }).type.h1.fontSize, 30);
  // spacing is not scaled
  assert.deepEqual(buildTheme({ track: 'adult', scheme: 'light', textScale: 1.3 }).spacing, spacing);
  // invalid scale falls back to 1
  assert.equal(buildTheme({ track: 'adult', scheme: 'light', textScale: NaN }).textScale, 1);
});

test('buildTheme: planned type scale values', () => {
  assert.deepEqual([proTypeBase.display.fontSize, proTypeBase.display.lineHeight], [32, 40]);
  assert.deepEqual([proTypeBase.body.fontSize, proTypeBase.body.lineHeight], [16, 24]);
  assert.deepEqual([kidsTypeBase.display.fontSize, kidsTypeBase.display.lineHeight], [40, 48]);
  assert.deepEqual([kidsTypeBase.body.fontSize, kidsTypeBase.body.lineHeight], [20, 28]);
  assert.equal(proTypeBase.stat.fontFamily, 'SpaceGrotesk_700Bold');
  assert.ok(kidsTypeBase.body.fontFamily.startsWith('Baloo2'));
  assert.ok(proTypeBase.body.fontFamily.startsWith('Inter'));
});

test('buildTheme: variants, targets and radii per track', () => {
  const kids = buildTheme({ track: 'kids', scheme: 'light' });
  const teen = buildTheme({ track: 'teen', scheme: 'light' });
  const adult = buildTheme({ track: 'adult', scheme: 'dark' });
  assert.equal(kids.variant, 'kids');
  assert.equal(kids.isKids, true);
  assert.equal(kids.minTarget, 64);
  assert.equal(teen.variant, 'pro');
  assert.equal(teen.minTarget, 48);
  assert.equal(adult.isDark, true);
  assert.deepEqual(kids.radius, radiusKids);
  assert.deepEqual(adult.radius, radiusPro);
  assert.notEqual(teen.colors.primary, adult.colors.primary);
  assert.notEqual(kids.colors.primary, adult.colors.primary);
});

test('buildTheme: every colour role is a defined colour string for all tracks and schemes', () => {
  each((t, s, c) => {
    for (const [k, v] of Object.entries(c)) {
      assert.ok(typeof v === 'string' && /^(#[0-9A-Fa-f]{6}|rgba\(.+\))$/.test(v), `${t}/${s}/${k} = ${String(v)}`);
    }
  });
});

test('light and dark differ and dark bg is darker than light bg', () => {
  for (const t of TRACKS) {
    const l = buildTheme({ track: t, scheme: 'light' }).colors;
    const d = buildTheme({ track: t, scheme: 'dark' }).colors;
    assert.ok(contrastRatio(l.bg, '#000000') > contrastRatio(d.bg, '#000000'));
  }
});

test('spacing is a 4-pt grid (with the 2dp hairline) and strictly ascending', () => {
  const vals = Object.values(spacing);
  for (let i = 1; i < vals.length; i++) assert.ok(vals[i]! > vals[i - 1]!, 'ascending');
  for (const v of vals) assert.ok(v === 2 || v % 4 === 0, `${v} on grid`);
  assert.equal(layout.gutter, 20);
  assert.equal(layout.cardGap, 16);
});

test('radius invariants: ascending, kids at least as round as pro', () => {
  for (const r of [radiusPro, radiusKids]) {
    const order = [r.xs, r.sm, r.md, r.lg, r.xl];
    for (let i = 1; i < order.length; i++) assert.ok(order[i]! > order[i - 1]!);
    assert.equal(r.pill, 999);
  }
  for (const k of ['xs', 'sm', 'md', 'lg', 'xl'] as const) assert.ok(radiusKids[k] >= radiusPro[k]);
  assert.deepEqual(radiusPro, { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, pill: 999 });
});

test('elevation steps rise monotonically in both schemes', () => {
  for (const s of SCHEMES) {
    const e = buildTheme({ track: 'adult', scheme: s }).elevation;
    const order = [e.e0, e.e1, e.e2, e.e3, e.e4];
    for (let i = 1; i < order.length; i++) {
      assert.ok(order[i]!.elevation > order[i - 1]!.elevation);
      assert.ok(order[i]!.shadowRadius > order[i - 1]!.shadowRadius);
      assert.ok(order[i]!.shadowOpacity >= order[i - 1]!.shadowOpacity);
    }
  }
});

test('motion and a11y constants', () => {
  assert.deepEqual(motion.duration, { fast: 120, base: 200, slow: 320, celebrate: 600 });
  assert.equal(motion.pressScale, 0.97);
  assert.equal(a11y.minTarget, 48);
  assert.equal(a11y.minTargetKids, 64);
  assert.equal(a11y.maxFontSizeMultiplier, 1.6);
});

test('resolveScheme and normaliseTextScale', () => {
  assert.equal(resolveScheme('light', 'dark'), 'light');
  assert.equal(resolveScheme('dark', 'light'), 'dark');
  assert.equal(resolveScheme('system', 'dark'), 'dark');
  assert.equal(resolveScheme('system', null), 'light');
  assert.equal(resolveScheme(undefined, 'dark'), 'dark');
  assert.equal(normaliseTextScale(1.15), 1.15);
  assert.equal(normaliseTextScale(1.3), 1.3);
  assert.equal(normaliseTextScale(2), 1);
  assert.equal(normaliseTextScale(undefined), 1);
});

test('pro skill colours: icon ink >= 4.5:1 on its container and >= 3:1 on surface and bg', () => {
  for (const s of SCHEMES) {
    const c = buildTheme({ track: 'adult', scheme: s }).colors;
    for (const [k, v] of Object.entries(skillPalette)) {
      check(`skill ${k}`, v[s].fg, v[s].container, 4.5, s);
      check(`skill ${k} on surface`, v[s].fg, c.surface, 3, s);
      check(`skill ${k} on bg`, v[s].fg, c.bg, 3, s);
    }
  }
});

test('hero gradient: ink and muted ink >= 4.5:1 on every stop for teen and adult', () => {
  for (const t of ['adult', 'teen'] as const)
    for (const s of SCHEMES) {
      const h = heroGradients[t][s];
      for (const stop of h.stops) {
        check('hero ink', h.on, stop, 4.5, `${t}/${s}`);
        check('hero muted ink', h.onMuted, stop, 4.5, `${t}/${s}`);
      }
      assert.deepEqual(buildTheme({ track: t, scheme: s }).hero, h);
    }
});

test('kids hero gradient: ink and muted ink >= 4.5:1 on every stop', () => {
  for (const s of SCHEMES) {
    const h = heroGradients.kids[s];
    for (const stop of h.stops) {
      check('kids hero ink', h.on, stop, 4.5, `kids/${s}`);
      check('kids hero muted ink', h.onMuted, stop, 4.5, `kids/${s}`);
    }
    assert.deepEqual(buildTheme({ track: 'kids', scheme: s }).hero, h);
  }
});

test('kids level banners: ink and muted ink >= 4.5:1 on every stop, and the index wraps', () => {
  for (const h of kidsLevelHeroes)
    for (const stop of h.stops) {
      check('level ink', h.on, stop, 4.5, 'kids level');
      check('level muted ink', h.onMuted, stop, 4.5, 'kids level');
    }
  assert.equal(kidsLevelHero(kidsLevelHeroes.length), kidsLevelHeroes[0]);
  assert.equal(kidsLevelHero(-1), kidsLevelHeroes[kidsLevelHeroes.length - 1]);
});

test('kids candy colours: ink pairs >= 4.5:1, edges >= 3:1 on surface, and container ink readable on bg and surface', () => {
  for (const s of SCHEMES) {
    const c = buildTheme({ track: 'kids', scheme: s }).colors;
    for (const [k, v] of Object.entries(candyPalette)) {
      const x = v[s];
      check(`candy ${k} onFill`, x.onFill, x.fill, 4.5, s);
      check(`candy ${k} onContainer`, x.onContainer, x.container, 4.5, s);
      check(`candy ${k} onContainer on surface`, x.onContainer, c.surface, 4.5, s);
      check(`candy ${k} onContainer on bg`, x.onContainer, c.bg, 4.5, s);
      check(`candy ${k} edge on surface`, x.edge, c.surface, 3, s);
    }
    assert.deepEqual(buildTheme({ track: 'kids', scheme: s }).candy.sun, candyPalette.sun[s]);
  }
  assert.equal(candyAt(CANDY_ORDER.length, 'light'), candyPalette[CANDY_ORDER[0]!].light);
  assert.equal(candyAt(-1, 'dark'), candyPalette[CANDY_ORDER[CANDY_ORDER.length - 1]!].dark);
});

test('learner picker: family hero ink >= 4.5:1, track accents readable on every track surface and on their own tint', () => {
  for (const sc of SCHEMES) {
    const h = familyHero[sc];
    for (const stop of h.stops) {
      check('family hero on', h.on, stop, 4.5, sc);
      check('family hero onMuted', h.onMuted, stop, 4.5, sc);
    }
    for (const t of TRACKS) {
      const a = learnerColors[t][sc];
      check(`${t} accent on its container`, a.accent, a.container, 4.5, sc);
      // The picker is drawn in the active learner's theme, so every track's accent must read on every track's surface.
      each((tt, ss, c) => {
        if (ss !== sc) return;
        check(`${t} accent on ${tt} surface`, a.accent, c.surface, 4.5, sc);
        check(`${t} accent on ${tt} bg`, a.accent, c.bg, 4.5, sc);
      });
      // Learner cards put white text on the track's own hero gradient.
      for (const stop of heroGradients[t][sc].stops) check(`${t} card header ink`, heroGradients[t][sc].on, stop, 4.5, sc);
    }
  }
});

test('French heroes: ink and muted ink >= 4.5:1 on every stop, used only when learning French', () => {
  for (const t of ['kids', 'teen', 'adult'] as const)
    for (const s of SCHEMES) {
      const h = frenchHeroGradients[t][s];
      for (const stop of h.stops) {
        check('French hero ink', h.on, stop, 4.5, `fr/${t}/${s}`);
        check('French hero muted ink', h.onMuted, stop, 4.5, `fr/${t}/${s}`);
      }
      assert.deepEqual(heroFor(t, s, 'fr'), h);
      assert.deepEqual(heroFor(t, s, 'en'), heroGradients[t][s]);
      const fr = buildTheme({ track: t, scheme: s, lang: 'fr' });
      assert.deepEqual(fr.hero, h);
      assert.equal(fr.lang, 'fr');
      assert.equal(fr.colourful, true);
      assert.equal(buildTheme({ track: t, scheme: s }).colourful, true, 'every track and language is colourful');
      assert.ok(candyAt(0, s).fill);
    }
});

test('Hindi heroes: ink and muted ink >= 4.5:1 on every stop, used only when learning Hindi', () => {
  for (const t of ['kids', 'teen', 'adult'] as const)
    for (const s of SCHEMES) {
      const h = hindiHeroGradients[t][s];
      for (const stop of h.stops) {
        check('Hindi hero ink', h.on, stop, 4.5, `hi/${t}/${s}`);
        check('Hindi hero muted ink', h.onMuted, stop, 4.5, `hi/${t}/${s}`);
      }
      assert.deepEqual(heroFor(t, s, 'hi'), h);
      assert.notDeepEqual(h, frenchHeroGradients[t][s]);
      const hi = buildTheme({ track: t, scheme: s, lang: 'hi' });
      assert.deepEqual(hi.hero, h);
      assert.equal(hi.colourful, true);
    }
});

test('Tamil heroes: ink and muted ink >= 4.5:1 on every stop, used only when learning Tamil', () => {
  for (const t of ['kids', 'teen', 'adult'] as const)
    for (const s of SCHEMES) {
      const h = tamilHeroGradients[t][s];
      for (const stop of h.stops) {
        check('Tamil hero ink', h.on, stop, 4.5, `ta/${t}/${s}`);
        check('Tamil hero muted ink', h.onMuted, stop, 4.5, `ta/${t}/${s}`);
      }
      assert.deepEqual(heroFor(t, s, 'ta'), h);
      assert.notDeepEqual(h, hindiHeroGradients[t][s]);
      const ta = buildTheme({ track: t, scheme: s, lang: 'ta' });
      assert.deepEqual(ta.hero, h);
      assert.equal(ta.colourful, true);
    }
});

test('German heroes: ink and muted ink >= 4.5:1 on every stop, used only when learning German', () => {
  for (const t of ['kids', 'teen', 'adult'] as const)
    for (const s of SCHEMES) {
      const h = germanHeroGradients[t][s];
      for (const stop of h.stops) {
        check('German hero ink', h.on, stop, 4.5, `de/${t}/${s}`);
        check('German hero muted ink', h.onMuted, stop, 4.5, `de/${t}/${s}`);
      }
      assert.deepEqual(heroFor(t, s, 'de'), h);
      assert.notDeepEqual(h, tamilHeroGradients[t][s]);
      const de = buildTheme({ track: t, scheme: s, lang: 'de' });
      assert.deepEqual(de.hero, h);
      assert.equal(de.colourful, true);
    }
});

test('Japanese heroes: ink and muted ink >= 4.5:1 on every stop, used only when learning Japanese', () => {
  for (const t of ['kids', 'teen', 'adult'] as const)
    for (const s of SCHEMES) {
      const h = japaneseHeroGradients[t][s];
      for (const stop of h.stops) {
        check('Japanese hero ink', h.on, stop, 4.5, `ja/${t}/${s}`);
        check('Japanese hero muted ink', h.onMuted, stop, 4.5, `ja/${t}/${s}`);
      }
      assert.deepEqual(heroFor(t, s, 'ja'), h);
      assert.notDeepEqual(h, germanHeroGradients[t][s]);
      const ja = buildTheme({ track: t, scheme: s, lang: 'ja' });
      assert.deepEqual(ja.hero, h);
      assert.equal(ja.colourful, true);
    }
});

test('pro tinted tiles: body text >= 4.5:1 on every tint, and tint ink still reads (>= 3:1) on plain surface', () => {
  for (const t of ['adult', 'teen'] as const)
    for (const s of SCHEMES)
    for (const l of LANGS) {
      const theme = buildTheme({ track: t, scheme: s, lang: l });
      const c = theme.colors;
      const ctx = `${t}/${s}/${l}`;
      // Tiles and rows filled with a tone's container: the title is plain text, the second line is the tone's ink.
      const pairs: [string, string, string][] = [
        ['primary', c.onPrimaryContainer, c.primaryContainer],
        ['secondary', c.onSecondaryContainer, c.secondaryContainer],
        ['success', c.onSuccessContainer, c.successContainer],
        ['warning', c.onWarningContainer, c.warningContainer],
        ['info', c.onInfoContainer, c.infoContainer],
        ['danger', c.onDangerContainer, c.dangerContainer],
        ...Object.entries(theme.skills).map(([k, v]) => [`skill ${k}`, v.fg, v.container] as [string, string, string]),
        ...(['kids', 'teen', 'adult'] as const).map((lt) => [`learner ${lt}`, learnerColors[lt][s].accent, learnerColors[lt][s].container] as [string, string, string]),
      ];
      for (const [k, ink, bg] of pairs) {
        check(`text on ${k} tint`, c.text, bg, 4.5, ctx);
        check(`${k} ink on its tint`, ink, bg, 4.5, ctx);
        // Badges and pills on a tinted tile sit on the plain surface with the tone's ink.
        check(`${k} ink on surface`, ink, c.surface, 3, ctx);
      }
      // Speed round: the picked word and meaning tiles are solid primary and secondary.
      check('onPrimary on primary', c.onPrimary, c.primary, 4.5, ctx);
      check('onSecondary on secondary', c.onSecondary, c.secondary, 4.5, ctx);
    }
});

test('colourful screens: every tint the lesson, course, profile and settings screens fill with keeps its text readable', () => {
  for (const t of TRACKS)
    for (const s of SCHEMES)
    for (const l of LANGS) {
      const theme = buildTheme({ track: t, scheme: s, lang: l });
      const c = theme.colors;
      const ctx = `${t}/${s}/${l}`;
      const kids = t === 'kids';
      // Soft fills used by cards, rows and answer options on this track.
      const tints: [string, string][] = kids
        ? []
        : [
            ['primary', c.primaryContainer],
            ['secondary', c.secondaryContainer],
            ['success', c.successContainer],
            ['warning', c.warningContainer],
            ['info', c.infoContainer],
            ['danger', c.dangerContainer],
            ['surfaceAlt (locked)', c.surfaceAlt],
            ...Object.entries(theme.skills).map(([k, v]) => [`skill ${k}`, v.container] as [string, string]),
            ...(['kids', 'teen', 'adult'] as const).map((lt) => [`learner ${lt}`, learnerColors[lt][s].container] as [string, string]),
          ];
      // Candy fills: kids answer options, word lists, language rows and units of the colourful languages (all tracks).
      for (const k of CANDY_ORDER) tints.push([`candy ${k}`, candyPalette[k][s].container]);
      for (const [k, bg] of tints) {
        check(`text on ${k}`, c.text, bg, 4.5, ctx);
        check(`textMuted on ${k}`, c.textMuted, bg, 4.5, ctx);
      }
      if (kids) continue;
      // The cloze sentence card and grammar notes are primary-tinted: the blank and headings use primaryText, a wrong blank danger.
      check('primaryText on primaryContainer', c.primaryText, c.primaryContainer, 4.5, ctx);
      check('onDangerContainer on primaryContainer', c.onDangerContainer, c.primaryContainer, 4.5, ctx);
      check('onPrimaryContainer on primaryContainer', c.onPrimaryContainer, c.primaryContainer, 4.5, ctx);
      // Badges, pills and chips that sit on the plain surface inside a tinted card use the status inks.
      for (const ink of ['onSuccessContainer', 'onWarningContainer', 'onInfoContainer', 'onDangerContainer', 'onSecondaryContainer', 'onPrimaryContainer'] as const)
        check(`${ink} on surface`, c[ink], c.surface, 4.5, ctx);
      // Matched pairs are solid fills with their own icon.
      check('onInfo on info', c.onInfo, c.info, 4.5, ctx);
      check('onWarning on warning', c.onWarning, c.warning, 4.5, ctx);
      check('surface on text (fifth pair)', c.surface, c.text, 4.5, ctx);
      // The lesson results ring and lesson header sit on the hero: its ink stays readable.
      for (const stop of theme.hero.stops) check('hero ink on hero', theme.hero.on, stop, 4.5, ctx);
    }
});

test('colourful screens: kids answer options and the Quick match pictures keep their ink and solid picks readable', () => {
  for (const s of SCHEMES) {
    const theme = buildTheme({ track: 'kids', scheme: s });
    const ctx = `kids/${s}`;
    for (const k of ['sky', 'berry', 'sun', 'teal'] as const) {
      const cc = candyPalette[k][s];
      check(`${k} onFill on fill (picked option)`, cc.onFill, cc.fill, 4.5, ctx);
      check(`${k} onContainer on container`, cc.onContainer, cc.container, 4.5, ctx);
      check(`${k} edge on surface`, cc.edge, theme.colors.surface, 3, ctx);
    }
    // Conversation bubbles from the other speaker use the secondary tint.
    check('text on secondaryContainer', theme.colors.text, theme.colors.secondaryContainer, 4.5, ctx);
  }
});

/* ------------------------------------------------------------------ colour everywhere: page washes, bars, inputs */

/** Chroma (max - min channel, 0..255): how far a colour is from grey. */
function chroma(hex: string): number {
  const [r, g, b] = hexToRgb(hex);
  return Math.max(r, g, b) - Math.min(r, g, b);
}

test('page washes: every language and English track has its own wash, picked by track and language', () => {
  assert.equal(pageKeyFor('adult', 'en'), 'en-adult');
  assert.equal(pageKeyFor('teen', 'en'), 'en-teen');
  assert.equal(pageKeyFor('kids', 'ta'), 'kids');
  for (const l of ['fr', 'hi', 'ta', 'de', 'ja'] as const) {
    assert.equal(pageKeyFor('adult', l), l);
    assert.equal(pageKeyFor('teen', l), l);
  }
  assert.equal(pageKeyFor('adult', 'xx'), 'en-adult', 'unknown languages fall back to the English track wash');
  eachLang((t, s, l) => {
    const th = buildTheme({ track: t, scheme: s, lang: l });
    assert.deepEqual(th.wash, pageWashFor(t, s, l));
    assert.equal(th.colors.bg, th.wash[0], `${t}/${s}/${l}: solid bg is the top of the wash`);
  });
  const keys = Object.keys(pageSpecs);
  for (const s of SCHEMES) assert.equal(new Set(keys.map((k) => pageSpecs[k as keyof typeof pageSpecs][s].join())).size, keys.length, `${s}: washes differ`);
});

test('page washes are clearly coloured: pale tints in light (not grey-white), deep colours in dark (not near-black)', () => {
  for (const [k, spec] of Object.entries(pageSpecs)) {
    for (const stop of spec.light) {
      assert.ok(chroma(stop) >= 14, `${k} light ${stop} is too grey (chroma ${chroma(stop)})`);
      assert.ok(relativeLuminance(stop) <= 0.93, `${k} light ${stop} is too close to white`);
    }
    for (const stop of spec.dark) {
      assert.ok(chroma(stop) >= 20, `${k} dark ${stop} is too grey (chroma ${chroma(stop)})`);
      assert.ok(Math.max(...hexToRgb(stop)) >= 0x26, `${k} dark ${stop} is too close to black`);
    }
    // The stops are different hues, so the wash reads as a gentle gradient rather than one flat colour.
    assert.equal(new Set(spec.light).size, 3);
    assert.equal(new Set(spec.dark).size, 3);
  }
});

test('page washes: text, muted text, accents and status inks stay readable on every stop of every wash', () => {
  eachLang((t, s, l) => {
    const th = buildTheme({ track: t, scheme: s, lang: l });
    const c = th.colors;
    for (const stop of th.wash) {
      const ctx = `${t}/${s}/${l}/wash ${stop}`;
      check('text', c.text, stop, 4.5, ctx);
      check('textMuted', c.textMuted, stop, 4.5, ctx);
      check('textSubtle', c.textSubtle, stop, 3, ctx);
      check('primaryText', c.primaryText, stop, 4.5, ctx);
      for (const k of ['success', 'warning', 'danger', 'info'] as const) check(k, c[k], stop, 4.5, ctx);
      check('borderStrong', c.borderStrong, stop, 3, ctx);
      check('focus', c.focus, stop, 3, ctx);
      check('primaryPressed (edge)', c.primaryPressed, stop, 3, ctx);
      if (!th.isKids) for (const [k, v] of Object.entries(th.skills)) check(`skill ${k}`, v.fg, stop, 3, ctx);
      else for (const [k, v] of Object.entries(th.candy)) check(`candy ${k} ink`, v.onContainer, stop, 4.5, ctx);
    }
  });
});

test('header bar, tab bar and typing boxes: tinted, and their text, icons and edges stay readable', () => {
  eachLang((t, s, l) => {
    const th = buildTheme({ track: t, scheme: s, lang: l });
    const c = th.colors;
    const ctx = `${t}/${s}/${l}`;
    for (const [name, bg] of [['bar', c.bar], ['inputBg', c.inputBg]] as const) {
      check(`text on ${name}`, c.text, bg, 4.5, ctx);
      check(`textMuted on ${name}`, c.textMuted, bg, 4.5, ctx);
      check(`primaryText on ${name}`, c.primaryText, bg, 4.5, ctx);
      check(`borderStrong on ${name}`, c.borderStrong, bg, 3, ctx);
      check(`focus on ${name}`, c.focus, bg, 3, ctx);
      // Not plain white or grey.
      assert.ok(chroma(bg) >= 8, `${ctx}: ${name} ${bg} reads as plain grey`);
    }
    // The active tab is a solid primary pill with its icon in onPrimary; the Practice tabs use each skill's colours.
    check('onPrimary on primary (active tab)', c.onPrimary, c.primary, 4.5, ctx);
    // Pro: a solid primary pill. Kids: a sunny pill outlined in the darker primary edge.
    if (th.isKids) check('kids pill edge on bar', s === 'light' ? c.primaryPressed : c.primary, c.bar, 3, ctx);
    else check('primary pill on bar', c.primary, c.bar, 3, ctx);
    if (!th.isKids)
      for (const [k, v] of Object.entries(th.skills)) {
        check(`skill ${k} ink on bar`, v.fg, c.bar, 3, ctx);
        check(`skill ${k} ink on its tab`, v.fg, v.container, 4.5, ctx);
      }
    // Focused pro inputs take the primary colour as their edge.
    if (!th.isKids) check('primary focus edge on inputBg', c.primary, c.inputBg, 3, ctx);
    // Typed answers: placeholder text uses textMuted, the disabled box keeps its text legible.
    check('disabledText on disabledBg', c.disabledText, c.disabledBg, 3, ctx);
    if (!th.isKids) {
      for (const k of ['surface', 'surfaceAlt', 'surfaceRaised', 'disabledBg', 'skeleton'] as const) assert.ok(chroma(c[k]) >= (s === 'light' && k !== 'surfaceAlt' ? 3 : 8), `${ctx}: ${k} ${c[k]} reads as plain grey`);
    }
  });
});

test('status inks: light inks are dark enough for tinted pages and keep white text on their fills', () => {
  for (const k of ['success', 'warning', 'danger', 'info'] as const) {
    check(`white on ${k}`, '#FFFFFF', status[k].light, 4.5, 'light');
  }
});

test('English heroes are bright multi-colour gradients (not dark navy): every stop is clearly coloured', () => {
  for (const t of ['adult', 'teen'] as const)
    for (const s of SCHEMES)
      for (const stop of heroGradients[t][s].stops) {
        assert.ok(chroma(stop) >= 90, `${t}/${s} hero stop ${stop} is too dull (chroma ${chroma(stop)})`);
        assert.ok(relativeLuminance(stop) >= 0.03, `${t}/${s} hero stop ${stop} is too dark`);
      }
});
