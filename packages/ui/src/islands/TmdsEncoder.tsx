// "Try the encoder" (HDMI page): one video line of the red ramp, 800 pixel clocks long, and the encoder on whatever is
// on it at the clock the reader picks (@portfolio/tmds, ported from the RTL). Top to bottom it is the pipeline: the
// line's signals with a beam to drag across them, the byte in its three stages, the running disparity over 256 pixels,
// and the RTL's reasons. `compact` is the encoder alone: a byte in, ten bits out.
//
// An island: the server renders pixel 170 of the line (0xAA from cnt_r 0) with the controls disabled, which is what a
// reader without JavaScript keeps, and the page hydrates it when the figure comes into view. The layout is HTML and the
// traces are stretched SVG, so it reads on a phone without scrolling sideways.
//
// Data figures never tween: every change redraws. The <output> is an implicit status region, so it is written when the
// reader changes something, never per tick of the ramp: while the ramp runs, a plain paragraph takes its place.
import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { checkLine, control, decode, encode, encodeLine, lineClock, msbString, transitions, type Bit, type Encoded } from '@portfolio/tmds';
import { motion } from './canvas-tokens.ts';

export interface TmdsEncoderProps {
  /** `full`: the line, the encoder's stages and the disparity. `compact`: the encoder alone, for the home page. */
  variant?: 'full' | 'compact';
  /** prefix of the ids, for a page with two of these */
  id?: string;
}

const CLOCKS = 800, PIXELS = 640;
/** Seconds between pixel clocks while the ramp is fed. */
const TICK = 0.125;
const presets = [0x00, 0x40, 0x55, 0xaa, 0xff];

/** The ramp's line, every symbol with the byte and the cnt_r it starts from. */
const line = encodeLine(PIXELS);
/** What the red channel sends while de is low: the control codeword for c1c0 = 00. */
const blank = control(false, false);

const hex = (d: number) => '0x' + d.toString(16).toUpperCase().padStart(2, '0');
const sgn = (c: number) => (c > 0 ? '+' + c : c < 0 ? '−' + -c : '0');
const count = (n: number, noun: string) => `${n} ${noun}${n === 1 ? '' : 's'}`;
/** The comparison the RTL makes, with its numbers in it: "5 > 4". */
const against = (n: number, limit: number) => `${sgn(n).replace('+', '')} ${n > limit ? '>' : '<'} ${limit}`;

/** What is on the wires at pixel clock n. `prior` is a cnt_r set by hand, in place of the one the line has there. */
function wires(n: number, prior: number | null) {
  const clock = lineClock(n);
  if (!clock.de) return { ...clock, ...encode(0, 0), d: 0, cnt_r: 0, cnt_n: 0, o: blank };
  const { d, cnt_r } = line[n]!;
  return { ...clock, ...encode(d, prior ?? cnt_r), d, cnt_r: prior ?? cnt_r };
}
type Wires = ReturnType<typeof wires>;

// what each stage tests, and on the next line what it does about it: two lines whatever the byte, so nothing moves
const chain = (e: Encoded) => (e.s[8] ? 'XOR chain' : 'XNOR chain');
const stage1 = (e: Encoded) => `N1 = ${e.N1 === 4 ? `4, d[0] = ${e.b[0]}` : against(e.N1, 4)}\n→ ${chain(e)}, q_m[8] = ${e.s[8]}`;
function stage2(e: Encoded, cnt_r: number) {
  const why = e.br === 0 ? `${cnt_r === 0 ? 'cnt_r = 0' : 'N2 = 4'}, so q_m[8] = ${e.s[8]} decides` : `cnt_r = ${against(cnt_r, 0)}, N2 = ${against(e.N2, 4)}`;
  return `${why}\n→ ${e.inv ? 'invert, q_out[9] = 1' : 'keep, q_out[9] = 0'}`;
}

