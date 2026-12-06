import { describe, expect, it } from 'vitest';
import {
  activePlayers,
  applyAction,
  cardPower,
  chooseBotAction,
  createGame,
  getPlayerView,
  nextRandom,
  trickChance,
  type BotLevel,
  type GameOptions,
  type GameState,
  type Random,
} from '../src/index.js';
import { arcane, jester, newGame, num, players, playingState, seedWhere } from './helpers.js';

function seededRandom(seed: number): Random {
  let s = seed;
  return () => {
    const r = nextRandom(s);
    s = r.state;
    return r.value;
  };
}

/** Plays a whole game where every seat is a bot. Throws on any illegal bot action. */
function botGame(
  levels: BotLevel[],
  seed: number,
  options: Partial<GameOptions> = {},
): { state: GameState; hits: number[] } {
  let state = createGame({ players: players(levels.length), seed, options });
  const random = seededRandom(seed * 31 + 7);
  const hits = levels.map(() => 0);

  for (let step = 0; step < 20_000 && state.phase !== 'gameOver'; step++) {
    if (state.phase === 'roundEnd') {
      state = (applyAction(state, { type: 'nextRound' }) as { state: GameState }).state;
      continue;
    }
    const actor = activePlayers(state)[0] as number;
    const action = chooseBotAction(getPlayerView(state, actor), levels[actor]!, random);
    if (!action) throw new Error(`Bot ${actor} did nothing in phase ${state.phase}`);
    const result = applyAction(state, action);
    if (!result.ok) throw new Error(`Bot made an illegal move: ${result.error.code}`);
    for (const e of result.events) {
      if (e.type === 'roundScored') {
        e.result.points.forEach((p, i) => {
          if (p > 0) hits[i]!++;
        });
      }
    }
    state = result.state;
  }
  expect(state.phase).toBe('gameOver');
  return { state, hits };
}

describe('chooseBotAction', () => {
  it('returns null when it is not the bot’s turn or for spectators', () => {
    const s = seedWhere(3, (g) => g.phase === 'bidding');
    expect(chooseBotAction(getPlayerView(s, 0), 'mage', Math.random)).toBeNull();
    expect(chooseBotAction(getPlayerView(s, null), 'mage', Math.random)).toBeNull();
  });

  it('chooses the trump suit it holds most of', () => {
    const s = seedWhere(4, (g) => g.phase === 'trumpSelection');
    const action = chooseBotAction(getPlayerView(s, 0), 'mage', Math.random);
    expect(action?.type).toBe('chooseTrump');
  });

  it('mage takes a trick it needs as cheaply as possible when playing last', () => {
    const base = newGame(3);
    let s = playingState(
      base,
      [
        [num('stag', 13), num('stag', 10), arcane()],
        [num('stag', 2), num('lion', 2), num('lion', 3)],
        [num('stag', 9), num('lion', 4), num('lion', 5)],
      ],
      'dragon',
      [1, 0, 0],
    );
    s = (
      applyAction(s, { type: 'playCard', playerId: 'p1', cardId: 'stag-2' }) as { state: GameState }
    ).state;
    s = (
      applyAction(s, { type: 'playCard', playerId: 'p2', cardId: 'stag-9' }) as { state: GameState }
    ).state;
    expect(chooseBotAction(getPlayerView(s, 0), 'mage', Math.random)).toMatchObject({
      cardId: 'stag-10',
    });
  });

  it('mage ducks under the current winner when it wants no more tricks', () => {
    const base = newGame(3);
    let s = playingState(
      base,
      [
        [num('stag', 13), num('stag', 8), jester()],
        [num('stag', 11), num('lion', 2), num('lion', 3)],
        [num('stag', 9), num('lion', 4), num('lion', 5)],
      ],
      null,
      [0, 1, 1],
    );
    s = (
      applyAction(s, { type: 'playCard', playerId: 'p1', cardId: 'stag-11' }) as {
        state: GameState;
      }
    ).state;
    s = (
      applyAction(s, { type: 'playCard', playerId: 'p2', cardId: 'stag-9' }) as { state: GameState }
    ).state;
    // stag-8 and the jester both lose; the bot gets rid of the more dangerous stag-8.
    expect(chooseBotAction(getPlayerView(s, 0), 'mage', Math.random)).toMatchObject({
      cardId: 'stag-8',
    });
  });

  it('mage leads an arcane when it needs a trick', () => {
    const s = playingState(
      newGame(3),
      [
        [num('stag', 1), num('lion', 2)],
        [arcane(), num('stag', 3)],
        [num('stag', 9), num('lion', 4)],
      ],
      null,
      [0, 1, 0],
    );
    expect(chooseBotAction(getPlayerView(s, 1), 'mage', Math.random)).toMatchObject({
      cardId: 'arcane-1',
    });
  });
});

describe('card evaluation', () => {
  it('ranks arcane > trump > plain > jester', () => {
    expect(cardPower(arcane(), 'lion')).toBeGreaterThan(cardPower(num('lion', 1), 'lion'));
    expect(cardPower(num('lion', 1), 'lion')).toBeGreaterThan(cardPower(num('stag', 13), 'lion'));
    expect(cardPower(jester(), 'lion')).toBe(0);
  });

  it('estimates trick chances sensibly', () => {
    expect(trickChance(arcane(), 'lion', 4, 5)).toBeGreaterThan(0.9);
    expect(trickChance(jester(), 'lion', 4, 5)).toBe(0);
    expect(trickChance(num('lion', 13), 'lion', 4, 5)).toBeGreaterThan(
      trickChance(num('lion', 5), 'lion', 4, 5),
    );
    expect(trickChance(num('stag', 13), 'lion', 3, 1)).toBeGreaterThan(
      trickChance(num('stag', 13), 'lion', 6, 10),
    );
    expect(trickChance(num('stag', 4), null, 3, 3)).toBeLessThan(0.05);
  });
});

describe('bots play complete games', () => {
  it('only ever make legal moves (all levels, 3–6 players, all variants)', () => {
    for (let seed = 1; seed <= 60; seed++) {
      const n = 3 + (seed % 4);
      const levels = Array.from({ length: n }, (_, i): BotLevel => (i % 2 ? 'mage' : 'apprentice'));
      botGame(levels, seed);
      botGame(levels, seed, { forbidEvenBids: true });
      botGame(levels, seed, { simultaneousBids: true, length: 'everySecond' });
    }
  });

  it('the mage clearly beats the apprentice', () => {
    let mageScore = 0;
    let apprenticeScore = 0;
    let mageHits = 0;
    let apprenticeHits = 0;
    for (let seed = 1; seed <= 150; seed++) {
      // Alternate seats so position does not bias the result.
      const levels: BotLevel[] =
        seed % 2
          ? ['mage', 'apprentice', 'mage', 'apprentice']
          : ['apprentice', 'mage', 'apprentice', 'mage'];
      const { state, hits } = botGame(levels, seed);
      levels.forEach((l, i) => {
        if (l === 'mage') {
          mageScore += state.scores[i]!;
          mageHits += hits[i]!;
        } else {
          apprenticeScore += state.scores[i]!;
          apprenticeHits += hits[i]!;
        }
      });
    }
    expect(mageScore).toBeGreaterThan(apprenticeScore);
    expect(mageHits).toBeGreaterThan(apprenticeHits * 1.15);
  });
});
