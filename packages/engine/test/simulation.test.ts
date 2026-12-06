import { describe, expect, it } from 'vitest';
import {
  activePlayers,
  applyAction,
  createGame,
  legalBidsFor,
  legalCardsFor,
  nextRandom,
  SUITS,
  type Action,
  type GameLength,
  type GameState,
} from '../src/index.js';
import { players } from './helpers.js';

/** Plays a whole game with random legal moves and checks invariants along the way. */
function playRandomGame(
  n: number,
  seed: number,
  options: { forbidEvenBids?: boolean; simultaneousBids?: boolean; length?: GameLength } = {},
): GameState {
  let state = createGame({ players: players(n), seed, options });
  let rng = seed * 7919;
  const pick = <T>(items: readonly T[]): T => {
    const r = nextRandom(rng);
    rng = r.state;
    return items[Math.floor(r.value * items.length)] as T;
  };

  const seenCards = new Set<string>();
  let roundsPlayed = 0;

  for (let step = 0; step < 10_000; step++) {
    if (state.phase === 'gameOver') break;

    let action: Action;
    if (state.phase === 'roundEnd') {
      action = { type: 'nextRound' };
    } else if (state.phase === 'trumpSelection') {
      action = { type: 'chooseTrump', playerId: `p${state.turnIndex}`, suit: pick(SUITS) };
    } else if (state.phase === 'bidding') {
      const who = pick(activePlayers(state));
      action = { type: 'bid', playerId: `p${who}`, bid: pick(legalBidsFor(state, who)) };
    } else {
      const who = state.turnIndex as number;
      const cards = legalCardsFor(state, who);
      expect(cards.length).toBeGreaterThan(0);
      action = { type: 'playCard', playerId: `p${who}`, cardId: pick(cards).id };
    }

    if (state.phase === 'bidding' || state.phase === 'trumpSelection') {
      // Every dealt card is unique within the round.
      const all = state.round.hands.flat().map((c) => c.id);
      if (state.round.trumpCard) all.push(state.round.trumpCard.id);
      expect(new Set(all).size).toBe(all.length);
      seenCards.clear();
    }

    const result = applyAction(state, action);
    if (!result.ok) throw new Error(`Illegal move generated: ${result.error.code}`);

    for (const e of result.events) {
      if (e.type === 'trickCompleted') {
        for (const p of e.trick.plays) {
          expect(seenCards.has(p.card.id)).toBe(false);
          seenCards.add(p.card.id);
        }
      }
      if (e.type === 'roundScored') {
        roundsPlayed++;
        const tricks = e.result.tricksWon.reduce((a, b) => a + b, 0);
        expect(tricks).toBe(state.round.cardsPerPlayer);
        if (options.forbidEvenBids) {
          expect(e.result.bids.reduce((a, b) => a + b, 0)).not.toBe(state.round.cardsPerPlayer);
        }
      }
    }
    state = result.state;
  }

  expect(state.phase).toBe('gameOver');
  expect(roundsPlayed).toBe(state.schedule.length);
  expect(state.history).toHaveLength(state.schedule.length);
  expect(state.history.at(-1)?.totals).toEqual(state.scores);
  return state;
}

describe('random full games', () => {
  for (const n of [3, 4, 5, 6]) {
    it(`${n} players: 250 complete games without errors`, () => {
      for (let seed = 1; seed <= 250; seed++) playRandomGame(n, seed);
    });
  }

  it('variants: forbidden even bids, simultaneous bids, short games', () => {
    for (let seed = 1; seed <= 100; seed++) {
      playRandomGame(3 + (seed % 4), seed, { forbidEvenBids: true });
      playRandomGame(3 + (seed % 4), seed, { simultaneousBids: true, length: 'everySecond' });
      playRandomGame(3 + (seed % 4), seed, { length: 4 });
    }
  });

  it('the same seed and moves replay identically', () => {
    expect(playRandomGame(4, 123)).toEqual(playRandomGame(4, 123));
  });
});
