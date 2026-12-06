import type { Card, Suit } from './types.js';

export const SUITS: readonly Suit[] = ['dragon', 'gryphon', 'stag', 'lion'];
export const MIN_RANK = 1;
export const MAX_RANK = 13;
export const SPECIAL_CARD_COUNT = 4;
export const DECK_SIZE = SUITS.length * MAX_RANK + 2 * SPECIAL_CARD_COUNT; // 60

export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 6;

/** Creates the full, unshuffled 60-card deck with stable ids. */
export function createDeck(): Card[] {
  const deck: Card[] = [];
  for (const suit of SUITS) {
    for (let rank = MIN_RANK; rank <= MAX_RANK; rank++) {
      deck.push({ id: `${suit}-${rank}`, kind: 'number', suit, rank });
    }
  }
  for (let i = 1; i <= SPECIAL_CARD_COUNT; i++) {
    deck.push({ id: `arcane-${i}`, kind: 'arcane' });
    deck.push({ id: `jester-${i}`, kind: 'jester' });
  }
  return deck;
}

export function isSuit(value: unknown): value is Suit {
  return typeof value === 'string' && (SUITS as readonly string[]).includes(value);
}

/** Sort helper for displaying a hand: arcanes, suits by rank, jesters. */
export function compareCardsForDisplay(a: Card, b: Card, trump: Suit | null = null): number {
  const order = (c: Card): number => {
    if (c.kind === 'arcane') return 0;
    if (c.kind === 'jester') return 100;
    const suitPos = c.suit === trump ? -1 : SUITS.indexOf(c.suit);
    return 10 + (suitPos + 1) * 15 + (MAX_RANK - c.rank) / 100;
  };
  return order(a) - order(b) || a.id.localeCompare(b.id);
}
