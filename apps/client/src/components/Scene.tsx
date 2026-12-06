/** The 2.5D tavern backdrop: wall, receding wooden table, candle light. */
export function Scene({ variant = 'menu' }: { variant?: 'menu' | 'game' }) {
  return (
    <div className={`scene scene--${variant}`} aria-hidden="true">
      <div className="scene__wall" />
      <div className="scene__table" />
      <div className="scene__light" />
    </div>
  );
}
