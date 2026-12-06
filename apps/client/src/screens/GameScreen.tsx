import {
  compareCardsForDisplay,
  leaders,
  SUITS,
  type BotLevel,
  type Card,
  type PlayerView,
  type Suit,
  type TrickPlay,
} from '@arkanum/engine';
import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { CardBack, CardView } from '../components/Card.js';
import { Scene } from '../components/Scene.js';
import { SuitIcon } from '../components/SuitIcon.js';
import { fanLayout, relativeSeat, seatDirection, seatPoint, trickPoint } from '../game/layout.js';
import { HUMAN, useLocalGame, type LocalSetup, type ShownTrick } from '../game/useLocalGame.js';
import { layoutMode } from '../ui/scale.js';

/** Card width in hand at the reference layout, in units of --u. */
const HAND_CARD_WIDTH = 150;

function readScale(): number {
  const v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--ui-scale'));
  return Number.isFinite(v) && v > 0 ? v : 1;
}

export function GameScreen({
  setup,
  onExit,
  onRestart,
}: {
  setup: LocalSetup;
  onExit: () => void;
  onRestart: () => void;
}) {
  const { t } = useTranslation();
  const game = useLocalGame(setup);
  const { view, shownTrick } = game;
  const [chronicleOpen, setChronicleOpen] = useState(
    () => layoutMode(window.innerWidth, window.innerHeight) === 'wide',
  );
  const n = view.players.length;

  const leave = (): void => {
    if (view.phase === 'gameOver' || window.confirm(t('game.leaveConfirm'))) onExit();
  };

  const showRoundResult = view.phase === 'roundEnd' && !shownTrick;
  const showGameOver = view.phase === 'gameOver' && !shownTrick;
  const myTurnToBid = view.phase === 'bidding' && view.legalBids.length > 0;
  const myTurnToChoose = view.phase === 'trumpSelection' && view.turnIndex === HUMAN;

  return (
    <div className={`game ${chronicleOpen ? 'game--chronicle' : ''}`}>
      <Scene variant="game" />

      <header className="game__bar">
        <div className="game__round">
          {t('game.round', { current: view.roundIndex + 1, total: view.schedule.length })}
        </div>
        <Prompt view={view} shownTrick={shownTrick} />
        <div className="game__bar-actions">
          <button
            className="bar-button"
            aria-pressed={chronicleOpen}
            onClick={() => setChronicleOpen((o) => !o)}
          >
            {t('game.chronicle')}
          </button>
          <button className="bar-button" onClick={leave}>
            {t('game.leave')}
          </button>
        </div>
      </header>

      <div className="table" data-players={n}>
        <TrumpDisplay view={view} />

        {view.players.map((p, i) =>
          i === HUMAN ? null : (
            <Seat key={p.id} view={view} index={i} level={game.levels[i] ?? null} />
          ),
        )}

        <Trick view={view} shownTrick={shownTrick} />

        {myTurnToBid && !shownTrick && <BidDialog view={view} onBid={game.bid} />}
        {myTurnToChoose && <TrumpDialog onChoose={game.chooseTrump} />}
      </div>

      <MyPlate view={view} />

      <Hand
        cards={view.round.hand}
        trump={view.round.trumpSuit}
        legalIds={shownTrick ? [] : view.legalCardIds}
        onPlay={game.play}
      />

      {chronicleOpen && <Chronicle view={view} />}

      {showRoundResult && <RoundResult view={view} onNext={game.nextRound} />}
      {showGameOver && <GameOver view={view} onAgain={onRestart} onMenu={onExit} />}
    </div>
  );
}

// ---------------------------------------------------------------------------

function useName() {
  const { t } = useTranslation();
  return (view: PlayerView, index: number): string =>
    index === HUMAN ? t('game.you') : (view.players[index]?.name ?? '?');
}

