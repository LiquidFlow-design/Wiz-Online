import { describe, expect, it } from 'vitest';
import { compareCardsForDisplay, createDeck, DECK_SIZE, isSuit, SUITS } from '../src/index.js';
import { arcane, jester, num } from './helpers.js';

describe('deck', () => {
  it('has 60 unique cards', () => {
    const deck = createDeck();
    expect(deck).toHaveLength(DECK_SIZE);
    expect(DECK_SIZE).toBe(60);
    expect(new Set(deck.map((c) => c.id)).size).toBe(60);
  });

  it('has 13 cards per suit plus 4 arcanes and 4 jesters', () => {
    const deck = createDeck();
    for (const suit of SUITS) {
      const ranks = deck.flatMap((c) => (c.kind === 'number' && c.suit === suit ? [c.rank] : []));
      expect(ranks.sort((a, b) => a - b)).toEqual(Array.from({ length: 13 }, (_, i) => i + 1));
    }
    expect(deck.filter((c) => c.kind === 'arcane')).toHaveLength(4);
    expect(deck.filter((c) => c.kind === 'jester')).toHaveLength(4);
  });
});

describe('isSuit', () => {
  it('accepts suits only', () => {
    expect(isSuit('dragon')).toBe(true);
    expect(isSuit('hearts')).toBe(false);
    expect(isSuit(3)).toBe(false);
  });
});

describe('compareCardsForDisplay', () => {
  it('orders arcanes, trump, other suits by rank, jesters', () => {
    const cards = [jester(), num('dragon', 3), num('lion', 13), arcane(), num('dragon', 12)];
    const sorted = [...cards].sort((a, b) => compareCardsForDisplay(a, b, 'lion'));
    expect(sorted.map((c) => c.id)).toEqual([
      'arcane-1',
      'lion-13',
      'dragon-12',
      'dragon-3',
      'jester-1',
    ]);
  });

  it('breaks ties by id and works without trump', () => {
    expect(compareCardsForDisplay(arcane(1), arcane(2))).toBeLessThan(0);
    expect(compareCardsForDisplay(num('dragon', 1), num('gryphon', 13))).toBeLessThan(0);
  });
});
