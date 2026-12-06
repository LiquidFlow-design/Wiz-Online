/** The four houses (suits). Display names come from the client's language files. */
export type Suit = 'dragon' | 'gryphon' | 'stag' | 'lion';

export interface NumberCard {
  readonly id: string;
  readonly kind: 'number';
  readonly suit: Suit;
  /** 1–13 */
  readonly rank: number;
}

/** Arkane / Arcane: beats everything; the first one played wins the trick. */
export interface ArcaneCard {
  readonly id: string;
  readonly kind: 'arcane';
}

/** Gaukler / Jester: loses to everything; wins only a trick made of jesters alone. */
export interface JesterCard {
  readonly id: string;
  readonly kind: 'jester';
}

export type Card = NumberCard | ArcaneCard | JesterCard;

export interface PlayerInfo {
  /** Stable, unique id (e.g. the player's tag). */
  readonly id: string;
  readonly name: string;
}

/**
 * How many rounds are played.
 * - `full`: every round from 1 up to 60 / players
 * - `everySecond`: rounds 1, 3, 5, …
 * - a number: the first N rounds
 */
export type GameLength = 'full' | 'everySecond' | number;

export interface GameOptions {
  /** "Kein Aufgehen": the sum of all bids must not equal the number of cards per player. */
  readonly forbidEvenBids: boolean;
  /** All players bid at the same time; bids stay hidden until everybody has bid. */
  readonly simultaneousBids: boolean;
  readonly length: GameLength;
}

export interface GameConfig {
  readonly players: readonly PlayerInfo[];
  /** Seed for shuffling. Same seed + same actions = same game. */
  readonly seed: number;
  /** Index of the dealer of the first round. Defaults to 0. */
  readonly firstDealerIndex?: number;
  readonly options?: Partial<GameOptions>;
}

export interface TrickPlay {
  readonly playerIndex: number;
  readonly card: Card;
}

export interface Trick {
  readonly leaderIndex: number;
  readonly plays: readonly TrickPlay[];
}

export interface CompletedTrick extends Trick {
  readonly winnerIndex: number;
}

export type Phase = 'trumpSelection' | 'bidding' | 'playing' | 'roundEnd' | 'gameOver';

export interface RoundState {
  /** 1-based round number as printed in the score chronicle. */
  readonly number: number;
  readonly cardsPerPlayer: number;
  readonly dealerIndex: number;
  readonly hands: readonly (readonly Card[])[];
  /** The card turned up after dealing, or null if the deck was empty. */
  readonly trumpCard: Card | null;
  /** The trump suit, or null if there is no trump (or it has not been chosen yet). */
  readonly trumpSuit: Suit | null;
  readonly bids: readonly (number | null)[];
  readonly tricksWon: readonly number[];
  readonly currentTrick: Trick;
  readonly completedTricks: readonly CompletedTrick[];
}

export interface RoundResult {
  readonly number: number;
  readonly bids: readonly number[];
  readonly tricksWon: readonly number[];
  /** Points scored this round per player. */
  readonly points: readonly number[];
  /** Cumulative scores after this round. */
  readonly totals: readonly number[];
}

export interface GameState {
  readonly players: readonly PlayerInfo[];
  readonly options: GameOptions;
  /** Card counts of the rounds that will be played, in order. */
  readonly schedule: readonly number[];
  readonly roundIndex: number;
  readonly phase: Phase;
  /** Index of the player who must act, or null when nobody/everybody may act. */
  readonly turnIndex: number | null;
  readonly round: RoundState;
  readonly scores: readonly number[];
  readonly history: readonly RoundResult[];
  /** Internal random number generator state. Never sent to clients. */
  readonly rngState: number;
}

export type Action =
  | { readonly type: 'chooseTrump'; readonly playerId: string; readonly suit: Suit }
  | { readonly type: 'bid'; readonly playerId: string; readonly bid: number }
  | { readonly type: 'playCard'; readonly playerId: string; readonly cardId: string }
  | { readonly type: 'nextRound' };

export type ErrorCode =
  | 'wrongPhase'
  | 'notYourTurn'
  | 'unknownPlayer'
  | 'alreadyBid'
  | 'invalidBid'
  | 'evenBidsForbidden'
  | 'invalidSuit'
  | 'cardNotInHand'
  | 'mustFollowSuit';

export interface GameError {
  readonly code: ErrorCode;
}

export type GameEvent =
  | { readonly type: 'trumpChosen'; readonly playerIndex: number; readonly suit: Suit }
  | { readonly type: 'biddingComplete'; readonly bids: readonly number[] }
  | { readonly type: 'trickCompleted'; readonly trick: CompletedTrick }
  | { readonly type: 'roundScored'; readonly result: RoundResult }
  | {
      readonly type: 'gameOver';
      readonly scores: readonly number[];
      readonly winners: readonly number[];
    }
  | { readonly type: 'roundStarted'; readonly number: number };

export type ActionResult =
  | { readonly ok: true; readonly state: GameState; readonly events: readonly GameEvent[] }
  | { readonly ok: false; readonly error: GameError };