function Prompt({ view, shownTrick }: { view: PlayerView; shownTrick: ShownTrick | null }) {
  const { t } = useTranslation();
  const nameOf = useName();
  let text = '';
  const active = view.turnIndex;
  if (shownTrick) {
    const w = shownTrick.trick.winnerIndex;
    text =
      w === HUMAN
        ? t('game.prompt.trickWonByYou')
        : t('game.prompt.trickWonBy', { name: nameOf(view, w) });
  } else if (view.phase === 'trumpSelection' && active !== null) {
    text =
      active === HUMAN
        ? t('game.prompt.chooseTrump')
        : t('game.prompt.othersChooseTrump', { name: nameOf(view, active) });
  } else if (view.phase === 'bidding') {
    if (view.legalBids.length > 0) text = t('game.prompt.yourBid');
    else if (active !== null) text = t('game.prompt.othersBid', { name: nameOf(view, active) });
    else text = t('game.prompt.waitingBids');
  } else if (view.phase === 'playing' && active !== null) {
    text =
      active === HUMAN
        ? t('game.prompt.yourTurn')
        : t('game.prompt.othersTurn', { name: nameOf(view, active) });
  }
  return (
    <div className="game__prompt" role="status" aria-live="polite">
      {text}
    </div>
  );
}

function TrumpDisplay({ view }: { view: PlayerView }) {
  const { t } = useTranslation();
  const { trumpCard, trumpSuit } = view.round;
  let label: string;
  if (trumpSuit) label = t(`cards.suits.${trumpSuit}`);
  else if (view.phase === 'trumpSelection') label = t('game.trumpPending');
  else label = t('game.noTrump');

  return (
    <div className="trump" data-testid="trump">
      <div className="trump__deck">
        <CardBack size="mini" className="trump__deck-card" />
        <CardBack size="mini" className="trump__deck-card" />
        {trumpCard ? (
          <CardView card={trumpCard} size="mini" className="trump__card" />
        ) : (
          <CardBack size="mini" className="trump__card" />
        )}
      </div>
      <div className="trump__label">
        <span>{t('game.trump')}</span>
        <strong className={trumpSuit ? `suit-text--${trumpSuit}` : ''}>
          {trumpSuit && <SuitIcon kind={trumpSuit} className="inline-icon" />} {label}
        </strong>
      </div>
    </div>
  );
}

function BidStatus({ view, index }: { view: PlayerView; index: number }) {
  const { t } = useTranslation();
  const bid = view.round.bids[index];
  const won = view.round.tricksWon[index] ?? 0;
  let bidText: string;
  if (bid !== null && bid !== undefined) bidText = String(bid);
  else if (view.round.hasBid[index]) bidText = '✓';
  else bidText = t('game.notBid');
  const hit = bid !== null && bid !== undefined && bid === won;
  return (
    <div className="bid-status">
      <span title={t('game.bid')}>
        {t('game.bid')} <strong>{bidText}</strong>
      </span>
      <span title={t('game.tricks')} className={hit ? 'is-on-target' : ''}>
        {t('game.tricks')} <strong>{won}</strong>
      </span>
    </div>
  );
}

function Seat({ view, index, level }: { view: PlayerView; index: number; level: BotLevel | null }) {
  const { t } = useTranslation();
  const n = view.players.length;
  const rel = relativeSeat(index, view.you ?? 0, n);
  const pos = seatPoint(rel, n);
  const player = view.players[index]!;
  const active = view.activePlayers.includes(index);
  const isDealer = view.round.dealerIndex === index;
  const count = view.round.handCounts[index] ?? 0;
  const backs = Math.min(count, 6);

  return (
    <div
      className={`seat ${active ? 'is-active' : ''}`}
      style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
      data-testid={`seat-${index}`}
    >
      <div className="seat__hand" aria-hidden="true">
        {Array.from({ length: backs }, (_, i) => (
          <CardBack
            key={i}
            size="mini"
            className="seat__back"
            style={{ '--i': i - (backs - 1) / 2 } as CSSProperties}
          />
        ))}
      </div>
      <div className="seat__plate">
        <div className="crest">{player.name.charAt(0)}</div>
        <div className="seat__info">
          <div className="seat__name">
            {player.name}
            {isDealer && <span className="badge">{t('game.dealer')}</span>}
          </div>
          <div className="seat__meta">
            {level && <span className="seat__level">{t(`levels.${level}`)}</span>}
            <span className="seat__score">
              {view.scores[index]} {t('game.points')}
            </span>
          </div>
          <BidStatus view={view} index={index} />
        </div>
      </div>
    </div>
  );
}

function MyPlate({ view }: { view: PlayerView }) {
  const { t } = useTranslation();
  const me = view.you ?? HUMAN;
  const active = view.activePlayers.includes(me);
  return (
    <div className={`my-plate ${active ? 'is-active' : ''}`} data-testid="my-plate">
      <div className="crest crest--me">{(view.players[me]?.name ?? '?').charAt(0)}</div>
      <div className="seat__info">
        <div className="seat__name">
          {view.players[me]?.name}
          {view.round.dealerIndex === me && <span className="badge">{t('game.dealer')}</span>}
        </div>
        <div className="seat__meta">
          <span className="seat__score">
            {view.scores[me]} {t('game.points')}
          </span>
        </div>
        <BidStatus view={view} index={me} />
      </div>
    </div>
  );
}

