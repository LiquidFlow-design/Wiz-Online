import { useEffect, useState } from 'react';
import type { LocalSetup } from './game/useLocalGame.js';
import { GameScreen } from './screens/GameScreen.js';
import { MenuScreen } from './screens/MenuScreen.js';
import { SoloSetup } from './screens/SoloSetup.js';
import { useUiScale } from './ui/scale.js';

const NAME_KEY = 'arkanum.playerName';

type Screen =
  { name: 'menu' } | { name: 'soloSetup' } | { name: 'game'; setup: LocalSetup; gameId: number };

export function App() {
  const [userScale, setUserScale] = useUiScale();
  const [playerName, setPlayerName] = useState(() => localStorage.getItem(NAME_KEY) ?? '');
  const [screen, setScreen] = useState<Screen>({ name: 'menu' });

  useEffect(() => {
    localStorage.setItem(NAME_KEY, playerName);
  }, [playerName]);

  switch (screen.name) {
    case 'menu':
      return (
        <MenuScreen
          name={playerName}
          onNameChange={setPlayerName}
          onSolo={() => setScreen({ name: 'soloSetup' })}
          userScale={userScale}
          onUserScaleChange={setUserScale}
        />
      );
    case 'soloSetup':
      return (
        <SoloSetup
          playerName={playerName}
          onBack={() => setScreen({ name: 'menu' })}
          onStart={(setup) => setScreen({ name: 'game', setup, gameId: Date.now() })}
        />
      );
    case 'game':
      return (
        <GameScreen
          key={screen.gameId}
          setup={screen.setup}
          onExit={() => setScreen({ name: 'menu' })}
          onRestart={() =>
            setScreen({
              name: 'game',
              setup: { ...screen.setup, seed: Math.floor(Math.random() * 2 ** 31) },
              gameId: Date.now(),
            })
          }
        />
      );
  }
}
