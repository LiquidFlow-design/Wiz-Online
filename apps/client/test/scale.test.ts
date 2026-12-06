import { describe, expect, it } from 'vitest';
import { computeScale, layoutMode } from '../src/ui/scale.js';

describe('computeScale', () => {
  it('is 1 at the reference size', () => {
    expect(computeScale(1920, 1080)).toBe(1);
  });
  it('is limited by the tighter dimension', () => {
    expect(computeScale(1280, 720)).toBeCloseTo(2 / 3);
    expect(computeScale(3440, 1440)).toBeCloseTo(1440 / 1080); // ultrawide: height limits
    expect(computeScale(3840, 2160)).toBe(2);
  });
  it('applies and clamps the user setting', () => {
    expect(computeScale(1920, 1080, 1.2)).toBeCloseTo(1.2);
    expect(computeScale(1920, 1080, 5)).toBeCloseTo(1.5);
    expect(computeScale(1920, 1080, 0.1)).toBeCloseTo(0.8);
  });
  it('never gets unreadably small', () => {
    expect(computeScale(640, 360)).toBe(0.55);
  });
});

describe('layoutMode', () => {
  it('picks compact, standard and wide', () => {
    expect(layoutMode(1024, 768)).toBe('compact');
    expect(layoutMode(1920, 1080)).toBe('standard');
    expect(layoutMode(3440, 1440)).toBe('wide');
  });
});