function Trick({ view, shownTrick }: { view: PlayerView; shownTrick: ShownTrick | null }) {
  const n = view.players.length;
  const me = view.you ?? HUMAN;
  const plays: readonly TrickPlay[] = shownTrick
    ? shownTrick.trick.plays
    : view.round.currentTrick.plays;
  const winner = shownTrick?.trick.winnerIndex ?? null;
  const winnerDir = winner === null ? null : seatDirection(relativeSeat(winner, me, n), n);

  return (
    <div className={`trick ${shownTrick?.collecting ? 'is-collecting' : ''}`} data-testid="trick">
      {plays.map((play, order) => {
        const rel = relativeSeat(play.playerIndex, me, n);
        const pos = trickPoint(rel, n);
        const from = seatDirection(rel, n);
        const style = {
          left: `${pos.x}%`,
          top: `${pos.y}%`,
          zIndex: order + 1,
          '--rot': `${((rel * 37) % 14) - 7}deg`,
          '--from-x': `${from.x * 320}`,
          '--from-y': `${from.y * 260}`,
          '--to-x': `${(winnerDir?.x ?? 0) * 520}`,
          '--to-y': `${(winnerDir?.y ?? 0) * 420}`,
        } as CSSProperties;
        return (
          <div className="trick__slot" style={style} key={play.card.id}>
            <CardView card={play.card} size="trick" highlight={winner === play.playerIndex} />
          </div>
        );
      })}
    </div>
  );
}

