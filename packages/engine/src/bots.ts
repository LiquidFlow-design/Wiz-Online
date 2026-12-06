import { SUITS } from './cards.js';
import { winningPlayIndex } from './rules.js';
import type { Action, Card, Suit } from './types.js';
import type { PlayerView } from './view.js';

/**
 * Bot difficulty levels. The strong "archmage" level (Monte-Carlo search)
 * follows in phase 6.
 */
export type BotLevel = 'apprentice' | 'mage';
export const BOT_LEVELS: readonly BotLevel[] = ['apprentice', 'mage'];

/** Returns a number in [0, 1). Injected so bots are reproducible in tests. */
export type Random = () => number;

/**
 * Decides the bot's next action from its own view of the game (it sees
 * exactly what a human in its seat would see). Returns null if the bot has
 * nothing to do right now.
 */
export function chooseBotAction(view: PlayerView, level: BotLevel, random: Random): Action | null {
  const me = view.you;
  if (me === null) return null;
  const playerId = (view.players[me] as { id: string }).id;

  if (view.phase === 'trumpSelection' && view.turnIndex === me) {
    return { type: 'chooseTrump', playerId, suit: chooseTrump(view.round.hand, level, random) };
  }
  if (view.phase === 'bidding' && view.activePlayers.includes(me) && view.legalBids.length > 0) {
    return { type: 'bid', playerId, bid: chooseBid(view, level, random) };
  }
  if (view.phase === 'playing' && view.turnIndex === me && view.legalCardIds.length > 0) {
    return { type: 'playCard', playerId, cardId: chooseCard(view, level, random).id };
  }
  return null;
}

// ---------------------------------------------------------------------------
// Card evaluation

/** Rough ordering of how strong a card is when it hits the table. */
export function cardPower(card: Card, trump: Suit | null): number {
  if (card.kind === 'arcane') return 100;
  if (card.kind === 'jester') return 0;
  return card.suit === trump ? 40 + card.rank : card.rank;
}

/**
 * Estimated probability that this card wins a trick, used for bidding.
 * Depends on the number of players (more players → more competition) and
 * on how many cards are in play (more cards → more trumps around).
 */
export function trickChance(
  card: Card,
  trump: Suit | null,
  playerCount: number,
  cardsPerPlayer: number,
): number {
  const crowd = Math.sqrt(3 / playerCount);
  if (card.kind === 'arcane') return 0.97;
  if (card.kind === 'jester') return 0;
  if (card.suit === trump) {
    return Math.min(0.95, Math.pow(card.rank / 13, 1.6) * (0.75 + 0.25 * crowd) + 0.05);
  }
  if (card.rank <= 9) return 0.02;
  const base = [0.12, 0.22, 0.38, 0.6][card.rank - 10] as number;
  const trumpPressure =
    trump === null ? 1 : Math.max(0.25, 1 - (cardsPerPlayer * playerCount) / 75);
  return base * crowd * trumpPressure;
}

/**
 * With few players and big hands, middling cards win far more often than
 * their single-card chance suggests (long suits run through, opponents run
 * out of trumps). Calibrated with bot-vs-bot simulations.
 */
function longHandBonus(playerCount: number): number {
  return [0.13, 0.065, 0.03, 0][playerCount - 3] ?? 0;
}

function nearest(options: readonly number[], target: number): number {
  let best = options[0] as number;
  for (const o of options) {
    if (Math.abs(o - target) < Math.abs(best - target)) best = o;
  }
  return best;
}

// ---------------------------------------------------------------------------
// Decisions

function chooseTrump(hand: readonly Card[], level: BotLevel, random: Random): Suit {
  if (level === 'apprentice' && random() < 0.5) {
    return SUITS[Math.floor(random() * SUITS.length)] as Suit;
  }
  let best: Suit = SUITS[0] as Suit;
  let bestScore = -1;
  for (const suit of SUITS) {
    const score = hand.reduce(
      (sum, c) => sum + (c.kind === 'number' && c.suit === suit ? 5 + c.rank : 0),
      0,
    );
    if (score > bestScore) {
      best = suit;
      bestScore = score;
    }
  }
  return best;
}

function chooseBid(view: PlayerView, level: BotLevel, random: Random): number {
  const { hand, trumpSuit, cardsPerPlayer } = view.round;
  const n = view.players.length;

  let estimate: number;
  if (level === 'apprentice') {
    estimate = hand.filter(
      (c) =>
        c.kind === 'arcane' ||
        (c.kind === 'number' && c.suit === trumpSuit && c.rank >= 10) ||
        (c.kind === 'number' && c.rank === 13),
    ).length;
    const r = random();
    if (r < 0.25) estimate -= 1;
    else if (r > 0.75) estimate += 1;
  } else {
    estimate = hand.reduce((sum, c) => sum + trickChance(c, trumpSuit, n, cardsPerPlayer), 0);
    estimate += longHandBonus(n) * cardsPerPlayer * Math.min(1, cardsPerPlayer / 8);
  }
  estimate = Math.max(0, Math.min(cardsPerPlayer, estimate));
  return nearest(view.legalBids, Math.round(estimate));
}

function chooseCard(view: PlayerView, level: BotLevel, random: Random): Card {
  const me = view.you as number;
  const { round } = view;
  const trump = round.trumpSuit;
  const legal = round.hand.filter((c) => view.legalCardIds.includes(c.id));
  const byPower = [...legal].sort((a, b) => cardPower(a, trump) - cardPower(b, trump));
  const weakest = byPower[0] as Card;
  const strongest = byPower[byPower.length - 1] as Card;

  const need = (round.bids[me] ?? 0) - (round.tricksWon[me] ?? 0);

  if (level === 'apprentice') {
    if (random() < 0.4) return legal[Math.floor(random() * legal.length)] as Card;
    return need > 0 ? strongest : weakest;
  }

  // --- mage: rule-based play towards the exact bid ---
  const plays = round.currentTrick.plays;
  const leading = plays.length === 0;
  const isLast = plays.length === view.players.length - 1;
  const wouldWin = (card: Card): boolean =>
    winningPlayIndex([...plays, { playerIndex: me, card }], trump) === plays.length;

  if (need > 0) {
    if (leading) {
      return byPower.find((c) => c.kind === 'arcane') ?? strongest;
    }
    const winners = byPower.filter(wouldWin);
    if (winners.length === 0) return weakest; // cannot win: throw away the least useful card
    if (isLast) return winners[0] as Card; // win as cheaply as possible
    // Others still play: use a card that is likely to hold.
    return winners.find((c) => cardPower(c, trump) >= 12) ?? (winners[winners.length - 1] as Card);
  }

  // need <= 0: avoid tricks.
  if (leading) return weakest;
  const losers = byPower.filter((c) => !wouldWin(c));
  if (losers.length > 0) return losers[losers.length - 1] as Card; // dump the most dangerous loser
  return isLast ? strongest : weakest;
}
