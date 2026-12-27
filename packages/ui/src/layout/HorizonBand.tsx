// Dual-Polarity perspective-compressed optical horizon band (Sunrise Robotics lineage): smoothly bridges
// Stark Gallery White (#FFFFFF) and matte Obsidian (#0A0B0B) in pure SSR SVG — zero JavaScript, zero motion,
// zero literal colors (all ink & ground values come from CSS custom properties in horizon-band.css).
export interface HorizonBandProps {
  /** 'to-dark': Stark Gallery White -> Obsidian. 'to-light': Obsidian -> Stark Gallery White. */
  direction: 'to-dark' | 'to-light';
  /** 'hero': full home act transition; 'compact': case-study spotlight frame; 'whisper': thin CV masthead rule. */
  size?: 'hero' | 'compact' | 'whisper';
}

const COUNTS = { hero: 24, compact: 18, whisper: 7 } as const;
const VB_W = 1440;
const VB_H = 200;

export function HorizonBand({ direction, size = 'hero' }: HorizonBandProps) {
  const n = COUNTS[size];
  const toDark = direction === 'to-dark';
  const lines = Array.from({ length: n }, (_, i) => {
    const u = n > 1 ? i / (n - 1) : 0;
    const eased = Math.pow(u, 2.25);
    // Dense near the obsidian edge, expanding smoothly toward Stark Gallery White
    const y = toDark ? VB_H * (1 - eased) : VB_H * eased;
    const sw = 0.85 + Math.pow(1 - u, 1.85) * 3.1;
    const op = 0.24 + Math.pow(1 - u, 1.15) * 0.72;
    return { y: y.toFixed(2), sw: sw.toFixed(2), op: op.toFixed(3) };
  });

  return (
    <div className={`horizon horizon--${direction} horizon--${size}`} aria-hidden="true">
      <svg className="horizon__svg" viewBox={`0 0 ${VB_W} ${VB_H}`} preserveAspectRatio="none">
        {lines.map((l, idx) => (
          <line key={idx} className="horizon__line" x1="0" x2={VB_W} y1={l.y} y2={l.y} strokeWidth={l.sw} strokeOpacity={l.op} />
        ))}
      </svg>
    </div>
  );
}
