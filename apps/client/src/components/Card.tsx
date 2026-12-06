import type { Card, Suit } from '@arkanum/engine';
import { useRef, type CSSProperties, type PointerEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { SuitIcon } from './SuitIcon.js';

export type CardSize = 'preview' | 'hand' | 'trick' | 'mini';

interface CardViewProps {
  card: Card;
  size?: CardSize;
  /** Tilt towards the pointer with a moving highlight. */
  tilt?: boolean;
  playable?: boolean;
  dimmed?: boolean;
  highlight?: boolean;
  showLabel?: boolean;
  onClick?: () => void;
  className?: string;
  style?: CSSProperties;
}

export type CardKind = Suit | 'arcane' | 'jester';

export function cardKind(card: Card): CardKind {
  return card.kind === 'number' ? card.suit : card.kind;
}

/** A playing card with CSS-3D thickness, contact shadow and optional tilt. */
export function CardView({
  card,
  size = 'hand',
  tilt = false,
  playable = false,
  dimmed = false,
  highlight = false,
  showLabel = false,
  onClick,
  className = '',
  style,
}: CardViewProps) {
  const { t } = useTranslation();
  const body = useRef<HTMLDivElement>(null);

  const kind = cardKind(card);
  const corner = card.kind === 'number' ? String(card.rank) : t(`cards.${card.kind}Symbol`);
  const label = card.kind === 'number' ? t(`cards.suits.${card.suit}`) : t(`cards.${card.kind}`);
  const title = card.kind === 'number' ? `${card.rank} · ${label}` : label;

  const onMove = (e: PointerEvent<HTMLElement>): void => {
    const el = body.current;
    if (!tilt || !el) return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    el.style.setProperty('--rx', `${((0.5 - py) * 24).toFixed(2)}deg`);
    el.style.setProperty('--ry', `${((px - 0.5) * 30).toFixed(2)}deg`);
    el.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
    el.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
  };
  const onLeave = (): void => {
    body.current?.style.removeProperty('--rx');
    body.current?.style.removeProperty('--ry');
  };

  const classes = [
    'card3d',
    `card3d--${size}`,
    playable && 'is-playable',
    dimmed && 'is-dimmed',
    highlight && 'is-highlight',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const content = (
    <div className="card3d__body" ref={body}>
      <div className="card3d__edge" />
      <div className={`card3d__face card--${kind}`}>
        <span className="card__frame" />
        <span className="card__corner card__corner--top">
          {corner}
          <SuitIcon kind={kind} className="card__corner-icon" />
        </span>
        <span className="card__center">
          <SuitIcon kind={kind} className="card__emblem" />
          <span className="card__rank">{corner}</span>
        </span>
        {showLabel && <span className="card__label">{label}</span>}
        <span className="card__corner card__corner--bottom">
          {corner}
          <SuitIcon kind={kind} className="card__corner-icon" />
        </span>
        <span className="card__glare" />
      </div>
    </div>
  );

  if (onClick) {
    return (
      <button
        type="button"
        className={classes}
        style={style}
        title={title}
        aria-label={title}
        onClick={onClick}
        disabled={!playable}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
      >
        {content}
      </button>
    );
  }
  return (
    <div
      className={classes}
      style={style}
      title={title}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      {content}
    </div>
  );
}

/** Face-down card with the rune seal. */
export function CardBack({
  size = 'mini',
  className = '',
  style,
}: {
  size?: CardSize;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div className={`card3d card3d--${size} ${className}`} style={style} aria-hidden="true">
      <div className="card3d__body">
        <div className="card3d__edge" />
        <div className="card3d__face card3d__back">
          <span className="card__back-seal">
            <SuitIcon kind="arcane" className="card__back-rune" />
          </span>
        </div>
      </div>
    </div>
  );
}
