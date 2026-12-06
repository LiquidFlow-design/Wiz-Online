import {
  activePlayers,
  applyAction,
  chooseBotAction,
  createGame,
  getPlayerView,
  type Action,
  type BotLevel,
  type CompletedTrick,
  type GameOptions,
  type GameState,
  type PlayerView,
  type Suit,
} from '@arkanum/engine';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

export type BotSpeed = 'normal' | 'fast';

export interface LocalBot {
  name: string;
  level: BotLevel;
}

export interface LocalSetup {
  playerName: string;
  bots: LocalBot[];
  options: Partial<GameOptions>;
  speed: BotSpeed;
  seed: number;
}

/** The human always sits at index 0 in a local game. */
export const HUMAN = 0;
export const HUMAN_ID = 'you';

const TIMING: Record<BotSpeed, { botMin: number; botMax: number; trick: number; collect: number }> =
  {
    normal: { botMin: 700, botMax: 1400, trick: 1500, collect: 450 },
    fast: { botMin: 40, botMax: 80, trick: 220, collect: 100 },
  };

/** The completed trick currently shown on the table before it is collected. */
export interface ShownTrick {
  trick: CompletedTrick;
  collecting: boolean;
}

export interface LocalGame {
  view: PlayerView;
  shownTrick: ShownTrick | null;
  /** Bot level per seat (null for the human). */
  levels: readonly (BotLevel | null)[];
  bid: (bid: number) => void;
  chooseTrump: (suit: Suit) => void;
  play: (cardId: string) => void;
  nextRound: () => void;
}

export function createLocalGame(setup: LocalSetup): GameState {
  const players = [
    { id: HUMAN_ID, name: setup.playerName },
    ...setup.bots.map((b, i) => ({ id: `bot${i + 1}`, name: b.name })),
  ];
  return createGame({
    players,
    seed: setup.seed,
    options: setup.options,
    firstDealerIndex: setup.seed % players.length,
  });
}

/**
 * Runs a game against bots entirely in the browser. The UI only sees the
 * human's PlayerView – exactly what it will get from the server later.
 */
export function useLocalGame(setup: LocalSetup): LocalGame {
  const [state, setState] = useState(() => createLocalGame(setup));
  const [shownTrick, setShownTrick] = useState<ShownTrick | null>(null);
  const stateRef = useRef(state);
  const timing = TIMING[setup.speed];
  const levels = useMemo(() => [null, ...setup.bots.map((b) => b.level)], [setup.bots]);

  const apply = useCallback((action: Action): void => {
    const result = applyAction(stateRef.current, action);
    if (!result.ok) {
      console.warn('Rejected action', action, result.error.code);
      return;
    }
    stateRef.current = result.state;
    setState(result.state);
    const completed = result.events.find((e) => e.type === 'trickCompleted');
    if (completed) setShownTrick({ trick: completed.trick, collecting: false });
  }, []);

  // Show a completed trick for a moment, then sweep it to the winner.
  useEffect(() => {
    if (!shownTrick) return;
    if (!shownTrick.collecting) {
      const t = setTimeout(
        () => setShownTrick((s) => (s ? { ...s, collecting: true } : s)),
        timing.trick,
      );
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setShownTrick(null), timing.collect);
    return () => clearTimeout(t);
  }, [shownTrick, timing]);

  // Let the bots act, one at a time, with a natural pause.
  useEffect(() => {
    if (shownTrick || state.phase === 'roundEnd' || state.phase === 'gameOver') return;
    const actor = activePlayers(state).find((i) => i !== HUMAN);
    if (actor === undefined) return;
    const level = levels[actor] as BotLevel;
    const delay = timing.botMin + Math.random() * (timing.botMax - timing.botMin);
    const t = setTimeout(() => {
      const action = chooseBotAction(getPlayerView(state, actor), level, Math.random);
      if (action) apply(action);
    }, delay);
    return () => clearTimeout(t);
  }, [state, shownTrick, levels, timing, apply]);

  const view = useMemo(() => getPlayerView(state, HUMAN), [state]);

  return {
    view,
    shownTrick,
    levels,
    bid: (bid) => apply({ type: 'bid', playerId: HUMAN_ID, bid }),
    chooseTrump: (suit) => apply({ type: 'chooseTrump', playerId: HUMAN_ID, suit }),
    play: (cardId) => {
      if (!shownTrick) apply({ type: 'playCard', playerId: HUMAN_ID, cardId });
    },
    nextRound: () => apply({ type: 'nextRound' }),
  };
}

export const BOT_NAMES = [
  'Bruder Anselm',
  'Hexe Morwen',
  'Ser Galbrecht',
  'Meisterin Isolde',
  'Barde Wendelin',
  'Alchemist Theobald',
  'Gräfin Rosalind',
  'Jäger Ulf',
];

/** Picks `count` distinct bot names. */
export function pickBotNames(count: number, random: () => number = Math.random): string[] {
  const pool = [...BOT_NAMES];
  const names: string[] = [];
  for (let i = 0; i < count && pool.length > 0; i++) {
    names.push(pool.splice(Math.floor(random() * pool.length), 1)[0] as string);
  }
  return names;
}