// ---- the traces: every one in a box 800 wide, stretched to the column it sits in
const BIT = CLOCKS / 10, HIGH = 6, LOW = 34;
const level = (b: Bit | undefined) => (b ? HIGH : LOW);
/** A stepped waveform, bit 0 first as transmitted. */
const wave = (bits: readonly Bit[]) => bits.reduce((p, b, i) => p + (i && b !== bits[i - 1] ? `V${level(b)}` : '') + `H${BIT * (i + 1)}`, `M0 ${level(bits[0])}`);
/** The ones, filled. */
const ones = (bits: readonly Bit[]) => bits.map((b, i) => (b ? `M${BIT * i} ${LOW}V${HIGH}h${BIT}V${LOW}z` : '')).join('');
const cells = (n: number) => Array.from({ length: n + 1 }, (_, i) => `M${BIT * i} 2V38`).join('');

/** The disparity trace: one pixel is this wide, and ±8 is full scale around the middle. */
const PX = CLOCKS / 256, dy = (c: number) => 80 - c * 9;
/** cnt_r over the first `n` pixels of a pass. Every 256-pixel pass of the ramp starts from 0, so they are all this one. */
function disparity(n: number) {
  let p = `M0 ${dy(0)}`;
  line.slice(0, n).forEach((e, x) => { if (e.cnt_n !== e.cnt_r) p += `H${x * PX}V${dy(e.cnt_n)}`; });
  return p + `H${n * PX}`;
}
const pass = { full: disparity(256), last: disparity(PIXELS % 256) };

interface State {
  /** hydrated: the controls work and the self-check has run */
  live: boolean;
  /** the pixel clock, 0 to 799 */
  n: number;
  /** cnt_r set by hand; null for the line's own */
  prior: number | null;
  /** feeding the ramp */
  run: boolean;
  check: string;
}

/** The clock whose pixel carries byte d, in the pass the beam is on (the third pass ends at 0x7F). */
function clockOf(d: number, n: number) {
  const x = Math.floor(Math.min(n, PIXELS - 1) / 256) * 256 + d;
  return x < PIXELS ? x : x - 256;
}

/** One of the encoder's words, bit 0 first as it is sent, in ten cells whatever its length. */
function Trace({ name, bits, note, off = false }: { name: string; bits: readonly Bit[]; note: string; off?: boolean }) {
  return (
    <div className={off ? 'tmds__row is-off' : 'tmds__row'}>
      <p className="lab__head"><span>{name}[{bits.length - 1}:0] <b>{msbString(bits)}</b></span><span>{note}</span></p>
      <div className="tmds__wave" aria-hidden="true">
        <svg viewBox="0 0 800 40" preserveAspectRatio="none">
          <path className="tmds__grid" d={cells(bits.length)} />
          <path className="tmds__ones" d={ones(bits)} />
          <path className="tmds__trace" d={wave(bits)} />
        </svg>
        <span className="tmds__bits">{bits.map((b, i) => <span key={i} className={i > 7 ? 'is-flag' : undefined}>{b}</span>)}</span>
      </div>
    </div>
  );
}

/** One line of video: red as an analog trace, de and hsync, each with its value at the beam, which is the clock slider's thumb. */
function Line({ id, at, n, live, pick }: { id: string; at: Wires; n: number; live: boolean; pick: (ev: ChangeEvent<HTMLInputElement>) => void }) {
  return (
    <div className="lab__pane tmds__line">
      <p className="lab__head"><span>one line of video, 800 pixel clocks</span><span>clock <b>{n}</b> · {at.part}</span></p>
      <div className="tmds__scan">
        <span className="tmds__names"><span>red <b>{at.de ? hex(at.d) : '–'}</b></span><span>de <b>{at.de}</b></span><span>hsync <b>{at.hsync}</b></span></span>
        <div className="tmds__plot">
          <svg viewBox="0 0 800 120" preserveAspectRatio="none" role="img" aria-label="One line of 640 by 480 video, drawn to scale over 800 pixel clocks: red ramps from 0 to 255 every 256 pixels, de is high for the first 640 clocks, and hsync is low from clock 656 to 751.">
            <path className="tmds__blank" d="M640 0H800V120H640z" />
            <path className="tmds__grid" d="M256 0V120M512 0V120M640 0V120M656 0V120M752 0V120" />
            <path className="tmds__ones" d="M0 34L256 6V34L512 6V34L640 20V34z" />
            <path className="tmds__trace" d="M0 34L256 6V34L512 6V34L640 20V34H800" />
            <path className="tmds__trace" d="M0 46H640V74H800" />
            <path className="tmds__trace" d="M0 86H656V114H752V86H800" />
          </svg>
          <input id={`${id}-clock`} className="tmds__beam" type="range" min="0" max={CLOCKS - 1} value={n} disabled={!live} aria-label="Pixel clock" aria-valuetext={`clock ${n}, ${at.part}${at.de ? `, red ${hex(at.d)}` : ''}`} onChange={pick} />
        </div>
      </div>
      <p className="tmds__under tmds__under--zones" aria-hidden="true"><span>active 640</span><span>16</span><span>sync 96</span><span>48</span></p>
    </div>
  );
}

