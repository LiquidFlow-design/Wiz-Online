import { describe, expect, it } from 'vitest';
import {
  isLegalPlay,
  leadSuit,
  legalBids,
  legalCards,
  maxRounds,
  roundSchedule,
  scoreRound,
  winningPlayIndex,
  type Card,
  type TrickPlay,
} from '../src/index.js';
import { arcane, jester, num } from './helpers.js';

const trick = (...cards: Card[]): TrickPlay[] =>
  cards.map((card, playerIndex) => ({ playerIndex, card }));

describe('round schedule', () => {
  it('plays 60 / players rounds', () => {
    expect([3, 4, 5, 6].map(maxRounds)).toEqual([20, 15, 12, 10]);
    expect(roundSchedule(4, 'full')).toHaveLength(15);
  });

  it('supports every second round and a fixed number of rounds', () => {
    expect(roundSchedule(6, 'everySecond')).toEqual([1, 3, 5, 7, 9]);
    expect(roundSchedule(6, 3)).toEqual([1, 2, 3]);
    expect(roundSchedule(6, 99)).toHaveLength(10);
    expect(roundSchedule(6, 0)).toEqual([1]);
  });
});

describe('leadSuit', () => {
  it('is the first number card', () => {
    expect(leadSuit(trick(num('stag', 4), num('lion', 9)))).toBe('stag');
  });
  it('skips leading jesters', () => {
    expect(leadSuit(trick(jester(), jester(2), num('lion', 2)))).toBe('lion');
  });
  it('is free after a leading arcane', () => {
    expect(leadSuit(trick(arcane(), num('lion', 2)))).toBeNull();
    expect(leadSuit(trick(jester(), arcane(), num('lion', 2)))).toBeNull();
  });
  it('is null for an empty trick or jesters only', () => {
    expect(leadSuit([])).toBeNull();
    expect(leadSuit(trick(jester()))).toBeNull();
  });
});

describe('legalCards', () => {
  const hand = [num('dragon', 5), num('stag', 2), arcane(), jester()];

  it('allows everything when leading', () => {
    expect(legalCards(hand, { leaderIndex: 0, plays: [] })).toHaveLength(4);
  });

  it('forces following suit but always allows specials', () => {
    const ids = legalCards(hand, { leaderIndex: 0, plays: trick(num('dragon', 9)) }).map(
      (c) => c.id,
    );
    expect(ids).toEqual(['dragon-5', 'arcane-1', 'jester-1']);
    expect(isLegalPlay(hand, { leaderIndex: 0, plays: trick(num('dragon', 9)) }, 'stag-2')).toBe(
      false,
    );
  });

  it('allows anything when the player cannot follow', () => {
    expect(legalCards(hand, { leaderIndex: 0, plays: trick(num('lion', 9)) })).toHaveLength(4);
  });

  it('allows anything after a leading arcane', () => {
    expect(legalCards(hand, { leaderIndex: 0, plays: trick(arcane(2)) })).toHaveLength(4);
  });
});

describe('winningPlayIndex', () => {
  it('first arcane wins', () => {
    expect(winningPlayIndex(trick(num('lion', 13), arcane(1), arcane(2)), 'lion')).toBe(1);
  });
  it('highest trump beats the lead suit', () => {
    expect(winningPlayIndex(trick(num('stag', 13), num('lion', 2), num('lion', 5)), 'lion')).toBe(
      2,
    );
  });
  it('highest card of the lead suit wins without trump', () => {
    expect(winningPlayIndex(trick(num('stag', 3), num('dragon', 13), num('stag', 9)), null)).toBe(
      2,
    );
    expect(winningPlayIndex(trick(num('stag', 3), num('dragon', 13)), 'gryphon')).toBe(0);
  });
  it('a number card beats leading jesters', () => {
    expect(winningPlayIndex(trick(jester(), num('gryphon', 1)), null)).toBe(1);
  });
  it('first jester wins a trick of jesters', () => {
    expect(winningPlayIndex(trick(jester(1), jester(2), jester(3)), 'dragon')).toBe(0);
  });
  it('throws on an empty trick', () => {
    expect(() => winningPlayIndex([], null)).toThrow();
  });
});

describe('scoreRound', () => {
  it('scores exact bids with 20 + 10 per trick', () => {
    expect(scoreRound(0, 0)).toBe(20);
    expect(scoreRound(3, 3)).toBe(50);
  });
  it('subtracts 10 per trick off', () => {
    expect(scoreRound(2, 0)).toBe(-20);
    expect(scoreRound(1, 4)).toBe(-30);
  });
});

describe('legalBids', () => {
  it('allows 0..n', () => {
    expect(legalBids(3, [null, null], false)).toEqual([0, 1, 2, 3]);
  });
  it('restricts only the last bidder when even bids are forbidden', () => {
    expect(legalBids(3, [null, 1], true)).toEqual([0, 1, 2, 3]);
    expect(legalBids(3, [1, 1], true)).toEqual([0, 2, 3]);
    expect(legalBids(3, [2, 2], true)).toEqual([0, 1, 2, 3]);
  });
});
