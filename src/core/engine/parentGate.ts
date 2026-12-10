/** Parent gate: a simple arithmetic challenge that young children cannot easily pass. */
export interface GateChallenge {
  question: string;
  answer: number;
}

/** rng must return a float in [0, 1), like Math.random. */
export function generateChallenge(rng: () => number = Math.random): GateChallenge {
  const pick = (min: number, max: number) => min + Math.floor(rng() * (max - min + 1));
  const kind = pick(0, 2);
  if (kind === 0) {
    const a = pick(6, 9);
    const b = pick(5, 9);
    return { question: `What is ${a} + ${b}?`, answer: a + b };
  }
  if (kind === 1) {
    const a = pick(13, 19);
    const b = pick(4, 9);
    return { question: `What is ${a} - ${b}?`, answer: a - b };
  }
  const a = pick(3, 9);
  const b = pick(3, 9);
  return { question: `What is ${a} x ${b}?`, answer: a * b };
}

export function checkChallenge(challenge: GateChallenge, input: string | number): boolean {
  const n = typeof input === 'number' ? input : Number(String(input).trim());
  return Number.isInteger(n) && n === challenge.answer;
}

/** Small deterministic PRNG for tests / seeded challenges. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
