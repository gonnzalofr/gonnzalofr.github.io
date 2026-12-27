// The Venus rover's two simulations, without their drawings: the vote robotv3 takes before it believes in a cube, on reads
// made up here, and an illustrative mission for two robots that share one map.

// ---- the vote: the rule in robotv3's main.c, on made-up reads

export type Beam = 'top' | 'mid' | 'bottom';
/** One read of the three sensors, in cm; null where a sensor returned nothing. */
export type Read = Readonly<Record<Beam, number | null>>;

/** A cube counts up to 15 cm away, a read agrees within 5 cm of the mean so far, and two of six reads are enough. */
export const RULE = { near: 15, agree: 5, reads: 6, enough: 2 } as const;

const inReach = (cm: number | null): cm is number => cm !== null && cm > 0 && cm <= RULE.near;

/** What one read says about a cube: how far, and whether it is a large one (the middle beam meets it too). Nothing when
 *  neither low beam meets anything, or when the top one does: that is a mountain. */
export function sighting({ top, mid, bottom }: Read): { cm: number; large: boolean } | null {
  if (inReach(top)) return null;
  if (inReach(bottom)) return inReach(mid) ? { cm: Math.min(bottom, mid), large: true } : { cm: bottom, large: false };
  return inReach(mid) ? { cm: mid, large: false } : null;
}

export interface Vote {
  /** how many reads agree, and which */
  hits: number; used: readonly number[];
  /** enough of them for robotv3 to act on */
  sure: boolean;
  /** the mean of the reads that agree, and the size most of them say */
  cm: number | null; size: 3 | 6 | null;
}

/** The burst vote. The first read has to see something; each later one counts if it is close to the mean so far. */
export function vote(reads: readonly Read[]): Vote {
  let sum = 0, large = 0;
  const used: number[] = [];
  for (const [i, read] of reads.slice(0, RULE.reads).entries()) {
    const seen = sighting(read);
    if (!i && !seen) break;
    if (!seen || (used.length && Math.abs(seen.cm - sum / used.length) > RULE.agree)) continue;
    used.push(i);
    sum += seen.cm;
    large += Number(seen.large);
  }
  const hits = used.length;
  return { hits, used, sure: hits >= RULE.enough, cm: hits ? sum / hits : null, size: hits ? (large * 2 >= hits ? 6 : 3) : null };
}

// ---- what is in front of the rover, and what its sensors make of it

export const scenes = ['3 cm', '6 cm', 'mountain', 'dropout', 'glitch'] as const;
export type Scene = (typeof scenes)[number];

/** The stack in cm above the floor, estimated: the top beam slopes down and meets the floor 57 cm out. */
export const STACK: Readonly<Record<Beam, number>> = { top: 9.5, mid: 4.5, bottom: 1.5 };
const FLOOR = 57;
export const beamAt = (beam: Beam, cm: number) => (beam === 'top' ? STACK.top * (1 - cm / FLOOR) : STACK[beam]);
/** The thing in front of it: [width, height] in cm. Behind a glitch there is nothing. */
export const thing = (scene: Scene): readonly [w: number, h: number] => (scene === 'glitch' ? [0, 0] : scene === 'mountain' ? [5.5, 10] : scene === '6 cm' ? [6, 6] : [3, 3]);
export const meets = (scene: Scene, beam: Beam, cm: number) => thing(scene)[1] > beamAt(beam, cm);

/** mulberry32: the same seed draws the same reads, on the server and in the browser. */
function dice(seed: number) {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}

const tenth = (cm: number) => Math.round(cm * 10) / 10;

/** Six made-up reads of a scene `cm` away: some noise, and sensors that sometimes return nothing. */
export function burst(scene: Scene, cm: number, seed: number): Read[] {
  const roll = dice(seed), noise = () => (roll() + roll() + roll() - 1.5) * 1.4;
  const low = (at: Readonly<Record<number, number>>) => Array.from({ length: RULE.reads }, (_, i): Read => ({ top: Math.round(FLOOR + noise()), mid: null, bottom: at[i] === undefined ? null : tenth(at[i]) }));
  // two reads of six survive, and agree
  if (scene === 'dropout') return low({ 0: cm + noise() / 2, [1 + Math.floor(roll() * 5)]: cm + noise() / 2 });
  // a stray echo, and one more that is nowhere near it: neither shorter than the sensors can read (about 6 cm)
  if (scene === 'glitch') return low({ 0: cm, [1 + Math.floor(roll() * 5)]: cm >= 11.5 ? cm - 5.5 : cm + 5.5 });
  const lost = { bottom: 0.36, mid: 0.16, top: 0.06 };
  return Array.from({ length: RULE.reads }, (_, i) => {
    const face = noise();                                // the three beams meet a mountain's one face, and are off together
    const one = (beam: Beam) => {
      const drop = i > 0 && roll() < lost[beam], own = noise(), off = scene === 'mountain' ? face : own;
      if (drop) return null;
      if (meets(scene, beam, cm)) return tenth(Math.max(6, cm + off));
      return beam === 'top' ? Math.round(FLOOR + off) : null;
    };
    return { bottom: one('bottom'), mid: one('mid'), top: one('top') };
  });
}

// ---- the mission: made up, but it keeps to the rover's rules. A robot roams 40 cm at a time, scans where it stops, drives
// up to a cube it sees within 15 cm, evaluates it from 6 cm, backs off 5 cm, and turns away from the tape. Both start back
// to back at the origin of one shared map, fold in each other's finds, and stop at the sixth. cm, and time from 0 to 100.

