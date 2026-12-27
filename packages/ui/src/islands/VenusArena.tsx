// The Venus rover, twice (venus-sim.ts). On one side the vote robotv3 takes before it believes in a cube: three sensors
// seen from the side, something to put in front of them, six reads and the verdict. The rule is the firmware's; the reads
// are made up, and the panel says so. On the other an illustrative mission: two robots that fill in one map.
//
// An island: the server renders one burst and one moment of the mission with the controls disabled, which is what a
// reader without JavaScript keeps. Both drawings are SVG at any width, with their labels at one size (venus-arena.css).
// Nothing moves until the reader presses play, and it stops by itself at the end.
import { useEffect, useRef, useState } from 'react';
import { motion } from './canvas-tokens.ts';
import { ARENA, beamAt, burst, cubes, DEDUP, found, meets, mountains, pose, RULE, scenes, sighting, STACK, thing, trail, vote, type Beam, type Read, type RobotId, type Scene, type Vote } from './venus-sim.ts';

export interface VenusArenaProps {
  /** prefix of the ids, for a page with two of these */
  id?: string;
}

/** Percent of the mission per second, played. */
const PACE = 7;
/** The first burst shown: four reads of six agree on a 3 cm cube, and two are lost. */
const SEED = 2;

const beams: readonly (readonly [Beam, address: string])[] = [['top', '0x68'], ['mid', '0x69'], ['bottom', '0x6A']];
const r = (v: number) => +v.toFixed(1);
/** Diagonal lines across a box, its lower left corner first. */
const hatch = (x: number, y: number, w: number, h: number, step = 11) => Array.from({ length: Math.floor((w + h) / step) }, (_, i) => {
  const c = (i + 1) * step;
  return `M${r(x + Math.max(0, c - h))} ${r(y + Math.min(h, c))}L${r(x + Math.min(w, c))} ${r(y + Math.max(0, c - w))}`;
}).join('');

// ---- the side view: 33.5 cm across, the sensors at 0 and the floor near the bottom
const CM = 800 / 33.5, GROUND = 292;
const sx = (cm: number) => r((9.5 + cm) * CM), sy = (cm: number) => r(GROUND - cm * CM);
const AXIS = [0, 5, 10, 15, 20];

function SideView({ scene, cm, reads, result }: { scene: Scene; cm: number; reads: readonly Read[]; result: Vote }) {
  const [w, h] = thing(scene), size = [r(w * CM), r(h * CM)] as const, mean = result.cm;
  const what = scene === 'glitch' ? 'nothing in front of it' : `${scene === 'mountain' ? 'a mountain, 10 cm tall,' : `a ${scene === '6 cm' ? 6 : 3} cm cube`} ${cm.toFixed(1)} cm in front of it`;
  return (
    <svg viewBox="0 0 800 300" role="img" aria-label={`The rover from the side, with ${what}. The bottom beam runs 1.5 cm above the floor, the middle one 4.5 cm, and the top one slopes down from 9.5 cm.`}>
      {mean === null ? null : <path className="arena__band" d={`M${sx(Math.max(0, mean - RULE.agree))} ${sy(5.4)}H${sx(mean + RULE.agree)}V${GROUND}H${sx(Math.max(0, mean - RULE.agree))}z`} />}
      <path className="arena__limit" d={`M${sx(RULE.near)} ${sy(11.6)}V${GROUND}`} />
      <path className="arena__floor" d={`M0 ${GROUND}H800${AXIS.map((v) => `M${sx(v)} ${GROUND}v7`).join('')}`} />
      <circle className="arena__line" cx={sx(-5.2)} cy={sy(3.75)} r={r(3.75 * CM)} />
      <path className="arena__line" d={`M${sx(-5.2)} ${sy(3.75)}H${sx(-0.35)}M${sx(-0.35)} ${sy(0.7)}V${sy(10.4)}`} />
      {w ? <rect className="arena__thing" x={sx(cm)} y={sy(h)} width={size[0]} height={size[1]} /> : <rect className="arena__gone" x={sx(cm)} y={sy(3)} width={r(3 * CM)} height={r(3 * CM)} />}
      {scene === 'mountain' ? <path className="arena__hatch" d={hatch(sx(cm), sy(h), ...size)} /> : null}
      {beams.map(([beam]) => {
        const end = meets(scene, beam, cm) ? cm : 24;
        return (
          <g key={beam}>
            <path className="arena__beam" d={`M${sx(0)} ${sy(STACK[beam])}L${sx(end)} ${sy(beamAt(beam, end))}`} />
            {reads.map((read, i) => { const at = read[beam]; return at === null || at > 23 ? null : <path key={i} className={result.used.includes(i) && at <= RULE.near ? 'arena__read is-used' : 'arena__read'} d={`M${r(sx(at) - 1)} ${sy(beamAt(beam, at))}h2`} />; })}
            <path className="arena__eye" d={`M${r(sx(-0.35) - 5)} ${sy(STACK[beam])}h10`} />
          </g>
        );
      })}
      {mean === null ? null : <g transform={`translate(${sx(Math.max(0, mean - RULE.agree))} ${sy(5.4)})`}><text className="arena__px" x="1" y="-5">±{RULE.agree} cm</text></g>}
      <g transform={`translate(${sx(RULE.near)} ${sy(11)})`}><text className="arena__px" x="-7" y="4" textAnchor="end">cube window, {RULE.near} cm</text></g>
    </svg>
  );
}

