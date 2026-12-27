// A TMDS codeword as a ribbon: 21 strands driven to the ten levels the encoder sends (@portfolio/tmds), pinched wherever
// the wire changes level. The dashed trace under them is the codeword itself; the strands are a drawing of it, not a
// measurement. A slider and four presets pick the byte, always encoded from cnt_r = 0.
//
// An island: the server renders the same 21 strands as a still SVG, which is what a reader without JavaScript keeps, and
// the canvas that sets them moving (signal-ribbon-canvas.ts) is fetched once the page hydrates this. The ambient drift
// can be paused, and never starts under prefers-reduced-motion or ?still.
import { useEffect, useRef, useState } from 'react';
import { encode, msbString, transitions, type Bit } from '@portfolio/tmds';
import type { Field, Ribbon } from './signal-ribbon-canvas.ts';

export interface SignalRibbonProps {
  /** the byte on the wire to begin with */
  byte?: number;
  /** prefix of the ids, for a page with two of these */
  id?: string;
}

const presets = [0x00, 0x55, 0xaa, 0xff];
const hex = (d: number) => '0x' + d.toString(16).toUpperCase().padStart(2, '0');

/** Half of the time a level takes to change, in bits. */
const SLEW = 0.16;
const eased = (from: number, to: number, s: number) => from + (to - from) * s * s * (3 - 2 * s);

/** The ribbon's shape. The still below needs it as well as the canvas, so it is here and the canvas is given it. */
export const field: Field = {
  strands: 21,
  pad: 0.032,
  middle: 0.465,
  reach: 0.275,
  level: 0.44,
  at(bits, u) {
    const i = Math.min(9, Math.floor(u * 10)), into = u * 10 - i, drive = (n: number) => (bits[n] ? 1 : -1);
    let level = drive(i), pinch = 1;
    if (into < SLEW && i > 0) level = eased(drive(i - 1), level, 0.5 + into / SLEW / 2);
    else if (into > 1 - SLEW && i < 9) level = eased(level, drive(i + 1), (into - 1 + SLEW) / SLEW / 2);
    for (const e of field.edges(bits)) if (Math.abs(u - e) < 0.085) pinch -= 0.42 * Math.exp(-((u - e) ** 2) / (2 * 0.026 ** 2));
    return { level, pinch: Math.max(0.32, pinch), taper: Math.max(0, Math.sin(Math.PI * u)) ** 0.52 };
  },
  off(v, { level, pinch, taper }, carrier, overtone, lens, bend) {
    const out = Math.abs(v);
    return taper * (v * (0.58 * pinch + 0.14 * carrier + 0.16 * lens) - level * field.level + (carrier * 0.55 + overtone * 0.25) * 0.18 * (1 - 0.45 * out))
      + bend * 0.24 * lens * (1 - 0.4 * out);
  },
  waves: (v, t) => [1.45 * v - 0.42 * t, 0.65 * 0.42 * t - 2.1 * v],
  lens: (u, at) => Math.exp(-((u - at) ** 2) / (2 * 0.085 ** 2)),
  /** the middle strand is drawn darkest, the outer ones fade away */
  ink: (v) => (v === 0 ? { alpha: 0.9, width: 1.35 } : { alpha: 0.09 + (1 - Math.abs(v)) ** 1.85 * 0.52, width: 0.58 + (1 - Math.abs(v)) * 0.42 }),
  edges: (bits) => bits.flatMap((b, i) => (i && b !== bits[i - 1] ? [i / 10] : [])),
  /** the probe rests on a change of level near the middle */
  rest(bits) { const e = field.edges(bits); return e[Math.floor(e.length * 0.6)] ?? 0.5; },
  still: 1.45,
};

// ---- the still: the frame the canvas starts from, in a box 800 by 240 stretched to the stage. The strands are curves
// through few points, within a pixel of the canvas's, and their paths are whole numbers of a fifth of a unit
const W = 800, H = 240, FIFTH = 0.2;
const PAD = W * field.pad, MID = H * field.middle, AMP = H * field.reach;
const px = (u: number) => PAD + u * (W - 2 * PAD);

/** Where along the ribbon the curves are pinned: close together at the ends and where a level changes, far apart where it holds. */
function pins(edges: readonly number[]) {
  const ends = [0, 0.004, 0.03], near = [-0.045, -0.016, 0, 0.016, 0.045];
  const at = [...ends, ...edges.flatMap((e) => near.map((d) => e + d)), ...ends.map((e) => 1 - e)].sort((a, b) => a - b).filter((u, i, all) => !i || u - all[i - 1]! > 0.0035);
  return at.flatMap((u, i) => {
    const from = at[i - 1] ?? u, n = Math.max(1, Math.ceil((u - from) / 0.1));
    return Array.from({ length: n }, (_, k) => from + ((u - from) * (k + 1)) / n);
  });
}

