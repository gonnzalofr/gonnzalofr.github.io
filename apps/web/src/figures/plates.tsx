// Each project's evidence, once: the plate its home chapter carries, its case study opens with, and its row on the work
// index shows in small. Drawings are laid out by hand, 800 units wide, from the project's own numbers; image paths start
// from the site root, so a plate works on any page.
import type { ReactNode } from 'react';
import type { Ground } from '@portfolio/tokens';
import { Drawing, Envelope, EnvelopeLabel, Plate, Plates, Print, ScaleBar, useSite } from '@portfolio/ui';

/** A path under public/, from the page being built. */
const useAsset = () => { const { root } = useSite(); return (path: string) => `${root}assets/${path}`; };

/** Diagonal lines across a box, `step` units apart: what cannot be driven through. */
const hatch = (x: number, y: number, w: number, h: number, step = 14) => Array.from({ length: Math.floor((w + h) / step) }, (_, i) => {
  const c = (i + 1) * step;
  return `M${x + Math.max(0, c - h)} ${y + Math.min(h, c)}L${x + Math.min(w, c)} ${y + Math.max(0, c - w)}`;
}).join('');

const Frame = ({ lazy }: { lazy?: boolean }) => (
  <img
    src={useAsset()('hdmi-frame-640x480.png')} width="640" height="480" loading={lazy ? 'lazy' : 'eager'} decoding="async"
    alt="Simulated 640 by 480 frame: three horizontal red ramps from black to red, repeating every 256 pixels."
  />
);

/** The frame the timing/pattern testbench dumped from XSIM, inside the 800×525 clocks and lines it was generated in. */
export function FramePlate({ lazy }: { lazy?: boolean }) {
  return (
    <Plate ground="obsidian" caption="Simulated frame, XSIM to PPM" note="640×480 in 800×525 · red = x mod 256">
      <Envelope>
        <Frame lazy={lazy} />
        <EnvelopeLabel side="right">blanking 160</EnvelopeLabel>
        <EnvelopeLabel side="bottom">blanking 45 lines<span className="envelope__x"> (10 / 2 / 33)</span></EnvelopeLabel>
      </Envelope>
      <ScaleBar length={800} marks={[{ at: 0 }, { at: 256, repeat: true }, { at: 512, repeat: true }, { at: 640 }, { at: 800 }]} />
    </Plate>
  );
}

const arrow = (x: number, y: number) => `M${x - 7} ${y - 5}L${x} ${y}L${x - 7} ${y + 5}`;

/** The rover from the side at 12.5 units to the centimeter: three beams, two cubes and a mountain on one floor. */
const RoverSide = ({ words }: { words?: boolean }) => (
  <>
    <path className="s-dim" d="M0 236H800" />
    <rect className="f-box" x=".5" y="36" width="120" height="200" />
    <path className="s-beam" d="M138 117H655M138 180H470M138 217H318" />
    {[117, 180, 217].map((y) => <rect key={y} className="f-ink" x="120" y={y - 6} width="18" height="12" />)}
    <rect className="f-box" x="318" y="198.5" width="37.5" height="37.5" />
    <rect className="f-box" x="470" y="161" width="75" height="75" />
    <rect className="f-box" x="655" y="86" width="60" height="150" />
    <path className="s-hatch" d={hatch(655, 86, 60, 150)} />
    {words && (
      <>
        <text className="t-ink t-mid" x="60" y="136" textAnchor="middle">rover</text>
        <text x="152" y="107">top</text>
        <text x="152" y="170">mid</text>
        <text x="152" y="207">bottom</text>
        <text className="t-ink t-hang" x="337" y="250" textAnchor="middle">3 cm</text>
        <text className="t-ink t-hang" x="507" y="250" textAnchor="middle">6 cm</text>
        <text className="t-ink t-hang" x="685" y="250" textAnchor="middle">mountain</text>
      </>
    )}
  </>
);

const states = ['SCAN', 'APPROACH', 'EVALUATE', 'ROAM'];