// ---- the arena: 2 m by 1.3 m seen from above, to scale
const M = 3.98;
const mx = (cm: number) => r(400 + cm * M), my = (cm: number) => r(260 - cm * M);
/** Where each cube's label goes, clear of the trails: beside the ring around it, or below. */
const sides = ['e', 'e', 'w', 's', 'w', 'e'] as const;
const spots = { e: [1, 0, 7, 4, 'start'], w: [-1, 0, -7, 4, 'end'], s: [0, 1, 0, 15, 'middle'] } as const;
const lattice = [-80, -60, -40, -20, 0, 20, 40, 60, 80].flatMap((x) => [-60, -40, -20, 0, 20, 40, 60].map((y) => `M${mx(x)} ${my(y)}h.01`)).join('');
const route = (robot: RobotId, t: number) => trail(robot, t).map(([x, y], i) => `${i ? 'L' : 'M'}${mx(x)} ${my(y)}`).join('');

function Arena({ t }: { t: number }) {
  const known = found(t);
  return (
    <svg viewBox="0 0 800 520" role="img" aria-label={`Illustration, to scale: an arena of 200 by 130 cm seen from above, edged with tape, with three mountains and six cubes. Robots r1 and r2 set out from the middle in opposite directions; so far they have found ${known.length} of the 6 cubes.`}>
      <path className="arena__lattice" d={lattice} />
      <rect className="arena__tape" x={mx(-ARENA.x)} y={my(ARENA.y)} width={r(2 * ARENA.x * M)} height={r(2 * ARENA.y * M)} />
      {mountains.map(([x, y, w, h]) => (
        <g key={x}>
          <rect className="arena__mount" x={mx(x - w / 2)} y={my(y + h / 2)} width={r(w * M)} height={r(h * M)} />
          <path className="arena__hatch" d={hatch(mx(x - w / 2), my(y + h / 2), w * M, h * M)} />
        </g>
      ))}
      <g transform={`translate(${mx(mountains[0]![0] + mountains[0]![2] / 2)} ${my(mountains[0]![1] + mountains[0]![3] / 2)})`}><text className="arena__px" y="-7" textAnchor="end">mountain</text></g>
      <g transform={`translate(${mx(0)} ${my(0)})`}><text className="arena__px arena__word" x="-8" y="19" textAnchor="end">0,0</text></g>
      <circle className="arena__line" cx={mx(0)} cy={my(0)} r="9" />
      <path className="arena__trail is-r2" d={route('r2', t)} />
      <path className="arena__trail" d={route('r1', t)} />
      {cubes.map((c, i) => {
        const seen = known.includes(c), side = r(c.cm * M), ring = r(DEDUP * M), [ex, ey, x, y, anchor] = spots[sides[i]!];
        return (
          <g key={c.t} transform={`translate(${mx(c.x)} ${my(c.y)})`}>
            {seen ? <circle className="arena__ring" r={ring} /> : null}
            <rect className={seen ? 'arena__cube is-found' : 'arena__cube'} x={-side / 2} y={-side / 2} width={side} height={side} />
            {seen ? <g transform={`translate(${ex * ring} ${ey * ring})`}><text className="arena__px" x={x} y={y} textAnchor={anchor}>{c.cm} cm<tspan className="arena__word"> {c.color}</tspan></text></g> : null}
          </g>
        );
      })}
      {(['r2', 'r1'] as const).map((robot) => {
        // its name stays to the right of the way it faces, where its own trail is not
        const { x, y, heading } = pose(robot, t), a = heading * Math.PI / 180, cos = Math.cos(a), sin = Math.sin(a);
        return (
          <g key={robot} transform={`translate(${mx(x)} ${my(y)})`}>
            <g className="arena__px">
              <path className={`arena__robot is-${robot}`} transform={`rotate(${r(-heading)})`} d="M16 0L0 5.5V-5.5z" />
              <text className="arena__name" x={r(8 * cos + 17 * sin)} y={r(17 * cos - 8 * sin + 4)} textAnchor="middle">{robot}</text>
            </g>
          </g>
        );
      })}
      <path className="arena__floor" d={`M${mx(74)} ${my(-59)}v-6m0 3H${mx(94)}m0-3v6`} />
      <g transform={`translate(${mx(74)} ${my(-59)})`}><text className="arena__px" x="-7" y="2" textAnchor="end">20 cm</text></g>
    </svg>
  );
}

