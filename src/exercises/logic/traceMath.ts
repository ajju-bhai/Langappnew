/**
 * Pure geometry helpers for the letter-tracing exercise (no React / RN imports, unit-tested in tests/kidsTrace.test.ts).
 * Coordinates are in the exercise's 300x330 box.
 */
export interface Pt {
  x: number;
  y: number;
}

export const TRACE_BOX = { width: 300, height: 330 } as const;

const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);

const quad = (p0: Pt, p1: Pt, p2: Pt, t: number): Pt => {
  const u = 1 - t;
  return { x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x, y: u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y };
};

const cubic = (p0: Pt, p1: Pt, p2: Pt, p3: Pt, t: number): Pt => {
  const u = 1 - t;
  const a = u * u * u;
  const b = 3 * u * u * t;
  const c = 3 * u * t * t;
  const d = t * t * t;
  return { x: a * p0.x + b * p1.x + c * p2.x + d * p3.x, y: a * p0.y + b * p1.y + c * p2.y + d * p3.y };
};

const CURVE_STEPS = 24;

/**
 * Parse an SVG path (commands M L H V Q C Z, absolute or relative) into a polyline of sub-paths.
 * Curves are flattened into CURVE_STEPS segments. Unknown commands (e.g. arcs) are skipped safely.
 */
export function pathToPolylines(d: string): Pt[][] {
  const tokens = d.match(/[a-zA-Z]|-?\d*\.?\d+(?:e[-+]?\d+)?/g) ?? [];
  const out: Pt[][] = [];
  let cur: Pt[] = [];
  let pos: Pt = { x: 0, y: 0 };
  let start: Pt = { x: 0, y: 0 };
  let cmd = '';
  let i = 0;

  const isCmd = (s: string | undefined) => s !== undefined && /^[a-zA-Z]$/.test(s);
  const num = (): number => {
    const v = Number(tokens[i++]);
    return Number.isFinite(v) ? v : 0;
  };
  const hasNum = () => i < tokens.length && !isCmd(tokens[i]);
  const push = (p: Pt) => {
    cur.push(p);
    pos = p;
  };
  const flush = () => {
    if (cur.length > 0) out.push(cur);
    cur = [];
  };

  while (i < tokens.length) {
    if (isCmd(tokens[i])) cmd = tokens[i++]!;
    else if (cmd === '') {
      i++;
      continue;
    }
    const rel = cmd === cmd.toLowerCase();
    const ox = rel ? pos.x : 0;
    const oy = rel ? pos.y : 0;
    switch (cmd.toUpperCase()) {
      case 'M': {
        if (!hasNum()) break;
        flush();
        const p = { x: ox + num(), y: oy + num() };
        start = p;
        push(p);
        cmd = rel ? 'l' : 'L'; // implicit lineto after moveto
        break;
      }
      case 'L': {
        if (!hasNum()) break;
        push({ x: ox + num(), y: oy + num() });
        break;
      }
      case 'H': {
        if (!hasNum()) break;
        push({ x: ox + num(), y: pos.y });
        break;
      }
      case 'V': {
        if (!hasNum()) break;
        push({ x: pos.x, y: oy + num() });
        break;
      }
      case 'Q': {
        if (!hasNum()) break;
        const p0 = pos;
        const c = { x: ox + num(), y: oy + num() };
        const p = { x: ox + num(), y: oy + num() };
        for (let s = 1; s <= CURVE_STEPS; s++) cur.push(quad(p0, c, p, s / CURVE_STEPS));
        pos = p;
        break;
      }
      case 'C': {
        if (!hasNum()) break;
        const p0 = pos;
        const c1 = { x: ox + num(), y: oy + num() };
        const c2 = { x: ox + num(), y: oy + num() };
        const p = { x: ox + num(), y: oy + num() };
        for (let s = 1; s <= CURVE_STEPS; s++) cur.push(cubic(p0, c1, c2, p, s / CURVE_STEPS));
        pos = p;
        break;
      }
      case 'Z': {
        if (cur.length > 0) push({ ...start });
        break;
      }
      default: {
        // Unsupported command: skip its numeric arguments.
        while (hasNum()) i++;
        if (!hasNum() && !isCmd(tokens[i])) i++;
      }
    }
    // Guard against a command with no arguments making no progress.
    if (cmd.toUpperCase() === 'Z') cmd = '';
  }
  flush();
  return out;
}