export function RoverPlate({ ground }: { ground?: Ground }) {
  return (
    <Plate
      ground={ground}
      caption="robotv3: one beam per height, four states"
      note="cubes to scale"
      label="The rover from the side, with three time-of-flight sensors stacked on its front: the bottom beam meets a 3 centimeter cube, the middle beam passes over it to a 6 centimeter cube, and the top beam passes over both to a mountain. Under it the autopilot’s four states in a row, SCAN, APPROACH, EVALUATE and ROAM, inside a dashed boundary that is checked on every tick."
    >
      <Drawing height={490}>
        <RoverSide words />
        <rect className="s-watch" x="1" y="318" width="798" height="170" />
        <text className="t-watch t-hang" x="20" y="336">boundary evade, checked every tick</text>
        {states.map((s, i) => (
          <g key={s}>
            <rect className="f-box" x={20 + 196 * i} y="392" width="172" height="70" />
            <text className="t-ink t-mid" x={106 + 196 * i} y="427" textAnchor="middle">{s}</text>
            {i > 0 && <path d={`M${196 * i - 4} 427H${196 * i + 20}${arrow(196 * i + 20, 427)}`} />}
          </g>
        ))}
      </Drawing>
    </Plate>
  );
}

const boxes: [name: string, does: string, x: number, y: number, w: number][] = [
  ['heartbeat', 'ADC → filter → BPM', 0.5, 20, 250],
  ['crying', 'ADC → RMS − floor', 0.5, 244, 250],
  ['decision', '5×5 settings', 325, 132, 220],
  ['actuator', 'PWM ×2', 619.5, 132, 180],
];
/** Four boards and the three links between them. */
const Cradle = ({ words }: { words?: boolean }) => (
  <>
    <path d={`M251 68H435V132M430 125L435 132L440 125M251 292H435V228M430 235L435 228L440 235M545 180H619${arrow(619, 180)}`} />
    {words && <><text x="264" y="56">UART</text><text className="t-hang" x="264" y="306">UART</text></>}
    {boxes.map(([name, does, x, y, w]) => (
      <g key={name}>
        <rect className="f-box" x={x} y={y} width={w} height="96" />
        {words && <><text className="t-ink" x={x + 16} y={y + 40}>{name}</text><text className="t-sub" x={x + 16} y={y + 68}>{does}</text></>}
      </g>
    ))}
  </>
);

export function CradlePlate({ ground }: { ground?: Ground }) {
  return (
    <Plate
      ground={ground}
      caption="Four PYNQ-Z2 boards"
      note="one byte protocol, three UART links"
      label="Four boards: heartbeat and crying each send their value over UART to decision-making, which sends one command byte over UART to the actuator."
    >
      <Drawing height={360}><Cradle words /></Drawing>
    </Plate>
  );
}

const BoardAngle = () => (
  <Print src={useAsset()('pcb/board-34.webp')} width={1500} height={900} low alt="The HiFi player board rendered in 3D from above at an angle: matte black, with the ESP32 and the other packages, four electrolytic capacitors in the middle, four buttons and the USB-C connector along the front edge." />
);
const BoardAbove = () => (
  <Print src={useAsset()('pcb/board-top.webp')} width={1380} height={1020} alt="The same board rendered from directly above: a mounting hole in each corner, the ESP32 at the lower left, the 3.5 mm jack at the right, a 7-pin header along the top, and four buttons and the USB-C connector along the bottom edge." />
);

/** The two studio renders of the board, in one size. */
export function BoardPlates() {
  return (
    <Plates>
      <Plate ratio="3:2" caption="Studio render of the CAD model" note="design study · never manufactured"><BoardAngle /></Plate>
      <Plate ratio="3:2" caption="The same board from above" note="70.9 × 50.4 mm · 4 layers"><BoardAbove /></Plate>
    </Plates>
  );
}

interface Evidence {
  /** Home: the plate, and the side of the text it goes on. */
  chapter: ReactNode;
  side?: 'right' | 'left' | 'below';
  /** The work index: a small plate without a word in it. */
  row: ReactNode;
}
const small = (ground: Ground, body: ReactNode) => <Plate ratio="3:2" ground={ground}>{body}</Plate>;

/** Every project needs an entry here, by its slug (docs/add-a-project.md). */
export const evidence: Record<string, Evidence> = {
  'hdmi-dvi-transmitter': { chapter: <FramePlate lazy />, row: small('obsidian', <Envelope><Frame lazy /></Envelope>) },
  'venus-rover': { chapter: <RoverPlate />, side: 'left', row: small('plate', <Drawing height={272}><RoverSide /></Drawing>) },
  'hifi-player': { chapter: <BoardPlates />, side: 'below', row: small('plate', <BoardAngle />) },
  'rock-your-baby': { chapter: <CradlePlate />, row: small('plate', <Drawing height={360}><Cradle /></Drawing>) },
};