/** What robotv3 makes of six reads, and why. */
function verdict(scene: Scene, cm: number, { sure, hits, size, cm: mean }: Vote): [title: string, why: string] {
  if (sure) return [`${size} cm cube, ${mean!.toFixed(1)} cm away`, scene === '6 cm' && size === 3 ? 'wrong size: most reads lost a beam' : `${hits} of ${RULE.reads} agree within ${RULE.agree} cm; it needs ${RULE.enough}`];
  if (scene === 'mountain' && cm <= RULE.near) return [`mountain, ${cm.toFixed(1)} cm away`, 'the top beam sees it too: go around it'];
  if (cm > RULE.near) return ['no cube yet', 'too far, so it turns 5° and reads again'];
  return [`rejected, ${hits} of ${RULE.reads}`, `it needs ${RULE.enough}, so it turns 5° and rereads`];
}

interface State { live: boolean; scene: Scene; cm: number; seed: number; t: number; playing: boolean }

export function VenusArena({ id = 'venus' }: VenusArenaProps) {
  const [s, set] = useState<State>({ live: false, scene: '3 cm', cm: 11.5, seed: SEED, t: 68, playing: false });
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // the sliders as the browser left them (a restored form), as the page found them before it was hydrated
    const field = (name: string, or: number) => Number(root.current?.querySelector<HTMLInputElement>(`#${id}-${name}`)?.value ?? or);
    set((was) => ({ ...was, live: true, cm: field('cm', was.cm), t: field('t', was.t) }));
  }, [id]);

  useEffect(() => {
    if (!s.playing || !root.current) return;
    const clock = motion(root.current, (dt) => set((was) => { const t = Math.min(100, was.t + dt * PACE); return { ...was, t, playing: t < 100 }; }), { ambient: false });
    return () => clock.destroy();
  }, [s.playing]);

  const { live, scene, cm, t, playing } = s;
  const reads = burst(scene, cm, s.seed), result = vote(reads), [title, why] = verdict(scene, cm, result);
  const known = found(t), last = known.at(-1), at = Math.round(t);
  const show = (next: Scene) => set((was) => ({ ...was, scene: next }));
  return (
    <div className="lab lab--panel arena" ref={root}>
      <p className="lab__strip"><b>The cube vote and the shared map</b><span>reads simulated · mission illustrative</span></p>
      <div className="arena__body">
        <div className="lab__pane">
          <p className="lab__head"><span>robotv3 side view, heights estimated</span><span>{result.hits} of {RULE.reads} agree</span></p>
          <div className="arena__plot">
            <SideView scene={scene} cm={cm} reads={reads} result={result} />
            <input id={`${id}-cm`} className="arena__reach" type="range" min="7" max="20" step="0.5" value={cm} disabled={!live} aria-label="Distance in front of the sensors" aria-valuetext={`${cm.toFixed(1)} centimeters`} onChange={(e) => { const next = Number(e.currentTarget.value); set((was) => ({ ...was, cm: next })); }} />
          </div>
          <p className="arena__axis" aria-hidden="true"><span>distance</span>{AXIS.map((v) => <span key={v}>{v === 20 ? '20 cm' : v}</span>)}</p>
          <fieldset className="lab__ctl arena__ctl" disabled={!live}>
            <legend className="vh">What the rover is looking at</legend>
            <span className="lab__seg" role="group" aria-label="In front of the rover">
              {scenes.map((v) => <button key={v} type="button" aria-pressed={v === scene} onClick={() => show(v)}>{v}</button>)}
            </span>
            <button className="lab__do" type="button" onClick={() => set((was) => ({ ...was, seed: was.seed + 1 }))}>read again</button>
          </fieldset>
          <table className="arena__reads">
            <caption className="vh">Six simulated reads of the three sensors, in centimeters. The ones robotv3 counts are marked.</caption>
            <thead><tr><th scope="col">read, cm</th>{reads.map((_, i) => <th key={i} scope="col">{i + 1}</th>)}</tr></thead>
            <tbody>
              {beams.map(([beam, address]) => (
                <tr key={beam}>
                  <th scope="row">{beam}<span className="arena__word"> {address}</span></th>
                  {reads.map((read, i) => {
                    const v = read[beam], counts = beam !== 'top' && v !== null && v <= RULE.near && result.used.includes(i), blocks = beam === 'top' && v !== null && v <= RULE.near;
                    return <td key={i} className={counts ? 'is-used' : blocks ? 'is-blocked' : undefined}>{v === null ? <><span aria-hidden="true">–</span><span className="vh">none</span></> : v > 50 ? v : v.toFixed(1)}{counts ? <span className="vh"> counted</span> : null}</td>;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          <output className={sighting(reads[0]!) && !result.sure ? 'arena__verdict is-no' : 'arena__verdict'} id={`${id}-out`}><b>{title}</b> <span>{why}</span></output>
        </div>
        <div className="lab__pane">
          <p className="lab__head"><span><b>Illustrative</b>, from above</span><span>{known.length} of {cubes.length} cubes</span></p>
          <div className="arena__plot"><Arena t={t} /></div>
          <fieldset className="lab__ctl arena__ctl" disabled={!live}>
            <legend className="vh">The mission</legend>
            <button className="lab__do arena__play" type="button" onClick={() => set((was) => ({ ...was, t: was.t >= 100 ? 0 : was.t, playing: !was.playing }))}>{playing ? 'pause' : 'play'}</button>
            <label className="lab__range"><span className="vh">Time</span><input id={`${id}-t`} type="range" min="0" max="100" value={at} aria-valuetext={`${at} percent of the mission, ${known.length} of ${cubes.length} cubes found`} onChange={(e) => { const next = Number(e.currentTarget.value); set((was) => ({ ...was, t: next, playing: false })); }} /><b>{at}%</b></label>
          </fieldset>
        </div>
      </div>
      <div className="lab__cells">
        <p><span className="lab__k">autopilot</span>{(['r1', 'r2'] as const).map((robot) => `${robot} ${pose(robot, t).state}`).join(' · ')}{'\n'}SCAN turns 5° × 72, ROAM drives 40 cm</p>
        <p><span className="lab__k">shared map</span>{known.length} of {cubes.length} cubes{'\n'}a sighting within {DEDUP} cm is the same cube</p>
        <p className="arena__json"><span className="lab__k">last find, over UART, ESP32-C3 and MQTT</span>{last ? JSON.stringify({ id: last.by, type: 'cube', x: last.x, y: last.y, cm: last.cm, color: last.color, temp_c: last.temp }).replaceAll(',', ', ') : 'none yet'}</p>
      </div>
    </div>
  );
}
