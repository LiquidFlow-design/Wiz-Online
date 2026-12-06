import { DECK_SIZE } from './cards.js';
import type { Card, GameLength, Suit, Trick, TrickPlay } from './types.js';

/** Number of rounds in a full game: 60 / players. */
export function maxRounds(playerCount: number): number {
  return Math.floor(DECK_SIZE / playerCount);
}

/** Cards dealt per player in each round that will be played. */
export function roundSchedule(playerCount: number, length: GameLength): number[] {
  const max = maxRounds(playerCount);
  const all = Array.from({ length: max }, (_, i) => i + 1);
  if (length === 'full') return all;
  if (length === 'everySecond') return all.filter((n) => n % 2 === 1);
  const count = Math.max(1, Math.min(max, Math.floor(length)));
  return all.slice(0, count);
}

/**
 * The suit that must be followed in a trick, or null if any card may be played
 * (no number card led yet, or an arcane was led before any number card).
 */
export function leadSuit(plays: readonly TrickPlay[]): Suit | null {
  for (const { card } of plays) {
    if (card.kind === 'arcane') return null;
    if (card.kind === 'number') return card.suit;
  }
  return null;
}

/** Cards from `hand` that may legally be played onto `trick`. */
export function legalCards(hand: readonly Card[], trick: Trick): Card[] {
  const suit = leadSuit(trick.plays);
  if (suit === null) return [...hand];
  const canFollow = hand.some((c) => c.kind === 'number' && c.suit === suit);
  if (!canFollow) return [...hand];
  return hand.filter((c) => c.kind !== 'number' || c.suit === suit);
}

export function isLegalPlay(hand: readonly Card[], trick: Trick, cardId: string): boolean {
  return legalCards(hand, trick).some((c) => c.id === cardId);
}

/**
 * Index into `plays` of the winning play:
 * first arcane → highest trump → highest card of the lead suit → first jester.
 */
export function winningPlayIndex(plays: readonly TrickPlay[], trump: Suit | null): number {
  if (plays.length === 0) throw new Error('Cannot evaluate an empty trick');

  const firstArcane = plays.findIndex((p) => p.card.kind === 'arcane');
  if (firstArcane !== -1) return firstArcane;

  const bestOf = (suit: Suit): number => {
    let best = -1;
    let bestRank = -1;
    plays.forEach((p, i) => {
      if (p.card.kind === 'number' && p.card.suit === suit && p.card.rank > bestRank) {
        best = i;
        bestRank = p.card.rank;
      }
    });
    return best;
  };

  if (trump !== null) {
    const t = bestOf(trump);
    if (t !== -1) return t;
  }
  const lead = leadSuit(plays);
  if (lead !== null) return bestOf(lead);
  return 0; // only jesters
}

/** Points for one round: 20 + 10 per trick when exact, otherwise −10 per trick off. */
export function scoreRound(bid: number, won: number): number {
  return bid === won ? 20 + 10 * won : -10 * Math.abs(bid - won);
}

/**
 * Bids allowed for a player. With `forbidEvenBids`, the last bidder may not
 * make the total equal the number of cards.
 */
export function legalBids(
  cardsPerPlayer: number,
  otherBids: readonly (number | null)[],
  forbidEvenBids: boolean,
): number[] {
  const all = Array.from({ length: cardsPerPlayer + 1 }, (_, i) => i);
  const isLast = otherBids.every((b) => b !== null);
  if (!forbidEvenBids || !isLast) return all;
  const sum = otherBids.reduce<number>((acc, b) => acc + (b ?? 0), 0);
  return all.filter((b) => sum + b !== cardsPerPlayer);
}