/** The running disparity over the 256 pixels the beam is in: the pass, what has been sent of it, and this symbol's step. */
function Scope({ at, n }: { at: Wires; n: number }) {
  const x = (at.d + 0.5) * PX;
  return (
    <div className="lab__pane tmds__scope">
      <p className="lab__head"><span>running disparity, 256 pixels</span><span>{at.de ? <>cnt_r {sgn(at.cnt_r)} → <b>{sgn(at.cnt_n)}</b></> : <>cnt_r <b>0</b></>}</span></p>
      <div className="tmds__scan">
        <span className="tmds__names tmds__names--scale" aria-hidden="true"><span>+8</span><span>+4</span><span>0</span><span>−4</span><span>−8</span></span>
        <div className="tmds__plot">
          <svg viewBox="0 0 800 160" preserveAspectRatio="none" role="img" aria-label="cnt_r after each pixel of the ramp: a stepped trace that starts and ends at 0 and stays within plus or minus 8.">
            <path className="tmds__grid" d="M0 8H800M0 44H800M0 116H800M0 152H800M200 0V160M400 0V160M600 0V160" />
            <path className="tmds__zero" d="M0 80H800" />
            <path className="tmds__trace is-ahead" d={n < 512 ? pass.full : pass.last} />
            {at.de ? <path className="tmds__trace is-sent" d={disparity(at.d)} /> : null}
            {at.de ? <path className="tmds__probe" d={`M${x} 0V160`} /> : null}
            {at.de ? <path className="tmds__step" d={`M${x} ${dy(at.cnt_r)}V${dy(at.cnt_n)}`} /> : null}
            {at.de ? <path className="tmds__dot" d={`M${x} ${dy(at.cnt_n)}h.01`} /> : null}
          </svg>
        </div>
      </div>
      <p className="tmds__under tmds__under--bytes" aria-hidden="true"><span>0x00</span><span>0x40</span><span>0x80</span><span>0xC0</span><span>0xFF</span></p>
    </div>
  );
}

