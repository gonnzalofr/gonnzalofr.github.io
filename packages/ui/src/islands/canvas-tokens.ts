// What the canvas islands share: the page's tokens, read off the DOM, and the one rule for when a drawing may move.
// A canvas can't use var(), so each drawing asks the element it sits in for its ground, inks and families. That is
// what lets one drawing work on every ground, and why no island holds a color of its own.

export interface CanvasPalette {
  /** the ground under the drawing */
  ground: string;
  /** a plate, one step off the ground */
  surface: string;
  ink: string;
  dim: string;
  /** a decorative hairline */
  line: string;
  /** a stronger hairline: a frame, an axis */
  edge: string;
  /** the one saturated color, kept for the live value */
  signal: string;
  monoFamily: string;
  sansFamily: string;
  /** light ink on a dark ground */
  dark: boolean;
}

/** Red, green, blue and alpha, each 0 to 1. */
type Rgba = readonly [r: number, g: number, b: number, a: number];

let pixel: CanvasRenderingContext2D | null | undefined;

/** Any CSS color as numbers. Hex is read directly; the rest (a color-mix(), a name) is painted on one pixel and read back. */
function rgba(color: string): Rgba {
  const hex = /^#([\da-f]{3,8})$/i.exec(color.trim())?.[1];
  if (hex) {
    const full = hex.length < 6 ? hex.replace(/./g, '$&$&') : hex;
    const [r = 0, g = 0, b = 0, a = 255] = (full.match(/../g) ?? []).map((v) => parseInt(v, 16));
    return [r / 255, g / 255, b / 255, a / 255];
  }
  pixel ??= document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  if (!pixel) return [0, 0, 0, 1];
  pixel.clearRect(0, 0, 1, 1);
  pixel.fillStyle = color;
  pixel.fillRect(0, 0, 1, 1);
  const [r = 0, g = 0, b = 0, a = 255] = pixel.getImageData(0, 0, 1, 1).data;
  return [r / 255, g / 255, b / 255, a / 255];
}

const byte = (v: number) => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0');

/** The color `t` of the way from a to b, as color-mix(in srgb) would have it. */
export function mix(a: string, b: string, t: number): string {
  const p = rgba(a), q = rgba(b);
  return `#${[0, 1, 2].map((i) => byte(p[i]! + (q[i]! - p[i]!) * t)).join('')}`;
}

/** The same color, see-through: alpha 0 to 1. */
export function fade(color: string, alpha: number): string {
  const [r, g, b, a] = rgba(color);
  return `#${[r, g, b, a * alpha].map(byte).join('')}`;
}

/** Relative luminance (WCAG), 0 to 1. */
export function luminance(color: string): number {
  const [r, g, b] = rgba(color).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

/** A CSS color as [r, g, b] from 0 to 1, for a WebGL uniform or a THREE.Color. */
export function cssColorToVec3(color: string): [r: number, g: number, b: number] {
  const [r, g, b] = rgba(color);
  return [r, g, b];
}

/** Draws with everything fainter by `alpha`, on top of whatever alpha is already set. */
export function withAlpha(ctx: CanvasRenderingContext2D, alpha: number, draw: () => void) {
  const before = ctx.globalAlpha;
  ctx.globalAlpha = before * alpha;
  draw();
  ctx.globalAlpha = before;
}

/** The tokens as `el` sees them. A token its ground does not define falls back to the nearest one every ground has. */
export function readCanvasPalette(el: Element): CanvasPalette {
  const style = getComputedStyle(el);
  const token = (...names: string[]) => names.map((n) => style.getPropertyValue(n).trim()).find(Boolean) ?? '';
  // as opaque hex, whatever it was written as: a see-through hairline is laid over the ground first
  const color = (...names: string[]) => { const c = token(...names); return mix(token('--g'), c, rgba(c)[3]); };
  const ground = color('--g'), ink = color('--ink');
  return {
    ground,
    surface: color('--surface-1', '--g'),
    ink,
    dim: color('--dim', '--ink'),
    line: color('--line', '--hair', '--dim'),
    edge: color('--edge', '--dim', '--ink'),
    signal: color('--signal', '--ink'),
    monoFamily: token('--f-mono'),
    sansFamily: token('--f-sans'),
    dark: luminance(ground) < luminance(ink),
  };
}

export interface Motion {
  /** Draws now, unless a frame is already on its way: call it after every change the reader makes. */
  redraw(): void;
  /** Stops the loop until it is released: a pause button. */
  hold(held: boolean): void;
  /** False when nothing may move on its own: the reader prefers reduced motion, or the page was opened with ?still. */
  readonly allowed: boolean;
  destroy(): void;
}

/**
 * Calls `frame(dt)` on every animation frame, dt in seconds, while `el` is on screen, the tab is visible and motion is
 * allowed. Otherwise the loop is cancelled, not skipped, and the drawing keeps the frame it has. `frame(0)` is a
 * redraw: go straight to where things are headed, nothing eases.
 *
 * `ambient: false` is for playback the reader starts, which runs whatever the preference, but still only on screen.
 * `changed` is told when the preference flips while the page is open.
 */
export function motion(el: Element, frame: (dt: number) => void, { ambient = true, changed }: { ambient?: boolean; changed?: () => void } = {}): Motion {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const still = new URLSearchParams(location.search).has('still');
  const allowed = () => !ambient || !(still || reduce.matches);
  let seen = false, held = false, id = 0, last = 0;

  const step = (now: number) => {
    const dt = last ? Math.min((now - last) / 1000, 0.1) : 1 / 60;
    last = now;
    id = requestAnimationFrame(step);
    frame(dt);
  };
  const sync = () => {
    const run = seen && !held && !document.hidden && allowed();
    if (run && !id) { last = 0; id = requestAnimationFrame(step); }
    else if (!run && id) { cancelAnimationFrame(id); id = 0; }
  };
  const flipped = () => { sync(); changed?.(); };

  const watch = new IntersectionObserver((entries) => { seen = entries.at(-1)!.isIntersecting; sync(); });
  watch.observe(el);
  document.addEventListener('visibilitychange', sync);
  reduce.addEventListener('change', flipped);

  return {
    redraw() { if (!id) frame(0); },
    hold(on) { held = on; sync(); },
    get allowed() { return allowed(); },
    destroy() {
      held = true;
      sync();
      watch.disconnect();
      document.removeEventListener('visibilitychange', sync);
      reduce.removeEventListener('change', flipped);
    },
  };
}
