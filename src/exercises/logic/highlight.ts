/** Split a text into highlighted / plain segments for the writing report. Pure TS (no React). */
export type SpanSeverity = 'error' | 'warn' | 'tip';

export interface Span {
  id: number;
  /** [start, end) offsets in the text. A zero-length span is widened to one character. */
  start: number;
  end: number;
  severity?: SpanSeverity;
}

export interface Segment {
  text: string;
  start: number;
  end: number;
  /** Ids of every span covering this segment (empty for plain text). */
  ids: number[];
}

const RANK: Record<SpanSeverity, number> = { error: 3, warn: 2, tip: 1 };

/** The most serious severity among the spans with these ids. */
export function topSeverity(ids: readonly number[], spans: readonly Span[]): SpanSeverity | undefined {
  let best: SpanSeverity | undefined;
  for (const s of spans) {
    if (!ids.includes(s.id) || !s.severity) continue;
    if (!best || RANK[s.severity] > RANK[best]) best = s.severity;
  }
  return best;
}

/** Cut `text` at every span boundary. Segments are contiguous and cover the whole text. */
export function segmentText(text: string, spans: readonly Span[]): Segment[] {
  const len = text.length;
  if (len === 0) return [];
  const clipped = spans
    .map((s) => {
      const start = Math.max(0, Math.min(len, Math.floor(s.start)));
      let end = Math.max(0, Math.min(len, Math.floor(s.end)));
      if (end <= start) end = Math.min(len, start + 1);
      return { id: s.id, start, end };
    })
    .filter((s) => s.end > s.start);
  const cuts = new Set<number>([0, len]);
  for (const s of clipped) {
    cuts.add(s.start);
    cuts.add(s.end);
  }
  const points = [...cuts].sort((a, b) => a - b);
  const out: Segment[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const start = points[i]!;
    const end = points[i + 1]!;
    out.push({ text: text.slice(start, end), start, end, ids: clipped.filter((s) => s.start <= start && s.end >= end).map((s) => s.id) });
  }
  return out;
}

/** Paragraphs in the editor: non-empty lines (people press Enter once on a phone). */
export function countParagraphs(text: string): number {
  return text.split(/\n+/).filter((p) => p.trim() !== '').length;
}

export type LengthState = 'empty' | 'under' | 'ok' | 'over';

/** Where a word count sits relative to the task's range. */
export function lengthState(words: number, min: number, max: number): LengthState {
  if (words === 0) return 'empty';
  if (words < min) return 'under';
  if (words > max) return 'over';
  return 'ok';
}
