/** Split a cloze sentence on the first `___` marker. */
export function splitCloze(sentence: string): { before: string; after: string } {
  const i = sentence.indexOf('___');
  if (i < 0) return { before: sentence, after: '' };
  return { before: sentence.slice(0, i), after: sentence.slice(i + 3) };
}
export function fillCloze(sentence: string, value: string): string {
  const { before, after } = splitCloze(sentence);
  return `${before}${value}${after}`;
}
