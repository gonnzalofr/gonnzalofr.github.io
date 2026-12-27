// The HiFi player's drawings, the 3D board (around its island) and the three layouts.
import type { ReactNode } from 'react';
import { ArrowMarker, Diagram, Figure, Hatch, Nb, Revisions } from '@portfolio/ui';
import type { BoardViewerProps } from '@portfolio/ui/islands/board-viewer';
import type { PcbSculptureProps } from '@portfolio/ui/islands/pcb-sculpture';

export function AudioPath() {
  return (
    <Figure placement="right" caption="Audio path: Bluetooth or microSD, selected by a MUX, into an I2S DAC.">
      <Diagram viewBox="0 2 800 118" title="Audio path block diagram: a Bluetooth source and a microSD source, both under the ESP32-S3R8 (MCU), feed a MUX, which feeds an I2S DAC, which feeds the output.">
        <defs>
          <ArrowMarker />
        </defs>
        {/* bracket over the two sources: y=22, x 0–140, 6px end ticks down */}
        <path className="crisp" d="M1 28 V22 H140 V28" />
        <text x="0" y="14">ESP32-S3R8 (MCU)</text>
        {/* boxes */}
        <rect className="crisp" x="1" y="32" width="139" height="36" />
        <rect className="crisp" x="1" y="82" width="139" height="36" />
        <rect className="crisp" x="250" y="57" width="120" height="36" />
        <rect className="crisp" x="480" y="57" width="130" height="36" />
        <rect className="crisp" x="719" y="57" width="80" height="36" />
        <text className="t-ink" x="70" y="55" textAnchor="middle">Bluetooth</text>
        <text className="t-ink" x="70" y="105" textAnchor="middle">microSD</text>
        <text className="t-ink" x="310" y="80" textAnchor="middle">MUX</text>
        <text className="t-ink" x="545" y="80" textAnchor="middle">I2S DAC</text>
        <text className="t-ink" x="760" y="80" textAnchor="middle">out</text>
        {/* sources converge on the MUX */}
        <line className="geo" x1="140" y1="50" x2="250" y2="75" markerEnd="url(#arr)" />
        <line className="geo" x1="140" y1="100" x2="250" y2="75" markerEnd="url(#arr)" />
        {/* MUX → DAC → out */}
        <line className="crisp" x1="370" y1="75" x2="480" y2="75" markerEnd="url(#arr)" />
        <line className="crisp" x1="610" y1="75" x2="720" y2="75" markerEnd="url(#arr)" />
      </Diagram>
    </Figure>
  );
}

export function StackUp() {
  return (
    <Figure placement="right" caption="Four-layer stack, schematic: layer assignment and thicknesses not shown.">
      <Diagram viewBox="0 4 800 144" title="Four-layer PCB stack-up in section: four copper layers L1 to L4 separated by three dielectric slabs, drawn at equal thickness because no thicknesses are stated.">
        <defs>
          <Hatch stroke="s-rule" />
        </defs>
        <rect className="f-hatch" stroke="none" x="0" y="12" width="680" height="40" />
        <rect className="f-hatch" stroke="none" x="0" y="56" width="680" height="40" />
        <rect className="f-hatch" stroke="none" x="0" y="100" width="680" height="40" />
        <rect className="f-cu crisp" x="0" y="8" width="680" height="4" />
        <rect className="f-cu crisp" x="0" y="52" width="680" height="4" />
        <rect className="f-cu crisp" x="0" y="96" width="680" height="4" />
        <rect className="f-cu crisp" x="0" y="140" width="680" height="4" />
        <text className="t-ink" x="696" y="15">L1</text>
        <text className="t-ink" x="696" y="59">L2</text>
        <text className="t-ink" x="696" y="103">L3</text>
        <text className="t-ink" x="696" y="147">L4</text>
        <text x="696" y="36">dielectric</text>
        <text x="696" y="80">dielectric</text>
        <text x="696" y="124">dielectric</text>
      </Diagram>
    </Figure>
  );
}

/** The still render both of the board's islands start from, and what a reader without JavaScript keeps. */
const poster = (root: string) => ({
  src: `${root}assets/pcb/board-34.webp`, width: 1500, height: 900,
  alt: 'The current HiFi player board rendered in 3D, seen from above at an angle: a matte-black board with the ESP32 and the other packages, four electrolytic capacitors in the middle, four buttons and the USB-C connector along the front edge, and a 7-pin header and the 3.5 mm jack at the back.',
});

/** The board as a 3D model: the BoardViewer island's props, which the route passes it. */
export const board = {
  model: '../assets/pcb/hifi-board.glb',
  label: 'The current HiFi player board as a 3D model. Drag, or use the arrow keys, to turn it.',
  poster: poster('../'),
} satisfies BoardViewerProps;

/** The board taken apart: the PcbSculpture island's props, for the top of the home page and of the case study. */
export const sculpture = (root: string, explode: number) => ({ poster: poster(root), explode, eager: true }) satisfies PcbSculptureProps;

/** The 3D board's figure. Its body is the BoardViewer island (@portfolio/ui/islands/board-viewer), which the route
 *  renders and the page passes in, since only an Astro route can hydrate a component. */
export function BoardFigure({ children }: { children: ReactNode }) {
  return (
    <Figure
      placement="bleed"
      id="fig-board"
      caption="The current layout in matte black, as designed; the board was never made. The STEP export from EasyEDA Pro, converted to glTF with every component body kept. The model loads when the figure comes into view."
    >
      {children}
    </Figure>
  );
}

/** The three layouts, side by side; their renders join them once the real files replace the placeholders. */
export const Layouts = () => (
  <Revisions items={[
    {
      no: 'Revision 1',
      text: <>A small board: two buttons, a USB-C connector, a <Nb>3.5 mm</Nb> jack, a large rotary control and a <Nb>4-pin</Nb> header.</>,
      image: { src: '../assets/work/hifi-rev1.png', width: 766, height: 559, alt: 'Rendered layout, revision 1: a small board with two buttons, a USB-C connector, a 3.5 mm jack, a large rotary control and a 4-pin header.' },
    },
    {
      no: 'Revision 2',
      text: 'A larger board. It adds a Bluetooth module with its own crystal, four buttons, a microSD slot and the ESP32-S3R8 with its crystal.',
      image: { src: '../assets/work/hifi-rev2.png', width: 939, height: 699, alt: 'Rendered layout, revision 2: a larger board with a Bluetooth module and its crystal, four buttons, a microSD slot and the ESP32-S3R8 with its crystal.' },
    },
    {
      no: 'Revision 3',
      text: <>Four mounting holes; the module and the ESP32 on the left; the DAC section and the <Nb>3.5 mm</Nb> jack top right; four electrolytic capacitors and the power section in the middle; USB-C and a JST battery connector on the bottom edge, the microSD slot on the underside, and a <Nb>7-pin</Nb> screen header at the top.</>,
      image: { src: '../assets/work/hifi-rev3.png', width: 1415, height: 989, alt: 'Rendered layout, revision 3: four mounting holes; the Bluetooth module and the ESP32 on the left, the DAC section and the 3.5 mm jack top right, four electrolytic capacitors and the power section in the middle, USB-C and a JST battery connector along the bottom edge, and a 7-pin screen header at the top.' },
    },
  ]} />
);
