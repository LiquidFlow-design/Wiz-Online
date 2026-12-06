import { describe, expect, it } from 'vitest';
import { BOT_NAMES, createLocalGame, HUMAN_ID, pickBotNames } from '../src/game/useLocalGame.js';

describe('local game', () => {
  it('seats the human first and the bots after', () => {
    const state = createLocalGame({
      playerName: 'Tobi',
      bots: [
        { name: 'A', level: 'mage' },
        { name: 'B', level: 'apprentice' },
      ],
      options: { forbidEvenBids: true },
      speed: 'normal',
      seed: 5,
    });
    expect(state.players.map((p) => p.id)).toEqual([HUMAN_ID, 'bot1', 'bot2']);
    expect(state.players[0]!.name).toBe('Tobi');
    expect(state.options.forbidEvenBids).toBe(true);
  });

  it('picks distinct bot names', () => {
    const names = pickBotNames(5);
    expect(new Set(names).size).toBe(5);
    expect(names.every((n) => BOT_NAMES.includes(n))).toBe(true);
    expect(pickBotNames(99)).toHaveLength(BOT_NAMES.length);
  });
});
