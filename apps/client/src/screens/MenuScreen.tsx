import { createDeck, type Card } from '@arkanum/engine';
import { useEffect, useState, type CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { CardView } from '../components/Card.js';
import { Scene } from '../components/Scene.js';
import { SettingsBar } from '../components/SettingsBar.js';

interface ServerStatus {
  name: string;
  motd: string;
  version: string;
}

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

interface MenuScreenProps {
  name: string;
  onNameChange: (name: string) => void;
  onSolo: () => void;
  userScale: number;
  onUserScaleChange: (scale: number) => void;
}

export function MenuScreen({
  name,
  onNameChange,
  onSolo,
  userScale,
  onUserScaleChange,
}: MenuScreenProps) {
  const { t } = useTranslation();
  const status = useServerStatus();
  const deck = createDeck();
  const preview = PREVIEW_IDS.map((id) => deck.find((c) => c.id === id) as Card);
  const mid = (preview.length - 1) / 2;

  return (
    <div className="screen">
      <Scene />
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
            onChange={(e) => onNameChange(e.target.value)}
          />
          <small>{t('menu.tagHint')}</small>
        </label>

        <div className="actions">
          <button className="seal-button" onClick={onSolo}>
            {t('menu.solo')}
          </button>
          {(['createRoom', 'joinRoom'] as const).map((key) => (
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
          {preview.map((card, i) => {
            const offset = i - mid;
            const style = {
              '--fan-rot': `${(offset * 6).toFixed(2)}deg`,
              '--fan-drop': (offset * offset * 2.2).toFixed(2),
            } as CSSProperties;
            return (
              <div className="fan-slot" style={style} key={card.id}>
                <CardView card={card} size="preview" tilt showLabel />
              </div>
            );
          })}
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
        <SettingsBar userScale={userScale} onUserScaleChange={onUserScaleChange} />
      </footer>
    </div>
  );
}
