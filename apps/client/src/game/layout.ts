/** Pure layout maths for the table, kept separate so it can be unit-tested. */

export interface FanSlot {
  /** Horizontal offset of the card centre from the hand centre, in px. */
  x: number;
  /** Downward offset (cards at the edges dip), in px. */
  y: number;
  /** Rotation in degrees. */
  rot: number;
}

/**
 * Lays out `count` cards of width `cardWidth` in a fan that fits into
 * `available` px. Cards overlap more as the hand grows (up to 20 cards).
 */
export function fanLayout(count: number, available: number, cardWidth: number): FanSlot[] {
  if (count <= 0) return [];
  if (count === 1) return [{ x: 0, y: 0, rot: 0 }];
  const fit = (available - cardWidth) / (count - 1);
  const step = Math.min(cardWidth * 0.78, Math.max(cardWidth * 0.16, fit));
  const spread = Math.min(24, count * 2.6); // total angle of the fan
  const mid = (count - 1) / 2;
  return Array.from({ length: count }, (_, i) => {
    const t = (i - mid) / (count - 1); // -0.5 … 0.5
    return {
      x: (i - mid) * step,
      y: t * t * cardWidth * 0.5 * (spread / 24),
      rot: t * spread,
    };
  });
}

/** Total width a fan occupies, useful to check it fits. */
export function fanWidth(slots: readonly FanSlot[], cardWidth: number): number {
  if (slots.length === 0) return 0;
  return (slots.at(-1) as FanSlot).x - (slots[0] as FanSlot).x + cardWidth;
}

/** Table geometry in percent of the table area. */
export const TABLE = { cx: 50, cy: 46, rx: 41, ry: 36 } as const;

/**
 * Angle (degrees, screen coordinates: 90° = bottom) of a seat. The viewer
 * sits at the bottom; the following players continue clockwise
 * (bottom → left → top → right), matching the playing order.
 */
export function seatAngle(relative: number, playerCount: number): number {
  return 90 + (relative * 360) / playerCount;
}

export interface Point {
  x: number;
  y: number;
}

function onEllipse(angleDeg: number, fx: number, fy = fx): Point {
  const a = (angleDeg * Math.PI) / 180;
  return {
    x: TABLE.cx + Math.cos(a) * TABLE.rx * fx,
    y: TABLE.cy + Math.sin(a) * TABLE.ry * fy,
  };
}

/** Seat position in percent of the table area. */
export function seatPoint(relative: number, playerCount: number): Point {
  return onEllipse(seatAngle(relative, playerCount), 1);
}

/**
 * Where a seat's card lands in the current trick, in percent. The table is
 * much wider than high, so the trick is pulled in more horizontally to keep
 * the cards close together.
 */
export function trickPoint(relative: number, playerCount: number): Point {
  return onEllipse(seatAngle(relative, playerCount), 0.24, 0.34);
}

/** Direction vector (unit length) from the table centre towards a seat. */
export function seatDirection(relative: number, playerCount: number): Point {
  const a = (seatAngle(relative, playerCount) * Math.PI) / 180;
  return { x: Math.cos(a), y: Math.sin(a) };
}

/** Seat index relative to the viewer: 0 = viewer, 1 = next player, … */
export function relativeSeat(index: number, viewer: number, playerCount: number): number {
  return (index - viewer + playerCount) % playerCount;
}
