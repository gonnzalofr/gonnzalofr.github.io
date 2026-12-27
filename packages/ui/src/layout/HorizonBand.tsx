// The line between the site's two grounds: horizontal rules in perspective, packed tight at the horizon and opening out
// toward the reader, over a ramp from obsidian to white (horizon.css). Decoration, so hidden from screen readers.
const lines = { home: 30, case: 20, cv: 9, foot: 14 } as const;
export type HorizonSize = keyof typeof lines;

/** A floor's lines seen from just above it: each is this much farther from the horizon than the one before. */
const FALL = 2.28;

export function HorizonBand({ size }: { size: HorizonSize }) {
  const n = lines[size];
  return (
    <div className={`horizon horizon--${size}`} aria-hidden="true">
      <svg viewBox="0 0 800 100" preserveAspectRatio="none">
        {Array.from({ length: n }, (_, i) => {
          const near = i / n, far = 1 - near;
          // the last lines fade, so the band ends in the page's own white rather than on an edge
          const ink = (0.34 + 0.64 * far ** 1.1) * Math.min(1, far * 3.2);
          return <path key={i} d={`M0 ${(100 * near ** FALL).toFixed(2)}H800`} strokeWidth={(0.85 + 3.1 * far ** 1.9).toFixed(2)} strokeOpacity={ink.toFixed(2)} />;
        })}
      </svg>
    </div>
  );
}
