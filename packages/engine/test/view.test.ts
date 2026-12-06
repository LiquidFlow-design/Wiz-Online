import { describe, expect, it } from 'vitest';
import { getPlayerView } from '../src/index.js';
import { act, newGame, seedWhere } from './helpers.js';

describe('getPlayerView', () => {
  it('shows only the own hand', () => {
    const s = newGame(4, { seed: 5 });
    const view = getPlayerView(s, 2);
    expect(view.you).toBe(2);
    expect(view.round.hand).toEqual(s.round.hands[2]);
    expect(view.round.handCounts).toEqual([1, 1, 1, 1]);
    const json = JSON.stringify(view);
    for (const i of [0, 1, 3]) {
      expect(json).not.toContain(s.round.hands[i]![0]!.id);
    }
    expect(json).not.toContain('rngState');
  });

  it('gives spectators no hand and no moves', () => {
    const view = getPlayerView(newGame(3), null);
    expect(view.round.hand).toEqual([]);
    expect(view.legalBids).toEqual([]);
    expect(view.legalCardIds).toEqual([]);
  });

  it('hides other bids during simultaneous bidding', () => {
    let s = seedWhere(3, (g) => g.phase === 'bidding', { options: { simultaneousBids: true } });
    s = act(s, { type: 'bid', playerId: 'p1', bid: 1 });
    const v0 = getPlayerView(s, 0);
    expect(v0.round.bids).toEqual([null, null, null]);
    expect(v0.round.hasBid).toEqual([false, true, false]);
    expect(v0.legalBids).toEqual([0, 1]);
    expect(getPlayerView(s, 1).round.bids).toEqual([null, 1, null]);
  });

  it('exposes legal cards and the last completed trick', () => {
    let s = seedWhere(3, (g) => g.phase === 'bidding');
    s = act(s, { type: 'bid', playerId: 'p1', bid: 0 });
    s = act(s, { type: 'bid', playerId: 'p2', bid: 0 });
    s = act(s, { type: 'bid', playerId: 'p0', bid: 0 });
    const v = getPlayerView(s, 1);
    expect(v.legalCardIds).toEqual([s.round.hands[1]![0]!.id]);
    expect(v.round.lastTrick).toBeNull();
    for (const p of ['p1', 'p2', 'p0']) {
      const idx = Number(p.slice(1));
      s = act(s, { type: 'playCard', playerId: p, cardId: s.round.hands[idx]![0]!.id });
    }
    expect(getPlayerView(s, 0).round.lastTrick?.plays).toHaveLength(3);
  });
});
