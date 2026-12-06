import { useTranslation } from 'react-i18next';
import { LANGUAGES, type Language } from '../i18n/index.js';
import { MAX_USER_SCALE, MIN_USER_SCALE } from '../ui/scale.js';

export function SettingsBar({
  userScale,
  onUserScaleChange,
}: {
  userScale: number;
  onUserScaleChange: (scale: number) => void;
}) {
  const { t, i18n } = useTranslation();
  return (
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
          onChange={(e) => onUserScaleChange(Number(e.target.value))}
        />{' '}
        {Math.round(userScale * 100)} %
      </label>
    </div>
  );
}
