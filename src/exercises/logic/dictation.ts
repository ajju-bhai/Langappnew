/** Word-level diff for the dictation feedback view. Pure TS (no React). */
export type DiffKind = 'same' | 'wrong' | 'missing' | 'extra';

export interface DiffItem {
  kind: DiffKind;
  /** The word the learner should have written (absent for 'extra'). */
  expected?: string;
  /** What the learner wrote (absent for 'missing'). */
  got?: string;
}

/** Comparison key: lower case, no punctuation (apostrophes stay). */
export function wordKey(w: string): string {
  return w.toLowerCase().replace(/[‘’]/g, "'").replace(/[^\p{L}\p{N}']/gu, '');
}

export function splitWords(text: string): string[] {
  return text.trim().split(/\s+/).filter((w) => wordKey(w) !== '');
}

/** Align the learner's words with the expected sentence (edit-distance alignment, substitution = 'wrong'). */
export function diffWords(expected: string, got: string): DiffItem[] {
  const e = splitWords(expected);
  const g = splitWords(got);
  const n = e.length;
  const m = g.length;
  const cost: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = 1; i <= n; i++) cost[i]![0] = i;
  for (let j = 1; j <= m; j++) cost[0]![j] = j;
  const same = (i: number, j: number) => wordKey(e[i]!) === wordKey(g[j]!);
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      cost[i]![j] = Math.min(cost[i - 1]![j]! + 1, cost[i]![j - 1]! + 1, cost[i - 1]![j - 1]! + (same(i - 1, j - 1) ? 0 : 1));
    }
  }
  const out: DiffItem[] = [];
  let i = n;
  let j = m;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && cost[i]![j]! === cost[i - 1]![j - 1]! + (same(i - 1, j - 1) ? 0 : 1)) {
      out.push(same(i - 1, j - 1) ? { kind: 'same', expected: e[i - 1], got: g[j - 1] } : { kind: 'wrong', expected: e[i - 1], got: g[j - 1] });
      i--;
      j--;
    } else if (i > 0 && cost[i]![j]! === cost[i - 1]![j]! + 1) {
      out.push({ kind: 'missing', expected: e[i - 1] });
      i--;
    } else {
      out.push({ kind: 'extra', got: g[j - 1] });
      j--;
    }
  }
  return out.reverse();
}

export interface DiffSummary {
  same: number;
  wrong: number;
  missing: number;
  extra: number;
}

export function summarizeDiff(items: readonly DiffItem[]): DiffSummary {
  const s: DiffSummary = { same: 0, wrong: 0, missing: 0, extra: 0 };
  for (const it of items) s[it.kind]++;
  return s;
}

/** Diff against whichever accepted answer is closest to what was typed. */
export function bestDiff(accepted: readonly string[], got: string): { expected: string; items: DiffItem[] } {
  let best: { expected: string; items: DiffItem[]; bad: number } | undefined;
  for (const a of accepted) {
    const items = diffWords(a, got);
    const bad = items.filter((x) => x.kind !== 'same').length;
    if (!best || bad < best.bad) best = { expected: a, items, bad };
  }
  return best ? { expected: best.expected, items: best.items } : { expected: '', items: diffWords('', got) };
}
