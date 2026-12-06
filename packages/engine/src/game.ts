import { createDeck, isSuit, MAX_PLAYERS, MIN_PLAYERS } from './cards.js';
import { shuffle } from './rng.js';
import { legalBids, legalCards, roundSchedule, scoreRound, winningPlayIndex } from './rules.js';
import type {
  Action,
  ActionResult,
  Card,
  CompletedTrick,
  ErrorCode,
  GameConfig,
  GameEvent,
  GameOptions,
  GameState,
  Phase,
  RoundResult,
  RoundState,
  Suit,
  TrickPlay,
} from './types.js';

export const DEFAULT_OPTIONS: GameOptions = {
  forbidEvenBids: false,
  simultaneousBids: false,
  length: 'full',
};

const fail = (code: ErrorCode): ActionResult => ({ ok: false, error: { code } });

/** Creates a new game and deals the first round. Throws on an invalid configuration. */
export function createGame(config: GameConfig): GameState {
  const { players } = config;
  if (players.length < MIN_PLAYERS || players.length > MAX_PLAYERS) {
    throw new Error(`A game needs ${MIN_PLAYERS}–${MAX_PLAYERS} players, got ${players.length}`);
  }
  if (new Set(players.map((p) => p.id)).size !== players.length) {
    throw new Error('Player ids must be unique');
  }
  const options: GameOptions = { ...DEFAULT_OPTIONS, ...config.options };
  if (options.forbidEvenBids && options.simultaneousBids) {
    throw new Error('forbidEvenBids cannot be combined with simultaneousBids');
  }
  const firstDealer = config.firstDealerIndex ?? 0;
  if (!Number.isInteger(firstDealer) || firstDealer < 0 || firstDealer >= players.length) {
    throw new Error('firstDealerIndex is out of range');
  }

  const schedule = roundSchedule(players.length, options.length);
  const base = {
    players: [...players],
    options,
    schedule,
    scores: players.map(() => 0),
    history: [],
  };
  return { ...base, ...dealRound(base, 0, firstDealer, config.seed | 0) };
}

/** Deals round `roundIndex` and returns the round-dependent part of the state. */
function dealRound(
  game: Pick<GameState, 'players' | 'options' | 'schedule'>,
  roundIndex: number,
  dealerIndex: number,
  rngState: number,
): Pick<GameState, 'roundIndex' | 'phase' | 'turnIndex' | 'round' | 'rngState'> {
  const n = game.players.length;
  const cardsPerPlayer = game.schedule[roundIndex] as number;
  const shuffled = shuffle(createDeck(), rngState);
  const deck = shuffled.items;

  const hands: Card[][] = game.players.map(() => []);
  for (let c = 0; c < cardsPerPlayer; c++) {
    for (let p = 0; p < n; p++) {
      const seat = (dealerIndex + 1 + p) % n;
      (hands[seat] as Card[]).push(deck[c * n + p] as Card);
    }
  }
  const trumpCard = deck[cardsPerPlayer * n] ?? null;
  const trumpSuit = trumpCard?.kind === 'number' ? trumpCard.suit : null;
  const needsTrumpChoice = trumpCard?.kind === 'arcane';

  const round: RoundState = {
    number: roundIndex + 1,
    cardsPerPlayer,
    dealerIndex,
    hands,
    trumpCard,
    trumpSuit,
    bids: game.players.map(() => null),
    tricksWon: game.players.map(() => 0),
    currentTrick: { leaderIndex: (dealerIndex + 1) % n, plays: [] },
    completedTricks: [],
  };

  let phase: Phase;
  let turnIndex: number | null;
  if (needsTrumpChoice) {
    phase = 'trumpSelection';
    turnIndex = dealerIndex;
  } else {
    phase = 'bidding';
    turnIndex = game.options.simultaneousBids ? null : (dealerIndex + 1) % n;
  }
  return { roundIndex, phase, turnIndex, round, rngState: shuffled.state };
}

export function playerIndexOf(state: GameState, playerId: string): number {
  return state.players.findIndex((p) => p.id === playerId);
}

/** The players allowed to act right now (several during simultaneous bidding). */
export function activePlayers(state: GameState): number[] {
  if (state.phase === 'bidding' && state.options.simultaneousBids) {
    return state.round.bids.flatMap((b, i) => (b === null ? [i] : []));
  }
  return state.turnIndex === null ? [] : [state.turnIndex];
}

/** Cards the player may play now; empty if it is not their turn to play. */
export function legalCardsFor(state: GameState, playerIndex: number): Card[] {
  if (state.phase !== 'playing' || state.turnIndex !== playerIndex) return [];
  return legalCards(state.round.hands[playerIndex] ?? [], state.round.currentTrick);
}

/** Bids the player may make now; empty if they cannot bid. */
export function legalBidsFor(state: GameState, playerIndex: number): number[] {
  if (state.phase !== 'bidding') return [];
  if (!activePlayers(state).includes(playerIndex)) return [];
  const others = state.round.bids.filter((_, i) => i !== playerIndex);
  return legalBids(state.round.cardsPerPlayer, others, state.options.forbidEvenBids);
}

/** Indices of the players with the highest score. */
export function leaders(scores: readonly number[]): number[] {
  const best = Math.max(...scores);
  return scores.flatMap((s, i) => (s === best ? [i] : []));
}

export function isLastRound(state: GameState): boolean {
  return state.roundIndex === state.schedule.length - 1;
}

