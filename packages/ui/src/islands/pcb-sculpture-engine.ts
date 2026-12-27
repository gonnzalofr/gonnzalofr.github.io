// The board as a sculpture on a 2D canvas: its 551 bodies (pcb-data.ts) lifted off the board along one axis, drawn as
// wire, as a solid matte-black board, or as both with a section plane sweeping between them.
//
// Drawing 551 outlines is the expensive part, and only the explode slider and the reader's hand change them. So each
// way of drawing is painted once into a layer of its own, and an ambient frame only moves the section plane across
// the finished layers and leans the canvas in CSS: the board breathes without a single path being drawn again.
import { fade, mix, motion, readCanvasPalette, type CanvasPalette } from './canvas-tokens.ts';
import type { Material, Part } from './pcb-data.ts';

export type Mode = 'wire' | 'split' | 'solid';

/** What the controls set. `explode` is 0 (assembled) to 1. */
export interface Look { mode: Mode; explode: number }

export interface Sculpture {
  show(look: Look): void;
  /** Leans the board a step, in degrees: the arrow keys. */
  lean(x: number, y: number): void;
  /** Stands it level again. */
  level(): void;
  /** Stops and restarts the ambient motion. */
  hold(held: boolean): void;
  /** False when nothing moves on its own (reduced motion, ?still). */
  readonly moves: boolean;
  destroy(): void;
}

/** Path data is in tenths of a drawing unit. */
const TENTH = 0.1;
/** The drawing's extent in units, with the air around it. */
const WIDTH = 1180 / 0.97, HEIGHT = 835 / 0.92;
/** How far (mm) a part of lift 1 rises at full explode. */
const LIFT = 2.65;
/** The section plane: its slant, and how far each side of the middle it travels. */
const SLANT = -0.34, REACH = 610, FAR = 1400;
/** The composed frame: where the plane rests, and the pose every still frame holds. */
const REST = 0.54;
/** The board's corners on the datum plane under it. */
const DATUM = [[-253, -265], [606, 41], [253, 417], [-606, 111]] as const;

const clamp = (v: number, limit: number) => Math.min(limit, Math.max(-limit, v));

type Stops = readonly (readonly [at: number, color: string])[];
interface Stroke { color: string; width: number }
interface Finish { body?: string | Stops; edge: Stroke }

/** The board's finish on a ground. Its colors are mixed from the ground and the ink, darkest first, so the solid board
 *  is matte black on every ground: a shade above an obsidian page, solid black on a white one. */
export function finish(p: CanvasPalette) {
  const black = p.dark ? p.ground : p.ink, white = p.dark ? p.ink : p.ground;
  const tone = (t: number) => mix(black, white, t);
  const line = (alpha: number, width: number): Stroke => ({ color: fade(p.ink, alpha), width });
  const etched = (alpha: number, width: number): Stroke => ({ color: fade(white, alpha), width });
  const print = (alpha: number) => fade(white, alpha);   // silkscreen and pads, white on the black mask
  const three = (a: number, b: number, c: number): Stops => [[0, tone(a)], [0.45, tone(b)], [1, tone(c)]];
  const metal = (a: number, b: number, c: number, d: number): Stops => [[0, tone(a)], [0.4, tone(b)], [0.73, tone(c)], [1, tone(d)]];

  const solid: Record<Material, Finish> = p.dark ? {
    0: { body: three(0.125, 0.075, 0.04), edge: etched(0.88, 1.45) },
    1: { body: print(0.36), edge: etched(0.48, 0.78) },
    2: { body: three(0.22, 0.13, 0.075), edge: etched(0.92, 1.12) },
    3: { body: metal(0.56, 0.36, 0.2, 0.41), edge: etched(1, 1.25) },
    4: { body: tone(0.2), edge: etched(0.78, 0.9) },
  } : {
    0: { body: three(0.12, 0.06, 0), edge: line(1, 1.55) },
    1: { body: print(0.55), edge: etched(0.55, 0.72) },
    2: { body: three(0.22, 0.12, 0.06), edge: etched(0.72, 0.95) },
    3: { body: metal(0.95, 0.83, 0.62, 0.9), edge: line(1, 1.1) },
    4: { body: tone(0.3), edge: etched(0.65, 0.8) },
  };
  // the wire drawing hides what is behind a body with the ground itself: a veil on a dark ground, paper on a light one
  const veil = (alpha: number) => fade(p.ground, alpha);
  const wire: Record<Material, Finish> = p.dark ? {
    0: { body: veil(0.62), edge: line(0.7, 1.25) },
    1: { edge: line(0.24, 0.68) },
    2: { body: veil(0.44), edge: line(0.76, 1.05) },
    3: { body: veil(0.44), edge: line(0.86, 1.15) },
    4: { edge: line(0.48, 0.8) },
  } : {
    0: { body: veil(1), edge: line(1, 1.45) },
    1: { edge: line(0.36, 0.65) },
    2: { body: veil(1), edge: line(1, 1.12) },
    3: { body: veil(1), edge: line(1, 1.25) },
    4: { body: veil(1), edge: line(0.68, 0.82) },
  };
  return {
    solid, wire,
    /** on a dark ground the plane lights the edges it crosses */
    lit: p.dark ? fade(p.ink, 1) : undefined,
    plumb: fade(p.ink, p.dark ? 0.13 : 0.22),
    datum: fade(p.ink, p.dark ? 0.09 : 0.14),
    corner: fade(p.ink, p.dark ? 0.28 : 0.36),
    plane: p.ink,
    tick: p.dark ? fade(p.ink, 0.38) : p.signal,
  };
}

