import { describe, expect, it } from 'vitest';
import {
  activePlayers,
  applyAction,
  createGame,
  legalBidsFor,
  legalCardsFor,
  leaders,
  type GameState,
} from '../src/index.js';
import {
  act,
  arcane,
  expectOk,
  jester,
  newGame,
  num,
  players,
  playingState,
  seedWhere,
} from './helpers.js';

const errorOf = (state: GameState, action: Parameters<typeof applyAction>[1]): string => {
  const r = applyAction(state, action);
  if (r.ok) throw new Error('Expected an error');
  return r.error.code;
};

describe('createGame', () => {
  it('validates the player count', () => {
    expect(() => createGame({ players: players(2), seed: 1 })).toThrow();
    expect(() => createGame({ players: players(7), seed: 1 })).toThrow();
  });
  it('requires unique player ids', () => {
    const p = players(3);
    expect(() => createGame({ players: [p[0]!, p[0]!, p[1]!], seed: 1 })).toThrow();
  });
  it('rejects forbidEvenBids together with simultaneous bids', () => {
    expect(() =>
      newGame(3, { options: { forbidEvenBids: true, simultaneousBids: true } }),
    ).toThrow();
  });
  it('validates the first dealer', () => {
    expect(() => newGame(3, { firstDealerIndex: 3 })).toThrow();
    expect(() => newGame(3, { firstDealerIndex: 1.5 })).toThrow();
  });

  it('deals one card each in round one, rotating from the dealer', () => {
    const s = newGame(4, { firstDealerIndex: 2 });
    expect(s.round.number).toBe(1);
    expect(s.round.dealerIndex).toBe(2);
    expect(s.round.hands.map((h) => h.length)).toEqual([1, 1, 1, 1]);
    expect(s.round.currentTrick.leaderIndex).toBe(3);
    expect(s.schedule).toHaveLength(15);
    expect(s.scores).toEqual([0, 0, 0, 0]);
  });

  it('is deterministic for the same seed', () => {
    expect(newGame(5, { seed: 99 })).toEqual(newGame(5, { seed: 99 }));
    expect(newGame(5, { seed: 99 }).round.hands).not.toEqual(newGame(5, { seed: 98 }).round.hands);
  });
});

describe('trump', () => {
  it('a number card sets the trump suit', () => {
    const s = seedWhere(3, (g) => g.round.trumpCard?.kind === 'number');
    const card = s.round.trumpCard;
    expect(card?.kind === 'number' && s.round.trumpSuit === card.suit).toBe(true);
    expect(s.phase).toBe('bidding');
  });

  it('a jester means no trump', () => {
    const s = seedWhere(3, (g) => g.round.trumpCard?.kind === 'jester');
    expect(s.round.trumpSuit).toBeNull();
    expect(s.phase).toBe('bidding');
  });

  it('an arcane lets the dealer choose', () => {
    const s = seedWhere(3, (g) => g.round.trumpCard?.kind === 'arcane');
    expect(s.phase).toBe('trumpSelection');
    expect(s.turnIndex).toBe(s.round.dealerIndex);
    expect(activePlayers(s)).toEqual([0]);

    expect(errorOf(s, { type: 'chooseTrump', playerId: 'p1', suit: 'lion' })).toBe('notYourTurn');
    expect(errorOf(s, { type: 'chooseTrump', playerId: 'p0', suit: 'hearts' as never })).toBe(
      'invalidSuit',
    );
    expect(errorOf(s, { type: 'bid', playerId: 'p1', bid: 0 })).toBe('wrongPhase');

    const r = expectOk(applyAction(s, { type: 'chooseTrump', playerId: 'p0', suit: 'lion' }));
    expect(r.state.round.trumpSuit).toBe('lion');
    expect(r.state.phase).toBe('bidding');
    expect(r.state.turnIndex).toBe(1);
    expect(r.events).toEqual([{ type: 'trumpChosen', playerIndex: 0, suit: 'lion' }]);
  });

  it('after choosing trump with simultaneous bids nobody has the turn', () => {
    const s = seedWhere(3, (g) => g.round.trumpCard?.kind === 'arcane', {
      options: { simultaneousBids: true },
    });
    const next = act(s, { type: 'chooseTrump', playerId: 'p0', suit: 'stag' });
    expect(next.turnIndex).toBeNull();
    expect(activePlayers(next)).toEqual([0, 1, 2]);
  });

  it('chooseTrump outside trump selection fails', () => {
    const s = seedWhere(3, (g) => g.phase === 'bidding');
    expect(errorOf(s, { type: 'chooseTrump', playerId: 'p0', suit: 'lion' })).toBe('wrongPhase');
  });
});