/** Resample a polyline into points spaced `step` apart (always includes both ends). */
export function resample(line: readonly Pt[], step: number): Pt[] {
  if (line.length === 0) return [];
  const out: Pt[] = [line[0]!];
  let carry = 0;
  for (let k = 1; k < line.length; k++) {
    const a = line[k - 1]!;
    const b = line[k]!;
    const len = dist(a, b);
    if (len === 0) continue;
    let d = step - carry;
    while (d <= len) {
      const t = d / len;
      out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
      d += step;
    }
    carry = len - (d - step);
  }
  const last = line[line.length - 1]!;
  const tail = out[out.length - 1]!;
  if (dist(tail, last) > 0.01) out.push(last);
  return out;
}

/** Evenly spaced sample points along every stroke path. */
export function sampleStrokes(strokes: readonly string[], step = 6): Pt[] {
  const pts: Pt[] = [];
  for (const d of strokes) for (const line of pathToPolylines(d)) pts.push(...resample(line, step));
  return pts;
}

/** Start point (first point) of each stroke, in drawing order. */
export function strokeStarts(strokes: readonly string[]): Pt[] {
  const out: Pt[] = [];
  for (const d of strokes) {
    const first = pathToPolylines(d)[0]?.[0];
    if (first) out.push(first);
  }
  return out;
}

/** Total length of all strokes (used by tests and sanity checks). */
export function strokesLength(strokes: readonly string[]): number {
  let total = 0;
  for (const d of strokes)
    for (const line of pathToPolylines(d)) for (let k = 1; k < line.length; k++) total += dist(line[k - 1]!, line[k]!);
  return total;
}

export const DEFAULT_TOLERANCE = 26;

/**
 * Coverage of the guide by the child's drawing, 0..1.
 *  - recall: fraction of guide sample points that have a drawn point within `tolerance`.
 *  - precision: fraction of drawn points that lie within `tolerance * 2` of the guide.
 * Scribbling everywhere would trivially maximise recall, so the result is scaled down when precision is
 * below 0.5: coverage = recall * min(1, precision / 0.5).
 * `drawn` should already be densified (see `densify`) so fast finger movement does not leave gaps.
 */
export function traceCoverage(guide: readonly Pt[], drawn: readonly Pt[], tolerance = DEFAULT_TOLERANCE): number {
  if (guide.length === 0 || drawn.length === 0) return 0;
  const tol2 = tolerance * tolerance;
  let hit = 0;
  for (const g of guide) {
    for (const p of drawn) {
      const dx = g.x - p.x;
      const dy = g.y - p.y;
      if (dx * dx + dy * dy <= tol2) {
        hit++;
        break;
      }
    }
  }
  const recall = hit / guide.length;
  const loose2 = tolerance * 2 * (tolerance * 2);
  let near = 0;
  for (const p of drawn) {
    for (const g of guide) {
      const dx = g.x - p.x;
      const dy = g.y - p.y;
      if (dx * dx + dy * dy <= loose2) {
        near++;
        break;
      }
    }
  }
  const precision = near / drawn.length;
  return Math.max(0, Math.min(1, recall * Math.min(1, precision / 0.5)));
}

/** Insert points so no two consecutive points of a stroke are further apart than `maxGap`. */
export function densify(stroke: readonly Pt[], maxGap = 6): Pt[] {
  if (stroke.length < 2) return [...stroke];
  const out: Pt[] = [stroke[0]!];
  for (let k = 1; k < stroke.length; k++) {
    const a = stroke[k - 1]!;
    const b = stroke[k]!;
    const len = dist(a, b);
    const n = Math.ceil(len / maxGap);
    for (let s = 1; s <= n; s++) out.push({ x: a.x + ((b.x - a.x) * s) / n, y: a.y + ((b.y - a.y) * s) / n });
  }
  return out;
}

/** Convert strokes (arrays of points) to an SVG path string. Single points become a tiny dot. */
export function pointsToPath(points: readonly Pt[]): string {
  if (points.length === 0) return '';
  const r = (n: number) => Math.round(n * 10) / 10;
  const first = points[0]!;
  if (points.length === 1) return `M ${r(first.x)} ${r(first.y)} l 0.1 0.1`;
  return `M ${r(first.x)} ${r(first.y)} ` + points.slice(1).map((p) => `L ${r(p.x)} ${r(p.y)}`).join(' ');
}
