import { createDeck, type Card } from '@arkanum/engine';
import { useEffect, useState } from 'react';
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

function CardFace({ card }: { card: Card }) {
  const { t } = useTranslation();
  let corner: string;
  let label: string;
  let className = 'card';
  if (card.kind === 'number') {
    corner = String(card.rank);
    label = t(`cards.suits.${card.suit}`);
    className += ` card--${card.suit}`;
  } else {
    corner = t(`cards.${card.kind}Symbol`);
    label = t(`cards.${card.kind}`);
    className += ` card--${card.kind}`;
  }
  return (
    <div className={className} title={label}>
      <span className="card__corner card__corner--top">{corner}</span>
      <span className="card__center">{corner}</span>
      <span className="card__label">{label}</span>
      <span className="card__corner card__corner--bottom">{corner}</span>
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
          {preview.map((card) => (
            <CardFace key={card.id} card={card} />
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
