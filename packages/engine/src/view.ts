import { activePlayers, legalBidsFor, legalCardsFor } from './game.js';
import type {
  Card,
  CompletedTrick,
  GameOptions,
  GameState,
  Phase,
  PlayerInfo,
  RoundResult,
  Suit,
  Trick,
} from './types.js';

/**
 * What one player (or a spectator) is allowed to know. This is the only game
 * data the server ever sends to a client.
 */
export interface PlayerView {
  /** Index of the viewing player, or null for a spectator. */
  readonly you: number | null;
  readonly players: readonly PlayerInfo[];
  readonly options: GameOptions;
  readonly schedule: readonly number[];
  readonly roundIndex: number;
  readonly phase: Phase;
  readonly turnIndex: number | null;
  /** Players who may act right now. */
  readonly activePlayers: readonly number[];
  readonly round: {
    readonly number: number;
    readonly cardsPerPlayer: number;
    readonly dealerIndex: number;
    /** The viewer's own hand (empty for spectators). */
    readonly hand: readonly Card[];
    readonly handCounts: readonly number[];
    readonly trumpCard: Card | null;
    readonly trumpSuit: Suit | null;
    /** Bids; other players' bids are null while simultaneous bidding is running. */
    readonly bids: readonly (number | null)[];
    readonly hasBid: readonly boolean[];
    readonly tricksWon: readonly number[];
    readonly currentTrick: Trick;
    readonly lastTrick: CompletedTrick | null;
  };
  readonly scores: readonly number[];
  readonly history: readonly RoundResult[];
  readonly legalCardIds: readonly string[];
  readonly legalBids: readonly number[];
}

export function getPlayerView(state: GameState, playerIndex: number | null): PlayerView {
  const { round } = state;
  const hideBids = state.phase === 'bidding' && state.options.simultaneousBids;
  const isMe = (i: number): boolean => i === playerIndex;

  return {
    you: playerIndex,
    players: state.players,
    options: state.options,
    schedule: state.schedule,
    roundIndex: state.roundIndex,
    phase: state.phase,
    turnIndex: state.turnIndex,
    activePlayers: activePlayers(state),
    round: {
      number: round.number,
      cardsPerPlayer: round.cardsPerPlayer,
      dealerIndex: round.dealerIndex,
      hand: playerIndex === null ? [] : (round.hands[playerIndex] ?? []),
      handCounts: round.hands.map((h) => h.length),
      trumpCard: round.trumpCard,
      trumpSuit: round.trumpSuit,
      bids: round.bids.map((b, i) => (hideBids && !isMe(i) ? null : b)),
      hasBid: round.bids.map((b) => b !== null),
      tricksWon: round.tricksWon,
      currentTrick: round.currentTrick,
      lastTrick: round.completedTricks.at(-1) ?? null,
    },
    scores: state.scores,
    history: state.history,
    legalCardIds: playerIndex === null ? [] : legalCardsFor(state, playerIndex).map((c) => c.id),
    legalBids: playerIndex === null ? [] : legalBidsFor(state, playerIndex),
  };
}
