import { useEffect, useState } from 'react';

/** Layout is designed for this size; everything scales from it. */
export const REFERENCE_WIDTH = 1920;
export const REFERENCE_HEIGHT = 1080;
/** Below this width the compact layout is used. */
export const COMPACT_BREAKPOINT = 1280;

export const MIN_USER_SCALE = 0.8;
export const MAX_USER_SCALE = 1.5;

export type LayoutMode = 'compact' | 'standard' | 'wide';

/**
 * Scale factor for a window size: fits the reference layout into the window
 * (limited by width or height, whichever is tighter), multiplied by the
 * user's UI-size setting.
 */
export function computeScale(width: number, height: number, userScale = 1): number {
  const fit = Math.min(width / REFERENCE_WIDTH, height / REFERENCE_HEIGHT);
  const clampedUser = Math.min(MAX_USER_SCALE, Math.max(MIN_USER_SCALE, userScale));
  return Math.min(2.5, Math.max(0.55, fit)) * clampedUser;
}

export function layoutMode(width: number, height: number): LayoutMode {
  if (width < COMPACT_BREAKPOINT) return 'compact';
  return width / height >= 2.1 ? 'wide' : 'standard';
}

const STORAGE_KEY = 'arkanum.uiScale';

export function loadUserScale(): number {
  const v = Number(localStorage.getItem(STORAGE_KEY));
  return v >= MIN_USER_SCALE && v <= MAX_USER_SCALE ? v : 1;
}

/** Keeps `--ui-scale` and `data-layout` on <html> in sync with the window size. */
export function useUiScale(): [number, (scale: number) => void] {
  const [userScale, setUserScale] = useState(loadUserScale);

  useEffect(() => {
    const root = document.documentElement;
    const update = (): void => {
      const { innerWidth: w, innerHeight: h } = window;
      root.style.setProperty('--ui-scale', computeScale(w, h, userScale).toFixed(4));
      root.dataset.layout = layoutMode(w, h);
    };
    update();
    window.addEventListener('resize', update);
    localStorage.setItem(STORAGE_KEY, String(userScale));
    return () => window.removeEventListener('resize', update);
  }, [userScale]);

  return [userScale, setUserScale];
}