describe('bidding', () => {
  const base = (): GameState => seedWhere(3, (g) => g.phase === 'bidding');

  it('goes clockwise from the left of the dealer', () => {
    let s = base();
    expect(s.turnIndex).toBe(1);
    expect(legalBidsFor(s, 1)).toEqual([0, 1]);
    expect(legalBidsFor(s, 2)).toEqual([]);
    expect(errorOf(s, { type: 'bid', playerId: 'p2', bid: 0 })).toBe('notYourTurn');
    s = act(s, { type: 'bid', playerId: 'p1', bid: 1 });
    expect(s.turnIndex).toBe(2);
    s = act(s, { type: 'bid', playerId: 'p2', bid: 0 });
    const r = expectOk(applyAction(s, { type: 'bid', playerId: 'p0', bid: 1 }));
    expect(r.state.phase).toBe('playing');
    expect(r.state.turnIndex).toBe(1);
    expect(r.events).toEqual([{ type: 'biddingComplete', bids: [1, 1, 0] }]);
  });

  it('rejects invalid bids and unknown players', () => {
    const s = base();
    expect(errorOf(s, { type: 'bid', playerId: 'p1', bid: 2 })).toBe('invalidBid');
    expect(errorOf(s, { type: 'bid', playerId: 'p1', bid: -1 })).toBe('invalidBid');
    expect(errorOf(s, { type: 'bid', playerId: 'p1', bid: 0.5 })).toBe('invalidBid');
    expect(errorOf(s, { type: 'bid', playerId: 'ghost', bid: 0 })).toBe('unknownPlayer');
    expect(errorOf(s, { type: 'playCard', playerId: 'p1', cardId: 'x' })).toBe('wrongPhase');
    expect(errorOf(s, { type: 'nextRound' })).toBe('wrongPhase');
  });

  it('forbids an even total for the last bidder', () => {
    let s = seedWhere(3, (g) => g.phase === 'bidding', { options: { forbidEvenBids: true } });
    s = act(s, { type: 'bid', playerId: 'p1', bid: 0 });
    s = act(s, { type: 'bid', playerId: 'p2', bid: 0 });
    expect(legalBidsFor(s, 0)).toEqual([0]);
    expect(errorOf(s, { type: 'bid', playerId: 'p0', bid: 1 })).toBe('evenBidsForbidden');
    expect(act(s, { type: 'bid', playerId: 'p0', bid: 0 }).phase).toBe('playing');
  });

  it('supports simultaneous bids in any order', () => {
    let s = seedWhere(3, (g) => g.phase === 'bidding', { options: { simultaneousBids: true } });
    expect(s.turnIndex).toBeNull();
    expect(activePlayers(s)).toEqual([0, 1, 2]);
    s = act(s, { type: 'bid', playerId: 'p2', bid: 1 });
    expect(errorOf(s, { type: 'bid', playerId: 'p2', bid: 0 })).toBe('alreadyBid');
    expect(legalBidsFor(s, 2)).toEqual([]);
    expect(activePlayers(s)).toEqual([0, 1]);
    s = act(s, { type: 'bid', playerId: 'p0', bid: 0 });
    s = act(s, { type: 'bid', playerId: 'p1', bid: 0 });
    expect(s.phase).toBe('playing');
    expect(s.turnIndex).toBe(1);
  });
});

