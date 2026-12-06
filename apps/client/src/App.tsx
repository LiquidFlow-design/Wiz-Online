import { createDeck, type Card } from '@arkanum/engine';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LANGUAGES, type Language } from './i18n/index.js';
import { MAX_USER_SCALE, MIN_USER_SCALE, useUiScale } from './ui/scale.js';

interface ServerStatus {
  name: string;
  motd: string;
  version: string;
}

const NAME_KEY = 'arkanum.playerName';
const PREVIEW_IDS = ['arcane-1', 'dragon-13', 'gryphon-7', 'stag-9', 'lion-1', 'jester-1'];

function useServerStatus(): ServerStatus | null | 'offline' {
  const [status, setStatus] = useState<ServerStatus | null | 'offline'>(null);
  useEffect(() => {
    fetch('/api/status')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((s: ServerStatus) => setStatus(s))
      .catch(() => setStatus('offline'));
  }, []);
  return status;
}

/** A playing card with real CSS-3D thickness, pointer-driven tilt and a specular glare. */
function CardFace({ card, slot, count }: { card: Card; slot: number; count: number }) {
  const { t } = useTranslation();
  const body = useRef<HTMLDivElement>(null);

  let corner: string;
  let label: string;
  let kind: string;
  if (card.kind === 'number') {
    corner = String(card.rank);
    label = t(`cards.suits.${card.suit}`);
    kind = card.suit;
  } else {
    corner = t(`cards.${card.kind}Symbol`);
    label = t(`cards.${card.kind}`);
    kind = card.kind;
  }

  const onMove = (e: React.PointerEvent<HTMLDivElement>): void => {
    const el = body.current;
    if (!el) return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    el.style.setProperty('--rx', `${((0.5 - py) * 24).toFixed(2)}deg`);
    el.style.setProperty('--ry', `${((px - 0.5) * 30).toFixed(2)}deg`);
    el.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
    el.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
  };
  const onLeave = (): void => {
    const el = body.current;
    if (!el) return;
    for (const v of ['--rx', '--ry']) el.style.removeProperty(v);
  };

  const mid = (count - 1) / 2;
  const offset = slot - mid;
  const style = {
    '--fan-rot': `${(offset * 6).toFixed(2)}deg`,
    '--fan-drop': (offset * offset * 2.2).toFixed(2),
  } as React.CSSProperties;

  return (
    <div className="fan-slot" style={style}>
      <div className="card3d" onPointerMove={onMove} onPointerLeave={onLeave} title={label}>
        <div className="card3d__body" ref={body}>
          <div className="card3d__edge" />
          <div className={`card3d__face card--${kind}`}>
            <span className="card__frame" />
            <span className="card__corner card__corner--top">{corner}</span>
            <span className="card__center">{corner}</span>
            <span className="card__label">{label}</span>
            <span className="card__corner card__corner--bottom">{corner}</span>
            <span className="card__glare" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function App() {
  const { t, i18n } = useTranslation();
  const [userScale, setUserScale] = useUiScale();
  const [name, setName] = useState(() => localStorage.getItem(NAME_KEY) ?? '');
  const status = useServerStatus();
  const deck = createDeck();
  const preview = PREVIEW_IDS.map((id) => deck.find((c) => c.id === id) as Card);

  useEffect(() => {
    localStorage.setItem(NAME_KEY, name);
  }, [name]);

  return (
    <div className="screen">
      <div className="scene" aria-hidden="true">
        <div className="scene__wall" />
        <div className="scene__table" />
        <div className="scene__light" />
      </div>
      <header className="title">
        <h1>{t('app.title')}</h1>
        <p className="tagline">{t('app.tagline')}</p>
      </header>

      <main className="panel parchment">
        <label className="field">
          <span>{t('menu.yourName')}</span>
          <input
            value={name}
            maxLength={20}
            placeholder={t('menu.namePlaceholder')}
            onChange={(e) => setName(e.target.value)}
          />
          <small>{t('menu.tagHint')}</small>
        </label>

        <div className="actions">
          {(['solo', 'createRoom', 'joinRoom'] as const).map((key) => (
            <button key={key} className="seal-button" disabled title={t('menu.comingSoon')}>
              {t(`menu.${key}`)}
            </button>
          ))}
        </div>
        <p className="hint">{t('menu.comingSoon')}</p>
      </main>

      <section className="preview">
        <h2>{t('preview.title')}</h2>
        <div className="card-row">
          {preview.map((card, i) => (
            <CardFace key={card.id} card={card} slot={i} count={preview.length} />
          ))}
        </div>
      </section>

      <footer className="footer">
        <div className="server-status">
          {status === null && t('server.connecting')}
          {status === 'offline' && t('server.offline')}
          {status && status !== 'offline' && (
            <>
              <strong>{status.name}</strong> · {status.motd} ·{' '}
              {t('server.version', { version: status.version })}
            </>
          )}
        </div>
        <div className="settings">
          <label>
            {t('settings.language')}{' '}
            <select
              value={i18n.language}
              onChange={(e) => void i18n.changeLanguage(e.target.value as Language)}
            >
              {LANGUAGES.map((l) => (
                <option key={l} value={l}>
                  {l.toUpperCase()}
                </option>
              ))}
            </select>
          </label>
          <label>
            {t('settings.uiScale')}{' '}
            <input
              type="range"
              min={MIN_USER_SCALE}
              max={MAX_USER_SCALE}
              step={0.05}
              value={userScale}
              onChange={(e) => setUserScale(Number(e.target.value))}
            />{' '}
            {Math.round(userScale * 100)} %
          </label>
        </div>
      </footer>
    </div>
  );
}