function still(bits: readonly Bit[]) {
  const edges = field.edges(bits), rest = field.rest(bits), at = pins(edges);
  /** Where strand v runs at u, from the top. */
  const y = (v: number, u: number) => {
    const [a, b] = field.waves(v, field.still);
    return MID + AMP * field.off(v, field.at(bits, u), Math.sin(3 * Math.PI * u + a), Math.cos(7 * Math.PI * u + b), field.lens(u, rest), 0);
  };
  const strand = (v: number) => {
    const slope = (u: number) => { const a = Math.max(0, u - 0.001), b = Math.min(1, u + 0.001); return (y(v, b) - y(v, a)) / (b - a); };
    const point = (u: number, w: number) => [Math.round(px(u) / FIFTH), Math.round(w / FIFTH)] as const;
    let [x0, y0] = point(0, y(v, 0)), path = `M${x0} ${y0}`;
    for (const [i, u] of at.entries()) {
      if (!i) continue;
      const from = at[i - 1]!, third = (u - from) / 3, end = point(u, y(v, u));
      const curve = [point(from + third, y(v, from) + slope(from) * third), point(u - third, y(v, u) - slope(u) * third), end];
      path += 'c' + curve.flatMap(([x, w]) => [x - x0, w - y0]).join(' ').replace(/ -/g, '-');
      [x0, y0] = end;
    }
    return path;
  };
  const step = (b: Bit | undefined) => (MID - (b ? 1 : -1) * AMP * field.level).toFixed(1);
  const ticks = Array.from({ length: 11 }, (_, i) => `M${px(i / 10).toFixed(1)} 8v7m0 210v7`).join('');
  return {
    strands: Array.from({ length: field.strands }, (_, i) => { const v = (i / (field.strands - 1)) * 2 - 1; return { d: strand(v), ...field.ink(v) }; }),
    code: bits.reduce((p, b, i) => p + `V${step(b)}H${px((i + 1) / 10).toFixed(1)}`, `M${PAD} ${step(bits[0])}`),
    lines: `M${PAD} ${MID}H${W - PAD}${ticks}${edges.map((e) => `M${px(e).toFixed(1)} 21V219`).join('')}`,
    probe: { x: px(rest).toFixed(1), y: y(0, rest).toFixed(1) },
  };
}

export function SignalRibbon({ byte = 0xaa, id = 'ribbon' }: SignalRibbonProps) {
  const [d, setD] = useState(byte);
  const [first] = useState(() => still(encode(byte, 0).o));
  const [bit, setBit] = useState(() => Math.floor(field.rest(encode(byte, 0).o) * 10 + 1e-9));
  const [live, setLive] = useState(false);
  const [moves, setMoves] = useState(false);
  const [held, setHeld] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null), drawing = useRef<Ribbon | null>(null), start = useRef(byte);

  useEffect(() => {
    let gone = false;
    // the slider as the browser left it (a restored form)
    const kept = Number(canvas.current?.closest('.ribbon')?.querySelector('input')?.value ?? start.current);
    setD(kept);
    import('./signal-ribbon-canvas.ts').then(({ ribbon }) => {
      if (gone || !canvas.current) return;
      const made = ribbon(canvas.current, field, encode(kept, 0).o, { probed: setBit, changed: () => setMoves(made!.moves) });
      if (!made) return;
      drawing.current = made;
      setMoves(made.moves);
      setLive(true);
    }).catch(() => {});                                  // the still, and its codeword, are complete without it
    return () => { gone = true; drawing.current?.destroy(); drawing.current = null; };
  }, []);

  const { o } = encode(d, 0), changes = transitions(o), word = msbString(o);
  useEffect(() => { drawing.current?.show(encode(d, 0).o); }, [d, live]);
  useEffect(() => { drawing.current?.hold(held); }, [held]);

  return (
    <div className={live ? 'lab ribbon is-live' : 'lab ribbon'}>
      <div className="ribbon__stage" role="img" aria-label={`The ten bits sent for ${hex(d)}, first to last: ${o.join(' ')}. A dashed trace steps between their two levels, and a ribbon of 21 strands follows it, drawn tight at each change.`}>
        <svg className="ribbon__still" viewBox="0 0 800 240" preserveAspectRatio="none" aria-hidden="true">
          <path className="ribbon__line" d={first.lines} />
          <path className="ribbon__code" d={first.code} />
          <g transform={`scale(${FIFTH})`}>{first.strands.map((s, i) => <path key={i} d={s.d} strokeOpacity={s.alpha.toFixed(2)} strokeWidth={s.width.toFixed(2)} />)}</g>
          <path className="ribbon__probe" d={`M${first.probe.x} 18V222`} />
          <path className="ribbon__dot" d={`M${first.probe.x} ${first.probe.y}h.01`} />
        </svg>
        <canvas className="ribbon__canvas" ref={canvas} hidden={!live} />
        <span className="ribbon__bits">{o.map((_, i) => <span key={i} className={i === bit ? 'is-on' : undefined}>q{i}</span>)}</span>
        <span className="ribbon__bits ribbon__bits--sent">{o.map((b, i) => <span key={i} className={i === bit ? 'is-on' : undefined}>{b}</span>)}</span>
      </div>
      <div className="lab__strip">
        <output className="ribbon__out" id={`${id}-out`}><b>{hex(d)}</b>, cnt_r 0 → q_out <b>{word}</b> · {changes} transition{changes === 1 ? '' : 's'}</output>
        <fieldset className="lab__ctl ribbon__ctl" disabled={!live}>
          <legend className="vh">The byte on the wire</legend>
          <label className="lab__range">d[7:0]<input id={`${id}-in`} type="range" min="0" max="255" value={d} aria-valuetext={hex(d)} onChange={(e) => setD(Number(e.currentTarget.value))} /></label>
          <span className="lab__seg" role="group" aria-label="Bytes to try">
            {presets.map((p) => <button key={p} type="button" aria-pressed={d === p} onClick={() => setD(p)}>{hex(p)}</button>)}
          </span>
          <button className="lab__do" type="button" hidden={!moves} onClick={() => setHeld(!held)}>{held ? 'resume' : 'pause'}</button>
        </fieldset>
      </div>
    </div>
  );
}