describe('playing', () => {
  const base = newGame(3);

  it('enforces turn order, ownership and following suit', () => {
    const s = playingState(
      base,
      [
        [num('dragon', 2), num('stag', 5)],
        [num('dragon', 9), num('lion', 1)],
        [num('gryphon', 4), jester()],
      ],
      'lion',
    );
    expect(s.turnIndex).toBe(1);
    expect(errorOf(s, { type: 'playCard', playerId: 'p0', cardId: 'dragon-2' })).toBe(
      'notYourTurn',
    );
    expect(errorOf(s, { type: 'playCard', playerId: 'p1', cardId: 'dragon-2' })).toBe(
      'cardNotInHand',
    );
    const s2 = act(s, { type: 'playCard', playerId: 'p1', cardId: 'dragon-9' });
    expect(s2.turnIndex).toBe(2);
    expect(legalCardsFor(s2, 2).map((c) => c.id)).toEqual(['gryphon-4', 'jester-1']);
    expect(legalCardsFor(s2, 0)).toEqual([]);
    const s3 = act(s2, { type: 'playCard', playerId: 'p2', cardId: 'gryphon-4' });
    expect(errorOf(s3, { type: 'playCard', playerId: 'p0', cardId: 'stag-5' })).toBe(
      'mustFollowSuit',
    );
  });

  it('completes a trick; the winner leads next', () => {
    let s = playingState(
      base,
      [
        [num('dragon', 2), num('stag', 5)],
        [num('dragon', 9), num('lion', 1)],
        [num('gryphon', 4), jester()],
      ],
      'gryphon',
    );
    s = act(s, { type: 'playCard', playerId: 'p1', cardId: 'dragon-9' });
    s = act(s, { type: 'playCard', playerId: 'p2', cardId: 'gryphon-4' });
    const r = expectOk(applyAction(s, { type: 'playCard', playerId: 'p0', cardId: 'dragon-2' }));
    expect(r.events[0]).toMatchObject({ type: 'trickCompleted', trick: { winnerIndex: 2 } });
    expect(r.state.turnIndex).toBe(2);
    expect(r.state.round.tricksWon).toEqual([0, 0, 1]);
    expect(r.state.round.currentTrick).toEqual({ leaderIndex: 2, plays: [] });
    expect(r.state.round.hands.map((h) => h.length)).toEqual([1, 1, 1]);
  });

  it('scores the round, then deals the next with a new dealer', () => {
    let s = playingState(base, [[arcane()], [num('lion', 13)], [jester()]], null, [0, 1, 0]);
    const r = expectOk(applyAction(s, { type: 'playCard', playerId: 'p1', cardId: 'lion-13' }));
    s = act(r.state, { type: 'playCard', playerId: 'p2', cardId: 'jester-1' });
    const end = expectOk(applyAction(s, { type: 'playCard', playerId: 'p0', cardId: 'arcane-1' }));
    expect(end.state.phase).toBe('roundEnd');
    expect(end.state.turnIndex).toBeNull();
    expect(end.state.scores).toEqual([-10, -10, 20]);
    expect(end.state.history).toEqual([
      {
        number: 1,
        bids: [0, 1, 0],
        tricksWon: [1, 0, 0],
        points: [-10, -10, 20],
        totals: [-10, -10, 20],
      },
    ]);
    expect(end.events.map((e) => e.type)).toEqual(['trickCompleted', 'roundScored']);
    expect(errorOf(end.state, { type: 'playCard', playerId: 'p1', cardId: 'x' })).toBe(
      'wrongPhase',
    );

    const next = expectOk(applyAction(end.state, { type: 'nextRound' }));
    expect(next.events).toEqual([{ type: 'roundStarted', number: 2 }]);
    expect(next.state.round.number).toBe(2);
    expect(next.state.round.dealerIndex).toBe(1);
    expect(next.state.round.hands.map((h) => h.length)).toEqual([2, 2, 2]);
    expect(next.state.scores).toEqual([-10, -10, 20]);
  });

  it('does not mutate the previous state', () => {
    const s = playingState(base, [[arcane()], [num('lion', 13)], [jester()]], null);
    const snapshot = JSON.stringify(s);
    act(s, { type: 'playCard', playerId: 'p1', cardId: 'lion-13' });
    expect(JSON.stringify(s)).toBe(snapshot);
  });
});

describe('end of game', () => {
  it('the last round has no trump and ends the game', () => {
    let s = newGame(6, { options: { length: 'full' } });
    // Jump to the last round.
    s = { ...s, phase: 'roundEnd', roundIndex: s.schedule.length - 2 };
    s = act(s, { type: 'nextRound' });
    expect(s.round.cardsPerPlayer).toBe(10);
    expect(s.round.trumpCard).toBeNull();
    expect(s.round.trumpSuit).toBeNull();
  });

  it('reports winners including ties', () => {
    expect(leaders([10, 30, 30, -5])).toEqual([1, 2]);
  });
});