function Hand({
  cards,
  trump,
  legalIds,
  onPlay,
}: {
  cards: readonly Card[];
  trump: Suit | null;
  legalIds: readonly string[];
  onPlay: (id: string) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(entry?.contentRect.width ?? 0));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const sorted = useMemo(
    () => [...cards].sort((a, b) => compareCardsForDisplay(a, b, trump)),
    [cards, trump],
  );
  const cardWidth = HAND_CARD_WIDTH * readScale();
  const slots = fanLayout(sorted.length, width, cardWidth);
  const myTurn = legalIds.length > 0;

  return (
    <div className={`hand ${myTurn ? 'is-my-turn' : ''}`} ref={ref} data-testid="hand">
      {sorted.map((card, i) => {
        const slot = slots[i]!;
        const playable = legalIds.includes(card.id);
        return (
          <div
            className={`hand__slot ${playable ? 'is-playable' : ''}`}
            key={card.id}
            style={{
              transform: `translateX(calc(-50% + ${slot.x}px)) translateY(${slot.y}px) rotate(${slot.rot}deg)`,
              zIndex: i + 1,
            }}
          >
            <div className="hand__lift">
              <CardView
                card={card}
                size="hand"
                tilt={playable}
                playable={playable}
                dimmed={myTurn && !playable}
                onClick={() => onPlay(card.id)}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function BidDialog({ view, onBid }: { view: PlayerView; onBid: (bid: number) => void }) {
  const { t } = useTranslation();
  const cards = view.round.cardsPerPlayer;
  const sum = view.round.bids.reduce<number>((a, b) => a + (b ?? 0), 0);
  const options = Array.from({ length: cards + 1 }, (_, i) => i);
  return (
    <div className="dialog parchment" role="dialog" aria-label={t('game.bidDialog.title')}>
      <h2>{t('game.bidDialog.title')}</h2>
      {!view.options.simultaneousBids && (
        <p className="dialog__sub">{t('game.bidDialog.sumSoFar', { sum, cards })}</p>
      )}
      <div className="bid-grid">
        {options.map((b) => {
          const allowed = view.legalBids.includes(b);
          return (
            <button
              key={b}
              className="bid-coin"
              disabled={!allowed}
              title={allowed ? undefined : t('game.bidDialog.forbidden')}
              onClick={() => onBid(b)}
              data-testid={`bid-${b}`}
            >
              {b}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function TrumpDialog({ onChoose }: { onChoose: (suit: Suit) => void }) {
  const { t } = useTranslation();
  return (
    <div className="dialog parchment" role="dialog" aria-label={t('game.trumpDialog.title')}>
      <h2>{t('game.trumpDialog.title')}</h2>
      <div className="trump-grid">
        {SUITS.map((suit) => (
          <button
            key={suit}
            className={`trump-choice suit-text--${suit}`}
            onClick={() => onChoose(suit)}
            data-testid={`trump-${suit}`}
          >
            <SuitIcon kind={suit} className="trump-choice__icon" />
            <span>{t(`cards.suits.${suit}`)}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function Chronicle({ view }: { view: PlayerView }) {
  const { t } = useTranslation();
  const nameOf = useName();
  return (
    <aside className="chronicle parchment" aria-label={t('game.chronicle')}>
      <h2>{t('game.chronicle')}</h2>
      <div className="chronicle__scroll">
        <table>
          <thead>
            <tr>
              <th>#</th>
              {view.players.map((p, i) => (
                <th key={p.id} title={p.name}>
                  {nameOf(view, i)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {view.history.map((r) => (
              <tr key={r.number}>
                <td>{view.schedule[r.number - 1]}</td>
                {r.points.map((p, i) => (
                  <td key={i} className={p > 0 ? 'is-hit' : 'is-miss'}>
                    <span className="chronicle__total">{r.totals[i]}</span>
                    <span className="chronicle__detail">
                      {r.bids[i]}/{r.tricksWon[i]}
                    </span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </aside>
  );
}

function ResultTable({ view }: { view: PlayerView }) {
  const { t } = useTranslation();
  const nameOf = useName();
  const last = view.history.at(-1);
  if (!last) return null;
  return (
    <table className="result-table">
      <thead>
        <tr>
          <th />
          <th>{t('game.bid')}</th>
          <th>{t('game.tricks')}</th>
          <th>{t('game.points')}</th>
          <th>{t('game.total')}</th>
        </tr>
      </thead>
      <tbody>
        {view.players.map((p, i) => (
          <tr key={p.id} className={(last.points[i] ?? 0) > 0 ? 'is-hit' : 'is-miss'}>
            <th>{nameOf(view, i)}</th>
            <td>{last.bids[i]}</td>
            <td>{last.tricksWon[i]}</td>
            <td className="result-table__points">
              {(last.points[i] ?? 0) > 0 ? '+' : ''}
              {last.points[i]}
            </td>
            <td>{last.totals[i]}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function RoundResult({ view, onNext }: { view: PlayerView; onNext: () => void }) {
  const { t } = useTranslation();
  return (
    <div className="overlay">
      <div className="dialog dialog--large parchment" role="dialog">
        <h2>{t('game.roundResult.title', { round: view.roundIndex + 1 })}</h2>
        <ResultTable view={view} />
        <button className="seal-button" onClick={onNext} autoFocus data-testid="next-round">
          {t('game.roundResult.next')}
        </button>
      </div>
    </div>
  );
}

function GameOver({
  view,
  onAgain,
  onMenu,
}: {
  view: PlayerView;
  onAgain: () => void;
  onMenu: () => void;
}) {
  const { t } = useTranslation();
  const nameOf = useName();
  const winners = leaders(view.scores);
  const ranking = view.players
    .map((_, i) => i)
    .sort((a, b) => (view.scores[b] ?? 0) - (view.scores[a] ?? 0));

  let headline: string;
  if (winners.length > 1) {
    headline = t('game.gameOver.tie', { names: winners.map((w) => nameOf(view, w)).join(', ') });
  } else if (winners[0] === HUMAN) {
    headline = t('game.gameOver.winnerYou');
  } else {
    headline = t('game.gameOver.winner', { name: nameOf(view, winners[0]!) });
  }

  return (
    <div className="overlay">
      <div className="dialog dialog--large parchment" role="dialog" data-testid="game-over">
        <h2>{t('game.gameOver.title')}</h2>
        <p className="gameover__headline">{headline}</p>
        <ol className="ranking">
          {ranking.map((i, place) => (
            <li key={i} className={place === 0 ? 'is-first' : ''}>
              <span className="ranking__place">{place + 1}.</span>
              <span className="ranking__name">{nameOf(view, i)}</span>
              <span className="ranking__score">{view.scores[i]}</span>
            </li>
          ))}
        </ol>
        <div className="actions actions--two">
          <button className="seal-button seal-button--plain" onClick={onMenu}>
            {t('game.gameOver.menu')}
          </button>
          <button className="seal-button" onClick={onAgain} autoFocus>
            {t('game.gameOver.again')}
          </button>
        </div>
      </div>
    </div>
  );
}
