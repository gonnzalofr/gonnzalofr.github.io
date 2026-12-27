// The signal ribbon's canvas: the strands SignalRibbon.tsx draws once as a still, set moving. Two slow waves drift through
// them, a new byte pulls them to its ten levels, and the pointer carries the probe along the codeword, with the strands
// opening a little around it.
import type { Bit } from '@portfolio/tmds';
import { fade, motion, readCanvasPalette, withAlpha } from './canvas-tokens.ts';

/** The codeword at one place along the ribbon. */
export interface Here {
  /** the level the bits drive it to, -1 to 1 */
  level: number;
  /** how far apart the strands run: 1, and tighter at a change of level */
  pinch: number;
  /** 0 at both ends, where the strands meet */
  taper: number;
}

/** The shape of the ribbon. Along it u runs from 0 to 1, across it a strand is v from -1 to 1. */
export interface Field {
  strands: number;
  /** the room beside it, in parts of the width; its middle and its reach, in parts of the height */
  pad: number; middle: number; reach: number;
  /** a bit's level, in parts of the reach */
  level: number;
  at(bits: readonly Bit[], u: number): Here;
  /** How far off the middle strand v runs, in parts of the reach, given the two waves and the lens around the probe. */
  off(v: number, here: Here, carrier: number, overtone: number, lens: number, bend: number): number;
  /** The phases of the two waves at time t: sin(3πu + a) is the carrier, cos(7πu + b) the overtone. */
  waves(v: number, t: number): readonly [a: number, b: number];
  lens(u: number, at: number): number;
  ink(v: number): { alpha: number; width: number };
  /** where the codeword changes level */
  edges(bits: readonly Bit[]): number[];
  rest(bits: readonly Bit[]): number;
  /** the time of the composed frame: where it starts, and what a still page shows */
  still: number;
}

export interface Ribbon {
  show(bits: readonly Bit[]): void;
  /** Stops and restarts the ambient drift. */
  hold(held: boolean): void;
  /** False when nothing moves on its own (reduced motion, ?still). */
  readonly moves: boolean;
  destroy(): void;
}

/** A sample every 3.2 pixels along a strand, within limits. */
const STEP = 3.2, FEWEST = 160, MOST = 360;
/** The narrowest room beside the ribbon, in pixels: the stylesheet's labels are inset by the same. */
const PAD = 16;

