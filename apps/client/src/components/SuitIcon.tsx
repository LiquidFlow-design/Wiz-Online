import type { Suit } from '@arkanum/engine';

/**
 * Placeholder emblems (own simple vector shapes) until the heraldic artwork
 * arrives in phase 5: flame (dragon), feather (gryphon), leaf (stag),
 * crown (lion), star (arcane), jester's cap.
 */
const PATHS: Record<Suit | 'arcane' | 'jester', string> = {
  dragon:
    'M12 1.5c.8 3.6 5.8 5.9 5.8 11.6A5.8 5.8 0 0 1 6.2 13.1c0-3 1.9-4.7 2.4-7.4 1.7 1.3 2.6 3.2 2.6 5.3 1.4-2.3 1.9-5.4.8-9.5z',
  gryphon:
    'M20.5 2.5C11.5 3.3 6 9.3 5.2 17.4L3 21l1 1 3.4-2.3c8-.9 13.2-6.7 13.9-15.1-2.8 1.2-5.6 3.3-7.8 6.2.8-3 3.3-6.2 7-8.3z',
  stag: 'M4 20.5C4 10.5 9.8 4 20.5 3.5 20.3 14 14 20.3 4 20.5zm2.2-2.3 10-10.4-.9-.8L5.4 17.4z',
  lion: 'M2.5 18.5h19l-1.6-11-4.8 4.4L12 5l-3.1 6.9-4.8-4.4zm0 1.5h19v2h-19z',
  arcane:
    'M12 .8l2.3 6.6 6.9-2.4-3.6 6.2 5.6 2.6-6.6 1.6 1.4 7.2L12 18.4l-6 4.2 1.4-7.2L.8 13.8l5.6-2.6L2.8 5l6.9 2.4z',
  jester:
    'M2.5 5.5c4.3 0 6.8 3.5 9.5 9.6 2.7-6.1 5.2-9.6 9.5-9.6-2 3.2-3.1 7.4-3.1 12.5H5.6C5.6 12.9 4.5 8.7 2.5 5.5zM2.5 4a1.6 1.6 0 1 1 0 .1zM21.5 4a1.6 1.6 0 1 1 0 .1zM5 19.5h14V22H5z',
};

export function SuitIcon({
  kind,
  className,
}: {
  kind: Suit | 'arcane' | 'jester';
  className?: string;
}) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={PATHS[kind]} fill="currentColor" fillRule="evenodd" />
    </svg>
  );
}