/** Applies an action. Never mutates `state`. */
export function applyAction(state: GameState, action: Action): ActionResult {
  switch (action.type) {
    case 'nextRound':
      return nextRound(state);
    case 'chooseTrump':
    case 'bid':
    case 'playCard': {
      const playerIndex = playerIndexOf(state, action.playerId);
      if (playerIndex === -1) return fail('unknownPlayer');
      if (action.type === 'chooseTrump') return chooseTrump(state, playerIndex, action.suit);
      if (action.type === 'bid') return placeBid(state, playerIndex, action.bid);
      return playCard(state, playerIndex, action.cardId);
    }
  }
}

function chooseTrump(state: GameState, playerIndex: number, suit: Suit): ActionResult {
  if (state.phase !== 'trumpSelection') return fail('wrongPhase');
  if (state.turnIndex !== playerIndex) return fail('notYourTurn');
  if (!isSuit(suit)) return fail('invalidSuit');
  const n = state.players.length;
  return {
    ok: true,
    state: {
      ...state,
      phase: 'bidding',
      turnIndex: state.options.simultaneousBids ? null : (state.round.dealerIndex + 1) % n,
      round: { ...state.round, trumpSuit: suit },
    },
    events: [{ type: 'trumpChosen', playerIndex, suit }],
  };
}

function placeBid(state: GameState, playerIndex: number, bid: number): ActionResult {
  if (state.phase !== 'bidding') return fail('wrongPhase');
  const { round, options } = state;
  if (options.simultaneousBids) {
    if (round.bids[playerIndex] !== null) return fail('alreadyBid');
  } else if (state.turnIndex !== playerIndex) {
    return fail('notYourTurn');
  }
  if (!Number.isInteger(bid) || bid < 0 || bid > round.cardsPerPlayer) return fail('invalidBid');
  if (!legalBidsFor(state, playerIndex).includes(bid)) return fail('evenBidsForbidden');

  const bids = round.bids.map((b, i) => (i === playerIndex ? bid : b));
  const n = state.players.length;
  const complete = bids.every((b) => b !== null);

  if (!complete) {
    return {
      ok: true,
      state: {
        ...state,
        turnIndex: options.simultaneousBids ? null : (playerIndex + 1) % n,
        round: { ...round, bids },
      },
      events: [],
    };
  }
  return {
    ok: true,
    state: {
      ...state,
      phase: 'playing',
      turnIndex: round.currentTrick.leaderIndex,
      round: { ...round, bids },
    },
    events: [{ type: 'biddingComplete', bids: bids as number[] }],
  };
}

function playCard(state: GameState, playerIndex: number, cardId: string): ActionResult {
  if (state.phase !== 'playing') return fail('wrongPhase');
  if (state.turnIndex !== playerIndex) return fail('notYourTurn');
  const { round } = state;
  const hand = round.hands[playerIndex] as readonly Card[];
  const card = hand.find((c) => c.id === cardId);
  if (!card) return fail('cardNotInHand');
  if (!legalCards(hand, round.currentTrick).some((c) => c.id === cardId)) {
    return fail('mustFollowSuit');
  }

  const n = state.players.length;
  const hands = round.hands.map((h, i) =>
    i === playerIndex ? h.filter((c) => c.id !== cardId) : h,
  );
  const plays = [...round.currentTrick.plays, { playerIndex, card }];

  if (plays.length < n) {
    return {
      ok: true,
      state: {
        ...state,
        turnIndex: (playerIndex + 1) % n,
        round: { ...round, hands, currentTrick: { ...round.currentTrick, plays } },
      },
      events: [],
    };
  }

  // Trick complete.
  const winnerIndex = (plays[winningPlayIndex(plays, round.trumpSuit)] as TrickPlay).playerIndex;
  const trick: CompletedTrick = { leaderIndex: round.currentTrick.leaderIndex, plays, winnerIndex };
  const tricksWon = round.tricksWon.map((t, i) => (i === winnerIndex ? t + 1 : t));
  const nextRoundState: RoundState = {
    ...round,
    hands,
    tricksWon,
    currentTrick: { leaderIndex: winnerIndex, plays: [] },
    completedTricks: [...round.completedTricks, trick],
  };
  const events: GameEvent[] = [{ type: 'trickCompleted', trick }];

  if (hands.some((h) => h.length > 0)) {
    return {
      ok: true,
      state: { ...state, turnIndex: winnerIndex, round: nextRoundState },
      events,
    };
  }

  // Round complete: score it.
  const bids = nextRoundState.bids as number[];
  const points = bids.map((b, i) => scoreRound(b, tricksWon[i] as number));
  const totals = state.scores.map((s, i) => s + (points[i] as number));
  const result: RoundResult = { number: round.number, bids, tricksWon, points, totals };
  events.push({ type: 'roundScored', result });

  const last = isLastRound(state);
  if (last) events.push({ type: 'gameOver', scores: totals, winners: leaders(totals) });

  return {
    ok: true,
    state: {
      ...state,
      phase: last ? 'gameOver' : 'roundEnd',
      turnIndex: null,
      round: nextRoundState,
      scores: totals,
      history: [...state.history, result],
    },
    events,
  };
}

function nextRound(state: GameState): ActionResult {
  if (state.phase !== 'roundEnd') return fail('wrongPhase');
  const roundIndex = state.roundIndex + 1;
  const dealer = (state.round.dealerIndex + 1) % state.players.length;
  const dealt = dealRound(state, roundIndex, dealer, state.rngState);
  return {
    ok: true,
    state: { ...state, ...dealt },
    events: [{ type: 'roundStarted', number: dealt.round.number }],
  };
}
