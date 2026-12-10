/**
 * Simplified Metaphone for English. Produces a consonant skeleton so that words that sound
 * alike ("their"/"there", "knight"/"night", "phone"/"fone") get the same key.
 * Pure, no imports. '0' stands for the "th" sound, 'X' for "sh"/"ch".
 */
const VOWELS = 'aeiou';
const isV = (c: string | undefined): boolean => c !== undefined && c !== '' && VOWELS.includes(c);

export function metaphone(input: string): string {
  let w = input.toLowerCase().replace(/[^a-z]/g, '');
  if (!w) return '';
  // Initial exceptions
  if (/^(ae|gn|kn|pn|wr)/.test(w)) w = w.slice(1);
  else if (w[0] === 'x') w = 's' + w.slice(1);
  else if (w.startsWith('wh')) w = 'w' + w.slice(2);
  // Collapse duplicate letters (except c)
  w = w.replace(/([abdfghjklmnpqrstvwxyz])\1+/g, '$1');

  let out = '';
  for (let i = 0; i < w.length; i++) {
    const c = w[i]!;
    const prev = w[i - 1];
    const next = w[i + 1];
    const next2 = w[i + 2];
    if (isV(c)) {
      if (i === 0) out += 'A';
      continue;
    }
    switch (c) {
      case 'b':
        if (!(prev === 'm' && i === w.length - 1)) out += 'B';
        break;
      case 'c':
        if (next === 'i' && next2 === 'a') out += 'X';
        else if (next === 'h') {
          out += 'X';
          i++;
        } else if (next === 'i' || next === 'e' || next === 'y') {
          if (prev !== 's') out += 'S';
        } else out += 'K';
        break;
      case 'd':
        if (next === 'g' && (next2 === 'e' || next2 === 'y' || next2 === 'i')) {
          out += 'J';
          i++;
        } else out += 'T';
        break;
      case 'g':
        if (next === 'h') {
          if (!isV(next2) && next2 !== undefined) {
            i++; // "night", "light": silent gh
          } else if (next2 === undefined) {
            i++; // "high", "though" at end
          } else {
            out += 'K';
            i++;
          }
        } else if (next === 'n') {
          // "sign", "gnome": silent g before n
        } else if (next === 'i' || next === 'e' || next === 'y') out += prev === 'g' ? 'K' : 'J';
        else out += 'K';
        break;
      case 'h':
        if (isV(prev) && !isV(next)) break;
        if (prev && 'cgpst'.includes(prev)) break;
        out += 'H';
        break;
      case 'k':
        if (prev !== 'c') out += 'K';
        break;
      case 'p':
        if (next === 'h') {
          out += 'F';
          i++;
        } else out += 'P';
        break;
      case 'q':
        out += 'K';
        break;
      case 's':
        if (next === 'h') {
          out += 'X';
          i++;
        } else if (next === 'i' && (next2 === 'o' || next2 === 'a')) out += 'X';
        else if (next === 'c' && next2 === 'h') {
          out += 'SK';
          i += 2;
        } else out += 'S';
        break;
      case 't':
        if (next === 'i' && (next2 === 'a' || next2 === 'o')) out += 'X';
        else if (next === 'h') {
          out += '0';
          i++;
        } else if (!(next === 'c' && next2 === 'h')) out += 'T';
        break;
      case 'v':
        out += 'F';
        break;
      case 'w':
      case 'y':
        if (isV(next)) out += c.toUpperCase();
        break;
      case 'x':
        out += 'KS';
        break;
      case 'z':
        out += 'S';
        break;
      default:
        out += c.toUpperCase(); // f j l m n r
    }
  }
  return out;
}
