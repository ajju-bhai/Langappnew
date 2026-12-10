/** Progressive conversation helpers. Pure TS. */
export interface TurnLike {
  speaker: 'npc' | 'user';
  choices?: unknown[];
}

export function isChoiceTurn(t: TurnLike): boolean {
  return t.speaker === 'user' && !!t.choices && t.choices.length > 0;
}

export function choiceTurnCount(turns: readonly TurnLike[]): number {
  return turns.filter(isChoiceTurn).length;
}

/**
 * Where the conversation currently is, given how many choices were answered.
 * `visible` = number of turns shown (everything up to and including the pending choice turn,
 * or all turns when done). `pendingChoiceTurn` = turns index awaiting a pick, or null.
 */
export function conversationCursor(turns: readonly TurnLike[], answeredChoices: number): { visible: number; pendingChoiceTurn: number | null; done: boolean } {
  let seen = 0;
  for (let i = 0; i < turns.length; i++) {
    if (isChoiceTurn(turns[i]!)) {
      if (seen === answeredChoices) return { visible: i + 1, pendingChoiceTurn: i, done: false };
      seen++;
    }
  }
  return { visible: turns.length, pendingChoiceTurn: null, done: true };
}
