import { describe, expect, it } from 'vitest';
import {
  fanLayout,
  fanWidth,
  relativeSeat,
  seatDirection,
  seatPoint,
  trickPoint,
} from '../src/game/layout.js';

describe('fanLayout', () => {
  it('handles empty and single hands', () => {
    expect(fanLayout(0, 1000, 150)).toEqual([]);
    expect(fanLayout(1, 1000, 150)).toEqual([{ x: 0, y: 0, rot: 0 }]);
  });

  it('is symmetric around the centre', () => {
    const slots = fanLayout(7, 1200, 150);
    expect(slots[0]!.x).toBeCloseTo(-slots[6]!.x);
    expect(slots[0]!.rot).toBeCloseTo(-slots[6]!.rot);
    expect(slots[3]!.x).toBeCloseTo(0);
    expect(slots[0]!.y).toBeGreaterThan(slots[3]!.y); // edges dip
  });

  it('keeps cards apart when there is room', () => {
    const slots = fanLayout(3, 2000, 150);
    expect(slots[1]!.x - slots[0]!.x).toBeCloseTo(150 * 0.78);
  });

  it('fits 20 cards into a 1280 px window (hand area ~ 690 px, cards 100 px)', () => {
    const slots = fanLayout(20, 690, 100);
    expect(fanWidth(slots, 100)).toBeLessThanOrEqual(690);
    // still at least a readable strip of every card
    expect(slots[1]!.x - slots[0]!.x).toBeGreaterThanOrEqual(16);
  });

  it('fits every hand size at the reference layout', () => {
    for (let n = 1; n <= 20; n++) {
      expect(fanWidth(fanLayout(n, 1380, 150), 150)).toBeLessThanOrEqual(1380 + 1e-6);
    }
  });
});

describe('seats', () => {
  it('puts the viewer at the bottom and the next player on the left', () => {
    const me = seatPoint(0, 4);
    const next = seatPoint(1, 4);
    const across = seatPoint(2, 4);
    const last = seatPoint(3, 4);
    expect(me.y).toBeGreaterThan(across.y);
    expect(next.x).toBeLessThan(50);
    expect(last.x).toBeGreaterThan(50);
    expect(across.x).toBeCloseTo(50);
  });

  it('keeps every seat inside the table area', () => {
    for (let n = 3; n <= 6; n++) {
      for (let r = 0; r < n; r++) {
        const p = seatPoint(r, n);
        expect(p.x).toBeGreaterThan(5);
        expect(p.x).toBeLessThan(95);
        expect(p.y).toBeGreaterThan(5);
        expect(p.y).toBeLessThan(95);
      }
    }
  });

  it('places trick cards between the centre and the seat', () => {
    const seat = seatPoint(1, 3);
    const trick = trickPoint(1, 3);
    expect(Math.abs(trick.x - 50)).toBeLessThan(Math.abs(seat.x - 50));
    expect(Math.hypot(seatDirection(2, 5).x, seatDirection(2, 5).y)).toBeCloseTo(1);
  });

  it('computes relative seats', () => {
    expect(relativeSeat(0, 0, 4)).toBe(0);
    expect(relativeSeat(1, 2, 4)).toBe(3);
    expect(relativeSeat(3, 1, 5)).toBe(2);
  });
});