export function sculpture(canvas: HTMLCanvasElement, { parts, rise }: { parts: readonly Part[]; rise: number }, start: Look, changed?: () => void): Sculpture | null {
  const stage = canvas.parentElement!, out = canvas.getContext('2d');
  if (!out) return null;
  const drawn = finish(readCanvasPalette(stage));

  const bodies = parts.map(([lift, material, height, x, y, edges, body]) => ({
    lift, material, x, y,
    /** the taller packages and metal parts stand on a plumb line once they are lifted */
    plumbed: (material === 2 || material === 3) && height >= 1.3,
    edges: edges ? new Path2D(edges) : undefined,
    body: body ? new Path2D(body) : undefined,
  }));

  /** A finish with its gradients made: light from the upper left, laid out in the paths' own tenths. */
  const made = (kinds: Record<Material, Finish>, [x0, y0, x1, y1]: readonly number[]) => ([0, 1, 2, 3, 4] as const).map((m) => {
    const { body, edge } = kinds[m];
    if (!body || typeof body === 'string') return { body, edge };
    const light = out.createLinearGradient(x0! / TENTH, y0! / TENTH, x1! / TENTH, y1! / TENTH);
    for (const [at, color] of body) light.addColorStop(at, color);
    return { body: light, edge };
  });
  const LIGHT = [-560, -280, 560, 320] as const;
  const styles = { solid: made(drawn.solid, LIGHT), wire: made(drawn.wire, LIGHT) };

  type Layer = CanvasRenderingContext2D;
  const layer = (): Layer => document.createElement('canvas').getContext('2d')!;
  const layers = { solid: layer(), wire: layer(), lit: layer() };

  // ---- the pose: where it is, and where it is headed
  let look = start, explode = start.explode, x = 0, y = 0, sweep = REST, t = 0;
  let hover = { x: 0, y: 0 }, held = { x: 0, y: 0 }, pointer: number | null = null;
  let drag: { x: number; y: number; from: { x: number; y: number } } | null = null;
  // ---- the canvas: device pixels, drawing units to pixels, and the origin
  let w = 0, h = 0, k = 1, bold = 1, stale = true;

  /** Sinks a little as it opens up, so the lifted parts and the datum's front corner both stay in the frame. */
  const origin = () => [w * 0.51, h * 0.5 + explode * 20 * k] as const;
  /** Puts the drawing's units on a context, moved by (dx, dy) units and scaled. */
  const place = (ctx: Layer, dx = 0, dy = 0, scale = 1) => {
    const [ox, oy] = origin();
    ctx.setTransform(k * scale, 0, 0, k * scale, ox + dx * k, oy + dy * k);
  };
  const wipe = (ctx: Layer) => { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, w, h); };

  /** How far a part has moved from its pads: up by its lift, and sideways as the board leans. */
  const shift = (lift: number) => [x * 1.35 * lift, y * 0.95 * lift - rise * explode * LIFT * lift] as const;

  const plumbs = (ctx: Layer) => {
    if (explode < 0.03) return;
    place(ctx);
    ctx.strokeStyle = drawn.plumb;
    ctx.lineWidth = 0.85;
    ctx.setLineDash([3, 5]);
    ctx.beginPath();
    for (const b of bodies) {
      if (!b.plumbed) continue;
      const [dx, dy] = shift(b.lift);
      ctx.moveTo(b.x, b.y);
      ctx.lineTo(b.x + dx, b.y + dy);
    }
    ctx.stroke();
    ctx.setLineDash([]);
  };

  const paint = (name: 'solid' | 'wire' | 'lit') => {
    const ctx = layers[name];
    wipe(ctx);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    if (name !== 'lit') plumbs(ctx);
    for (const b of bodies) {
      const [dx, dy] = b.material === 0 ? [0, 0] : shift(b.lift);
      place(ctx, dx, dy, TENTH);
      if (name === 'lit') {                              // the packages' edges at full brightness, for the plane to light
        if (!b.edges || b.material === 1) continue;
        ctx.strokeStyle = drawn.lit!;
        ctx.lineWidth = bold * (b.material === 0 ? 2.1 : 1.7) / TENTH;
        ctx.stroke(b.edges);
        continue;
      }
      const { body, edge } = styles[name][b.material]!;
      if (body && b.body) { ctx.fillStyle = body; ctx.fill(b.body); }
      if (b.edges) {
        ctx.strokeStyle = edge.color;
        ctx.lineWidth = bold * edge.width / TENTH;
        ctx.stroke(b.edges);
      }
    }
  };

  const datum = () => {
    place(out);
    out.lineWidth = 1;
    out.strokeStyle = drawn.datum;
    out.beginPath();
    DATUM.forEach(([a, b], i) => (i ? out.lineTo(a, b) : out.moveTo(a, b)));
    out.closePath();
    out.stroke();
    out.lineWidth = 1.2;
    out.strokeStyle = drawn.corner;
    out.beginPath();
    for (const [a, b] of DATUM) { out.moveTo(a - 10, b); out.lineTo(a + 10, b); out.moveTo(a, b - 10); out.lineTo(a, b + 10); }
    out.stroke();
  };

  /** A finished layer, between two positions along the plane's travel. */
  const between = (a: number, b: number, from: Layer) => {
    out.save();
    place(out);
    out.rotate(SLANT);
    out.beginPath();
    out.rect(a, -FAR, b - a, 2 * FAR);
    out.setTransform(1, 0, 0, 1, 0, 0);
    out.clip();
    out.drawImage(from.canvas, 0, 0);
    out.restore();
  };

  const plane = (at: number) => {
    place(out);
    out.rotate(SLANT);
    const glow = out.createLinearGradient(at, -340, at, 340);
    for (const [stop, alpha] of [[0, 0], [0.2, 0.45], [0.5, 0.92], [0.8, 0.45], [1, 0]] as const) glow.addColorStop(stop, fade(drawn.plane, alpha));
    out.strokeStyle = glow;
    out.lineWidth = 1.4;
    out.beginPath();
    out.moveTo(at, -340);
    out.lineTo(at, 340);
    out.stroke();
    out.strokeStyle = drawn.tick;
    out.beginPath();
    for (const end of [-260, 260]) { out.moveTo(at - 7, end); out.lineTo(at + 7, end); }
    out.stroke();
  };

  const render = () => {
    if (!w || !h) return;
    const { mode } = look, { solid, wire, lit } = layers;
    if (stale) {
      if (mode !== 'wire') paint('solid');
      if (mode !== 'solid') paint('wire');
      if (mode === 'split' && drawn.lit) paint('lit');
      stale = false;
    }
    wipe(out);
    datum();
    if (mode === 'split') {
      const at = REACH * (2 * sweep - 1);
      between(-FAR, at, solid);
      between(at, FAR, wire);
      if (drawn.lit) between(at - 14, at + 14, lit);
      plane(at);
    } else {
      out.setTransform(1, 0, 0, 1, 0, 0);
      out.drawImage((mode === 'solid' ? solid : wire).canvas, 0, 0);
    }
  };

  const pose = () => {
    const sway = Math.sin(t * 0.55) * 0.9;
    canvas.style.transform = `translateY(${(Math.sin(t * 0.85) * 4.5).toFixed(2)}px) rotateX(${(y + sway / 2).toFixed(2)}deg) rotateY(${(x + sway).toFixed(2)}deg)`;
  };

  const frame = (dt: number) => {
    /** Part of the way there; all of it when nothing is easing, or once the rest is too small to see. */
    const toward = (from: number, to: number, rate: number, near: number) => (dt && Math.abs(to - from) > near ? from + (to - from) * (1 - Math.exp(-rate * dt)) : to);
    t += dt;
    const lift = toward(explode, look.explode, 7.7, 1e-3), lean = drag ? 24 : 5;
    const nx = toward(x, hover.x + held.x, lean, 0.02), ny = toward(y, hover.y + held.y, lean, 0.02);
    if (lift !== explode || nx !== x || ny !== y) { explode = lift; x = nx; y = ny; stale = true; }
    const cut = toward(sweep, pointer ?? REST + Math.sin(t * 0.42) * 0.26, 6.3, 1e-4), swept = cut !== sweep;
    sweep = cut;
    pose();
    if (stale || (swept && look.mode === 'split')) render();
  };

  const size = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2), nw = Math.round(stage.clientWidth * dpr), nh = Math.round(stage.clientHeight * dpr);
    if (!nw || !nh || (nw === w && nh === h)) return;
    w = nw; h = nh;
    k = Math.min(w / WIDTH, h / HEIGHT);
    bold = Math.max(1, 0.4 * dpr / k);                    // on a phone the drawing is a quarter size, and its lines are not
    for (const c of [canvas, layers.solid.canvas, layers.wire.canvas, layers.lit.canvas]) { c.width = w; c.height = h; }
    stale = true;
    render();                                            // a resized canvas is blank: fill it before it is shown
  };

  // ---- the reader's hand: hovering leans the board and moves the plane, dragging leans it further
  const moved = (e: PointerEvent) => {
    const box = stage.getBoundingClientRect(), px = (e.clientX - box.left) / box.width, py = (e.clientY - box.top) / box.height;
    if (drag) {
      held = { x: clamp(drag.from.x + (px - drag.x) * 28, 14), y: clamp(drag.from.y - (py - drag.y) * 20, 10) };
    } else {
      hover = { x: (px * 2 - 1) * 5.2, y: -(py * 2 - 1) * 3.8 };
      pointer = Math.min(0.88, Math.max(0.12, px));
    }
    loop.redraw();
  };
  const pressed = (e: PointerEvent) => {
    if (e.button) return;
    const box = stage.getBoundingClientRect();
    drag = { x: (e.clientX - box.left) / box.width, y: (e.clientY - box.top) / box.height, from: held };
    stage.classList.add('is-dragging');
    stage.setPointerCapture(e.pointerId);
  };
  const released = () => {
    if (!drag) return;
    drag = null;
    stage.classList.remove('is-dragging');
    held = { x: held.x * 0.45, y: held.y * 0.45 };       // it settles back, but not all the way: it keeps the lean it was given
    loop.redraw();
  };
  const left = () => { hover = { x: 0, y: 0 }; pointer = null; loop.redraw(); };
  const events = { pointermove: moved, pointerdown: pressed, pointerup: released, pointercancel: released, pointerleave: left } as const;
  for (const [name, on] of Object.entries(events)) stage.addEventListener(name, on as EventListener);

  const loop = motion(stage, frame, { changed });
  const watch = new ResizeObserver(size);
  watch.observe(stage);
  size();
  pose();

  return {
    show(next) {
      if (next.mode !== look.mode) stale = true;
      look = next;
      loop.redraw();
    },
    lean(dx, dy) { held = { x: clamp(held.x + dx, 14), y: clamp(held.y + dy, 10) }; loop.redraw(); },
    level() { held = { x: 0, y: 0 }; loop.redraw(); },
    hold: loop.hold,
    get moves() { return loop.allowed; },
    destroy() {
      loop.destroy();
      watch.disconnect();
      for (const [name, on] of Object.entries(events)) stage.removeEventListener(name, on as EventListener);
      canvas.style.transform = '';
    },
  };
}