export function TmdsEncoder({ variant = 'full', id = 'tmds' }: TmdsEncoderProps) {
  const full = variant === 'full';
  const [s, set] = useState<State>({ live: false, n: 0xaa, prior: full ? null : 0, run: false, check: 'self-check: not run — this line needs JavaScript' });
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const { ok, roundTrip, maxTransitions, maxDisparity } = checkLine();
    const check = `${ok ? 'self-check' : 'self-check failed'}: ${roundTrip}/256 round-trip · max ${maxTransitions} transitions · |disparity| ≤ ${maxDisparity}`;
    // the controls as the browser left them (a restored form), as the page found them before it was hydrated
    const field = (name: string) => root.current?.querySelector<HTMLInputElement>(`#${id}-${name}`);
    const n = Number(field('clock')?.value ?? field('in')?.value ?? 0xaa), c = Number(field('cnt')?.value ?? 0);
    set((was) => ({ ...was, live: true, check, n, prior: full && c === (line[n]?.cnt_r ?? 0) ? null : c, run: field('run')?.checked ?? false }));
  }, [full, id]);

  useEffect(() => {
    if (!s.run || !root.current) return;
    let wait = 0;
    const feed = motion(root.current, (dt) => {
      wait += dt;
      if (wait < TICK) return;
      wait -= TICK;
      set((was) => ({ ...was, n: (was.n + 1) % CLOCKS }));
    }, { ambient: false });                              // the reader asked for it, so it runs whatever their motion preference
    return () => feed.destroy();
  }, [s.run]);

  const at = wires(s.n, s.prior);
  /** The beam, by hand: the byte and cnt_r are the line's own there. */
  const move = (ev: ChangeEvent<HTMLInputElement>) => { const n = Number(ev.currentTarget.value); set((was) => ({ ...was, n, prior: null, run: false })); };
  /** A byte, by hand: the beam goes to the pixel that carries it. A cnt_r set by hand stays. */
  const pick = (d: number) => set((was) => ({ ...was, n: clockOf(d, was.n), run: false }));

  const Said = s.run ? 'p' : 'output';
  return (
    <div className={`lab lab--panel tmds tmds--${variant}`} ref={root}>
      {full ? <p className="lab__strip"><b>TMDS 8b/10b encoder, ported from the RTL</b><span id={`${id}-check`}>{s.check}</span></p> : null}
      {full ? <Line id={id} at={at} n={s.n} live={s.live} pick={move} /> : null}
      <fieldset className="lab__strip lab__ctl tmds__ctl" disabled={!s.live}>
        <legend className="vh">The encoder’s input</legend>
        <label className="lab__range">d[7:0]<input id={`${id}-in`} type="range" min="0" max="255" value={at.d} aria-valuetext={hex(at.d)} onChange={(ev) => pick(Number(ev.currentTarget.value))} /><b id={`${id}-d`}>{hex(at.d)}</b></label>
        <span className="lab__seg" role="group" aria-label="Bytes to try">
          {presets.map((d) => <button key={d} type="button" aria-pressed={at.de === 1 && at.d === d} onClick={() => pick(d)}>{hex(d)}</button>)}
        </span>
        {full ? (
          <>
            <label>prior cnt_r<input id={`${id}-cnt`} type="range" min="-8" max="8" step="2" value={at.cnt_r} aria-valuetext={sgn(at.cnt_r)} onChange={(ev) => { const c = Number(ev.currentTarget.value); set((was) => ({ ...was, prior: c, run: false })); }} /><b id={`${id}-c`}>{sgn(at.cnt_r)}</b></label>
            <label><input id={`${id}-own`} type="checkbox" checked={s.prior === null} onChange={(ev) => { const own = ev.currentTarget.checked; set((was) => ({ ...was, prior: own ? null : at.cnt_r })); }} />the line’s own</label>
            <label><input id={`${id}-run`} type="checkbox" checked={s.run} onChange={(ev) => { const run = ev.currentTarget.checked; set((was) => ({ ...was, run, prior: null })); }} />feed the ramp</label>
          </>
        ) : null}
      </fieldset>
      <div className="tmds__body">
        <div className="lab__pane tmds__rows">
          <Trace name="d" bits={at.b} note={at.de ? count(transitions(at.b), 'transition') : 'ignored'} off={!at.de} />
          {full ? <Trace name="q_m" bits={at.s} note={at.de ? chain(at) : 'ignored'} off={!at.de} /> : null}
          <Trace name="q_out" bits={at.o} note={at.de ? count(transitions(at.o), 'transition') : 'control symbol'} />
          <p className="tmds__order" aria-hidden="true"><span>bit 0, sent first</span><span>bit 9</span></p>
        </div>
        {full ? <Scope at={at} n={s.n} /> : null}
      </div>
      <div className="lab__cells">
        {full ? <p id={`${id}-why`}><span className="lab__k">stage 1, N1 = ones in d</span>{at.de ? stage1(at) : 'ignored while de = 0'}</p> : null}
        {full ? <p><span className="lab__k">stage 2, N2 = ones in q_m[7:0]</span>{at.de ? stage2(at, at.cnt_r) : 'de = 0 clears cnt_r,\nso the next line starts from 0'}</p> : null}
        <Said id={`${id}-out`}><span className="lab__k">q_out[9:0], {at.de ? `decodes to ${hex(decode(at.o))}` : 'control symbol, c1c0 = 00'}</span><b id={`${id}-res`}>{msbString(at.o)}</b> · {count(transitions(at.o), 'transition')}{full ? (at.de ? `\ncnt_r ${sgn(at.cnt_r)} → ${sgn(at.cnt_n)}` : '\ncnt_r = 0') : ` · ${chain(at)}`}</Said>
      </div>
    </div>
  );
}