export function ribbon(canvas: HTMLCanvasElement, field: Field, start: readonly Bit[], { probed, changed }: { probed?: (bit: number) => void; changed?: () => void } = {}): Ribbon | null {
  const stage = canvas.parentElement!, ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const palette = readCanvasPalette(stage);
  const strands = Array.from({ length: field.strands }, (_, i) => {
    const v = (i / (field.strands - 1)) * 2 - 1, { alpha, width } = field.ink(v);
    return { v, color: fade(palette.ink, alpha), width };
  });

  // ---- what it shows, and what it is headed for
  let bits = start, t = field.still, probe = field.rest(start), lensed = probe, bend = 0, settled = true;
  let pointer: { x: number; y: number } | null = null, told = -1;
  // ---- the stage in CSS pixels, and per sample: the codeword there, and the sines the waves are added up from
  let w = 0, h = 0, dpr = 1, pad = PAD, n = 0;
  let here: Here[] = [], goal: Here[] = [], sin3: number[] = [], cos3: number[] = [], sin7: number[] = [], cos7: number[] = [];

  const along = () => Array.from({ length: n + 1 }, (_, i) => field.at(bits, i / n));
  const x = (u: number) => pad + u * (w - 2 * pad);
  const crisp = (v: number) => Math.round(v) + 0.5;

  const draw = () => {
    if (!w || !h) return;
    const mid = h * field.middle, reach = h * field.reach, top = 28, foot = h - 28;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    // the middle, a tick per bit above and below, and a hairline at each change of level
    ctx.lineWidth = 1;
    ctx.strokeStyle = palette.line;
    ctx.beginPath();
    ctx.moveTo(pad, crisp(mid)); ctx.lineTo(w - pad, crisp(mid));
    for (let b = 0; b <= 10; b++) for (const y of [10, h - 20]) { ctx.moveTo(crisp(x(b / 10)), y); ctx.lineTo(crisp(x(b / 10)), y + 10); }
    for (const e of field.edges(bits)) { ctx.moveTo(crisp(x(e)), top); ctx.lineTo(crisp(x(e)), foot); }
    ctx.stroke();

    // the strands
    const lens = here.map((_, i) => field.lens(i / n, lensed));
    let core = mid;
    ctx.lineJoin = ctx.lineCap = 'round';
    for (const { v, color, width } of strands) {
      const [a, b] = field.waves(v, t), sinA = Math.sin(a), cosA = Math.cos(a), sinB = Math.sin(b), cosB = Math.cos(b);
      const y = (i: number) => mid + reach * field.off(v, here[i]!, sin3[i]! * cosA + cos3[i]! * sinA, cos7[i]! * cosB - sin7[i]! * sinB, lens[i]!, bend);
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(x(0), y(0));
      for (let i = 1; i <= n; i++) ctx.lineTo(x(i / n), y(i));
      ctx.stroke();
      if (v === 0) { const i = Math.min(n - 1, Math.floor(probe * n)); core = y(i) + (y(i + 1) - y(i)) * (probe * n - i); }
    }

    // the codeword itself, stepped and dashed
    withAlpha(ctx, 0.3, () => {
      ctx.strokeStyle = palette.ink;
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 3]);
      ctx.beginPath();
      bits.forEach((bit, i) => { const y = mid - (bit ? 1 : -1) * reach * field.level; ctx.lineTo(x(i / 10), y); ctx.lineTo(x((i + 1) / 10), y); });
      ctx.stroke();
      ctx.setLineDash([]);
    });

    // the probe, the one live thing on it
    ctx.strokeStyle = ctx.fillStyle = palette.signal;
    withAlpha(ctx, 0.75, () => { ctx.beginPath(); ctx.moveTo(crisp(x(probe)), top - 4); ctx.lineTo(crisp(x(probe)), foot + 4); ctx.stroke(); });
    ctx.beginPath();
    ctx.arc(crisp(x(probe)), core, 3.6, 0, 2 * Math.PI);
    ctx.fill();
    ctx.strokeStyle = palette.ground;
    ctx.lineWidth = 1.4;
    ctx.stroke();
  };

  const frame = (dt: number) => {
    /** Part of the way there; all of it when nothing is easing, or once the rest is too small to see. */
    const toward = (from: number, to: number, rate: number) => (dt && Math.abs(to - from) > 1e-3 ? from + (to - from) * (1 - Math.exp(-rate * dt)) : to);
    t += dt;
    const at = pointer?.x ?? field.rest(bits);
    probe = toward(probe, at, 7);
    lensed = toward(lensed, at, 4.4);
    bend = toward(bend, pointer ? (pointer.y - 0.5) * 0.65 : 0, 4.4);
    if (!settled) {
      settled = true;
      here = here.map((from, i) => {
        const to = goal[i]!, level = toward(from.level, to.level, 11), pinch = toward(from.pinch, to.pinch, 11);
        if (level !== to.level || pinch !== to.pinch) settled = false;
        return { level, pinch, taper: to.taper };
      });
    }
    draw();
    const bit = Math.min(9, Math.floor(probe * 10 + 1e-3));
    if (bit !== told) { told = bit; probed?.(bit); }
  };

  const size = () => {
    const nw = stage.clientWidth, nh = stage.clientHeight, ratio = Math.min(devicePixelRatio || 1, 2);
    if (!nw || !nh || (nw === w && nh === h && ratio === dpr)) return;
    w = nw; h = nh; dpr = ratio;
    pad = Math.max(PAD, w * field.pad);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    n = Math.round(Math.min(MOST, Math.max(FEWEST, (w - 2 * pad) / STEP)));
    const wave = (f: (x: number) => number, turns: number) => Array.from({ length: n + 1 }, (_, i) => f(turns * Math.PI * i / n));
    [sin3, cos3, sin7, cos7] = [wave(Math.sin, 3), wave(Math.cos, 3), wave(Math.sin, 7), wave(Math.cos, 7)];
    here = goal = along();
    settled = true;
    draw();                                              // a resized canvas is blank: fill it before it is shown
  };

  const moved = (e: PointerEvent) => {
    const box = stage.getBoundingClientRect(), within = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
    pointer = { x: within((e.clientX - box.left - pad) / (box.width - 2 * pad), 0.01, 0.99), y: within((e.clientY - box.top) / box.height, 0, 1) };
    loop.redraw();
  };
  const left = () => { pointer = null; loop.redraw(); };
  stage.addEventListener('pointermove', moved);
  stage.addEventListener('pointerleave', left);

  const loop = motion(stage, frame, { changed });
  const watch = new ResizeObserver(size);
  watch.observe(stage);
  size();

  return {
    show(next) {
      if (next.every((b, i) => b === bits[i])) return;
      bits = next;
      goal = along();
      settled = false;
      loop.redraw();
    },
    hold: loop.hold,
    get moves() { return loop.allowed; },
    destroy() {
      loop.destroy();
      watch.disconnect();
      stage.removeEventListener('pointermove', moved);
      stage.removeEventListener('pointerleave', left);
    },
  };
}