export type RobotId = 'r1' | 'r2';
export type State = 'SCAN' | 'ROAM' | 'APPROACH' | 'EVALUATE' | 'EVADE' | 'STOP';
/** From time t it is at (x, y), in this state until the next leg. */
type Leg = readonly [t: number, x: number, y: number, state: State];

export const ARENA = { x: 100, y: 65 } as const;
/** A sighting this close to a known cube is the same cube. */
export const DEDUP = 12;

export const mountains: readonly (readonly [x: number, y: number, w: number, h: number])[] = [[16, 14, 16, 14], [-26, -16, 18, 14], [62, -46, 14, 14]];

export interface Cube { x: number; y: number; cm: 3 | 6; color: string; temp: number; by: RobotId; t: number }
export const cubes: readonly Cube[] = [
  { x: 46, y: -24, cm: 3, color: 'red', temp: 22.4, by: 'r1', t: 18 },
  { x: -74, y: 9, cm: 6, color: 'blue', temp: 22.1, by: 'r2', t: 32 },
  { x: 69, y: 23, cm: 6, color: 'green', temp: 22.5, by: 'r1', t: 46 },
  { x: -79, y: -34, cm: 3, color: 'yellow', temp: 22.3, by: 'r2', t: 62 },
  { x: 30, y: 45, cm: 3, color: 'white', temp: 22, by: 'r1', t: 80 },
  { x: 18, y: -43, cm: 6, color: 'red', temp: 22.4, by: 'r2', t: 94 },
];

export const legs: Readonly<Record<RobotId, readonly Leg[]>> = {
  r1: [
    [0, 0, 0, 'SCAN'], [4, 0, 0, 'ROAM'], [13, 35.4, -18.5, 'SCAN'], [16, 35.4, -18.5, 'APPROACH'], [18, 40.7, -21.2, 'EVALUATE'], [21, 40.7, -21.2, 'EVALUATE'],
    [23, 36.3, -18.9, 'SCAN'], [27, 36.3, -18.9, 'ROAM'], [38, 57.6, 15, 'SCAN'], [42, 57.6, 15, 'APPROACH'], [46, 64.1, 19.5, 'EVALUATE'], [49, 64.1, 19.5, 'EVALUATE'],
    [51, 60, 16.6, 'SCAN'], [55, 60, 16.6, 'ROAM'], [64, 88.4, 38.8, 'EVADE'], [67, 82, 33.8, 'SCAN'], [70, 82, 33.8, 'ROAM'], [76, 42.6, 40.7, 'SCAN'],
    [78, 42.6, 40.7, 'APPROACH'], [80, 35.7, 43.1, 'EVALUATE'], [83, 35.7, 43.1, 'EVALUATE'], [85, 40.4, 41.5, 'SCAN'], [88, 40.4, 41.5, 'ROAM'], [94, 44.6, 17.9, 'STOP'],
  ],
  r2: [
    [0, 0, 0, 'SCAN'], [4, 0, 0, 'ROAM'], [13, -25.7, 30.6, 'SCAN'], [17, -25.7, 30.6, 'ROAM'], [26, -63.3, 16.9, 'SCAN'], [29, -63.3, 16.9, 'APPROACH'],
    [32, -69.2, 12.6, 'EVALUATE'], [35, -69.2, 12.6, 'EVALUATE'], [37, -65.2, 15.5, 'SCAN'], [41, -65.2, 15.5, 'ROAM'], [51, -68.7, -24.3, 'SCAN'], [58, -68.7, -24.3, 'APPROACH'],
    [62, -74.6, -29.9, 'EVALUATE'], [65, -74.6, -29.9, 'EVALUATE'], [67, -71, -26.5, 'SCAN'], [70, -71, -26.5, 'ROAM'], [79, -34.7, -43.4, 'SCAN'], [81, -34.7, -43.4, 'ROAM'],
    [89, 4.7, -36.5, 'SCAN'], [91, 4.7, -36.5, 'APPROACH'], [94, 12.6, -40.4, 'STOP'],
  ],
};

export interface Pose { x: number; y: number; /** degrees, counterclockwise from +x */ heading: number; state: State }

/** Where a robot is at time t. It faces the way it last drove, and backs off without turning round. */
export function pose(robot: RobotId, t: number): Pose {
  const path = legs[robot], next = path.findIndex(([at]) => at > t), i = (next < 0 ? path.length : next) - 1;
  const [t0, x0, y0, state] = path[i]!, [t1, x1, y1] = path[i + 1] ?? path[i]!;
  const part = t1 > t0 ? (t - t0) / (t1 - t0) : 0;
  let heading = robot === 'r1' ? 0 : 180;
  for (let n = 0; n <= i && n < path.length - 1; n++) {
    const [, ax, ay, doing] = path[n]!, [, bx, by] = path[n + 1]!;
    if ((bx !== ax || by !== ay) && doing !== 'EVALUATE' && doing !== 'EVADE') heading = Math.atan2(by - ay, bx - ax) * 180 / Math.PI;
  }
  return { x: x0 + (x1 - x0) * part, y: y0 + (y1 - y0) * part, heading, state };
}

/** The way it came, from the origin to where it is at time t. */
export function trail(robot: RobotId, t: number): (readonly [x: number, y: number])[] {
  const { x, y } = pose(robot, t);
  return [...legs[robot].filter(([at]) => at <= t).map(([, a, b]) => [a, b] as const), [x, y] as const].filter(([a, b], i, all) => !i || a !== all[i - 1]![0] || b !== all[i - 1]![1]);
}

/** The cubes on the shared map at time t, oldest first. */
export const found = (t: number) => cubes.filter((c) => c.t <= t);
