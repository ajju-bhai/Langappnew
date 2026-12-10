/** Tiny markdown parser for grammar notes. Pure TS (no React). */
export interface Inline {
  text: string;
  bold?: boolean;
  italic?: boolean;
}
export type MdBlock =
  | { kind: 'heading'; level: number; inlines: Inline[] }
  | { kind: 'paragraph'; inlines: Inline[] }
  | { kind: 'bullets'; items: Inline[][] }
  | { kind: 'table'; header: Inline[][]; rows: Inline[][][] };

/** Parses **bold** and *italic* (no nesting beyond bold containing nothing else). */
export function parseInline(src: string): Inline[] {
  const out: Inline[] = [];
  const re = /\*\*([^*]+)\*\*|\*([^*]+)\*/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(src)) !== null) {
    if (m.index > last) out.push({ text: src.slice(last, m.index) });
    if (m[1] !== undefined) out.push({ text: m[1], bold: true });
    else if (m[2] !== undefined) out.push({ text: m[2], italic: true });
    last = m.index + m[0].length;
  }
  if (last < src.length) out.push({ text: src.slice(last) });
  return out.length ? out : [{ text: '' }];
}

function splitRow(line: string): string[] {
  let s = line.trim();
  if (s.startsWith('|')) s = s.slice(1);
  if (s.endsWith('|')) s = s.slice(0, -1);
  return s.split('|').map((c) => c.trim());
}
const isTableLine = (l: string) => /^\s*\|.*\|\s*$/.test(l);
const isSeparator = (l: string) => /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(l) && l.includes('-');
const isBullet = (l: string) => /^\s*[-*]\s+/.test(l) && !/^\s*\*\*/.test(l);

export function parseMarkdown(md: string): MdBlock[] {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  const blocks: MdBlock[] = [];
  let para: string[] = [];
  let bullets: string[] = [];
  let table: string[] = [];
  const flushPara = () => {
    if (para.length) blocks.push({ kind: 'paragraph', inlines: parseInline(para.join(' ')) });
    para = [];
  };
  const flushBullets = () => {
    if (bullets.length) blocks.push({ kind: 'bullets', items: bullets.map(parseInline) });
    bullets = [];
  };
  const flushTable = () => {
    if (table.length) {
      const rows = table.filter((l) => !isSeparator(l)).map(splitRow);
      const [head, ...rest] = rows;
      if (head) blocks.push({ kind: 'table', header: head.map(parseInline), rows: rest.map((r) => r.map(parseInline)) });
    }
    table = [];
  };
  const flushAll = () => {
    flushPara();
    flushBullets();
    flushTable();
  };
  for (const raw of lines) {
    const line = raw.trimEnd();
    if (line.trim() === '') {
      flushAll();
      continue;
    }
    const h = /^(#{1,6})\s+(.*)$/.exec(line.trim());
    if (h) {
      flushAll();
      blocks.push({ kind: 'heading', level: h[1]!.length, inlines: parseInline(h[2]!) });
      continue;
    }
    if (isTableLine(line)) {
      flushPara();
      flushBullets();
      table.push(line);
      continue;
    }
    if (isBullet(line)) {
      flushPara();
      flushTable();
      bullets.push(line.replace(/^\s*[-*]\s+/, ''));
      continue;
    }
    flushBullets();
    flushTable();
    para.push(line.trim());
  }
  flushAll();
  return blocks;
}
