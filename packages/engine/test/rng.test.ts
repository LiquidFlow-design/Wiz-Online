import { describe, expect, it } from 'vitest';
import { nextRandom, shuffle } from '../src/index.js';

describe('rng', () => {
  it('is deterministic and in [0, 1)', () => {
    let s = 42;
    const values: number[] = [];
    for (let i = 0; i < 1000; i++) {
      const r = nextRandom(s);
      s = r.state;
      values.push(r.value);
    }
    expect(values.every((v) => v >= 0 && v < 1)).toBe(true);
    expect(nextRandom(42)).toEqual(nextRandom(42));
  });

  it('shuffle returns a permutation and does not mutate input', () => {
    const input = Array.from({ length: 60 }, (_, i) => i);
    const { items } = shuffle(input, 7);
    expect(items).not.toEqual(input);
    expect([...items].sort((a, b) => a - b)).toEqual(input);
    expect(input[0]).toBe(0);
  });

  it('different seeds give different orders', () => {
    const input = Array.from({ length: 60 }, (_, i) => i);
    expect(shuffle(input, 1).items).not.toEqual(shuffle(input, 2).items);
    expect(shuffle(input, 1).items).toEqual(shuffle(input, 1).items);
  });
});
