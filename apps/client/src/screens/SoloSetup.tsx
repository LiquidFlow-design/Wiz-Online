import { BOT_LEVELS, MAX_PLAYERS, MIN_PLAYERS, type BotLevel } from '@arkanum/engine';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Scene } from '../components/Scene.js';
import { pickBotNames, type BotSpeed, type LocalSetup } from '../game/useLocalGame.js';

const SETUP_KEY = 'arkanum.soloSetup';

interface StoredSetup {
  botCount: number;
  levels: BotLevel[];
  forbidEvenBids: boolean;
  simultaneousBids: boolean;
  short: boolean;
  speed: BotSpeed;
}

const DEFAULTS: StoredSetup = {
  botCount: 3,
  levels: Array.from({ length: MAX_PLAYERS - 1 }, () => 'mage'),
  forbidEvenBids: false,
  simultaneousBids: false,
  short: false,
  speed: 'normal',
};

function loadSetup(): StoredSetup {
  try {
    const raw = JSON.parse(
      localStorage.getItem(SETUP_KEY) ?? 'null',
    ) as Partial<StoredSetup> | null;
    return { ...DEFAULTS, ...raw };
  } catch {
    return DEFAULTS;
  }
}

export function SoloSetup({
  playerName,
  onBack,
  onStart,
}: {
  playerName: string;
  onBack: () => void;
  onStart: (setup: LocalSetup) => void;
}) {
  const { t } = useTranslation();
  const [s, setS] = useState(loadSetup);
  const [names] = useState(() => pickBotNames(MAX_PLAYERS - 1));
  const update = (patch: Partial<StoredSetup>): void => setS((prev) => ({ ...prev, ...patch }));

  const start = (): void => {
    localStorage.setItem(SETUP_KEY, JSON.stringify(s));
    onStart({
      playerName: playerName.trim() || t('game.defaultName'),
      bots: names.slice(0, s.botCount).map((name, i) => ({ name, level: s.levels[i] ?? 'mage' })),
      options: {
        forbidEvenBids: s.forbidEvenBids,
        simultaneousBids: s.simultaneousBids,
        length: s.short ? 'everySecond' : 'full',
      },
      speed: s.speed,
      seed: Math.floor(Math.random() * 2 ** 31),
    });
  };

  return (
    <div className="screen screen--setup">
      <Scene />
      <header className="title title--small">
        <h1>{t('setup.title')}</h1>
      </header>

      <main className="panel panel--wide parchment">
        <section>
          <h2 className="panel__heading">{t('setup.opponents')}</h2>
          <div className="segmented" role="radiogroup" aria-label={t('setup.opponents')}>
            {Array.from(
              { length: MAX_PLAYERS - MIN_PLAYERS + 1 },
              (_, i) => i + MIN_PLAYERS - 1,
            ).map((count) => (
              <button
                key={count}
                role="radio"
                aria-checked={s.botCount === count}
                className={s.botCount === count ? 'is-active' : ''}
                onClick={() => update({ botCount: count })}
              >
                {t('setup.opponentCount', { count })}
              </button>
            ))}
          </div>
          <ul className="bot-list">
            {names.slice(0, s.botCount).map((name, i) => (
              <li key={name}>
                <span className="bot-list__name">{name}</span>
                <select
                  aria-label={`${name}: ${t('setup.level')}`}
                  value={s.levels[i]}
                  onChange={(e) => {
                    const levels = [...s.levels];
                    levels[i] = e.target.value as BotLevel;
                    update({ levels });
                  }}
                >
                  {BOT_LEVELS.map((l) => (
                    <option key={l} value={l}>
                      {t(`levels.${l}`)}
                    </option>
                  ))}
                </select>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="panel__heading">{t('setup.rules')}</h2>
          <label className="check" title={t('setup.forbidEvenBidsHint')}>
            <input
              type="checkbox"
              checked={s.forbidEvenBids}
              disabled={s.simultaneousBids}
              onChange={(e) => update({ forbidEvenBids: e.target.checked })}
            />
            <span>
              {t('setup.forbidEvenBids')}
              <small>{t('setup.forbidEvenBidsHint')}</small>
            </span>
          </label>
          <label className="check" title={t('setup.simultaneousBidsHint')}>
            <input
              type="checkbox"
              checked={s.simultaneousBids}
              disabled={s.forbidEvenBids}
              onChange={(e) => update({ simultaneousBids: e.target.checked })}
            />
            <span>
              {t('setup.simultaneousBids')}
              <small>{t('setup.simultaneousBidsHint')}</small>
            </span>
          </label>
          <div className="setup-row">
            <label>
              {t('setup.length')}
              <select
                value={s.short ? 'short' : 'full'}
                onChange={(e) => update({ short: e.target.value === 'short' })}
              >
                <option value="full">{t('setup.lengthFull')}</option>
                <option value="short">{t('setup.lengthEverySecond')}</option>
              </select>
            </label>
            <label>
              {t('setup.speed')}
              <select
                value={s.speed}
                onChange={(e) => update({ speed: e.target.value as BotSpeed })}
              >
                <option value="normal">{t('setup.speedNormal')}</option>
                <option value="fast">{t('setup.speedFast')}</option>
              </select>
            </label>
          </div>
        </section>

        <div className="actions actions--two">
          <button className="seal-button seal-button--plain" onClick={onBack}>
            {t('setup.back')}
          </button>
          <button className="seal-button" onClick={start} data-testid="start-game">
            {t('setup.start')}
          </button>
        </div>
      </main>
    </div>
  );
}
