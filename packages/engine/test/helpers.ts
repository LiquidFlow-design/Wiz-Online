import {
  applyAction,
  createGame,
  type Action,
  type ActionResult,
  type Card,
  type GameConfig,
  type GameState,
  type PlayerInfo,
  type Suit,
} from '../src/index.js';

export const players = (n: number): PlayerInfo[] =>
  Array.from({ length: n }, (_, i) => ({ id: `p${i}`, name: `Player ${i}` }));

export const num = (suit: Suit, rank: number): Card => ({
  id: `${suit}-${rank}`,
  kind: 'number',
  suit,
  rank,
});
export const arcane = (i = 1): Card => ({ id: `arcane-${i}`, kind: 'arcane' });
export const jester = (i = 1): Card => ({ id: `jester-${i}`, kind: 'jester' });

export function newGame(n = 3, extra: Partial<GameConfig> = {}): GameState {
  return createGame({ players: players(n), seed: 1, ...extra });
}

/** Applies an action that must succeed. */
export function act(state: GameState, action: Action): GameState {
  return expectOk(applyAction(state, action)).state;
}

export function expectOk(result: ActionResult): Extract<ActionResult, { ok: true }> {
  if (!result.ok) throw new Error(`Expected success, got ${result.error.code}`);
  return result;
}

/** Finds a seed whose first dealt trump card satisfies `predicate`. */
export function seedWhere(
  n: number,
  predicate: (s: GameState) => boolean,
  extra: Partial<GameConfig> = {},
): GameState {
  for (let seed = 1; seed < 10_000; seed++) {
    const s = createGame({ players: players(n), seed, ...extra });
    if (predicate(s)) return s;
  }
  throw new Error('No seed found');
}

/** Replaces the hands and trump of the current round, already in the playing phase. */
export function playingState(
  base: GameState,
  hands: Card[][],
  trumpSuit: Suit | null,
  bids?: number[],
): GameState {
  return {
    ...base,
    phase: 'playing',
    turnIndex: base.round.currentTrick.leaderIndex,
    round: {
      ...base.round,
      cardsPerPlayer: hands[0]?.length ?? 0,
      hands,
      trumpSuit,
      bids: bids ?? hands.map(() => 0),
    },
  };
}
