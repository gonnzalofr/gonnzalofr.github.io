// The HiFi player's drawings, the 3D board's figure (around its island) and the layout renders.
import type { ReactNode } from 'react';
import { ArrowMarker, Diagram, Figure, Hatch, PhotoFigure } from '@portfolio/ui';
import type { BoardViewerProps } from '@portfolio/ui/islands/board-viewer';

export function AudioPath() {
  return (
    <Figure placement="bleed" caption="Audio path: the SJR-BTM525 module brings Bluetooth audio and the ESP32-S3R8 reads the microSD card; a 74LVC157 multiplexer passes one of them to the I2S DAC.">
      <Diagram viewBox="0 0 800 150" fit="start" overflow="visible" title="Audio path block diagram: the SJR-BTM525 module (QCC5125), for Bluetooth audio, and the ESP32-S3R8 (MCU), for the microSD card, each send I2S to a 74LVC157 multiplexer. A dashed select line from the ESP32-S3R8 sets which of the two it passes to an I2S DAC, which feeds the 3.5 mm output.">
        <defs>
          <ArrowMarker />
        </defs>
        {/* two sources on the left, 180 × 52 each; the chain they share runs along y=75, midway between them */}
        <g className="crisp">
          <rect x="1" y="1" width="180" height="52" />
          <rect x="1" y="97" width="180" height="52" />
          <rect x="281" y="49" width="100" height="52" />
          <rect x="431" y="49" width="100" height="52" />
          <rect x="581" y="49" width="100" height="52" />
        </g>
        <text className="t-ink" x="91" y="23" textAnchor="middle">SJR-BTM525 (QCC5125)</text>
        <text x="91" y="40" textAnchor="middle">Bluetooth audio</text>
        <text className="t-ink" x="91" y="119" textAnchor="middle">ESP32-S3R8 (MCU)</text>
        <text x="91" y="136" textAnchor="middle">microSD audio</text>
        <text className="t-ink" x="331" y="71" textAnchor="middle">MUX</text>
        <text x="331" y="88" textAnchor="middle">74LVC157</text>
        <text className="t-ink" x="481" y="80" textAnchor="middle">I2S DAC</text>
        <text className="t-ink" x="631" y="71" textAnchor="middle">out</text>
        <text x="631" y="88" textAnchor="middle">3.5 mm</text>
        {/* I2S from each source to an input of its own; the select line, dashed, comes up from below */}
        <g className="crisp">
          <path d="M181 27 H231 V63 H281" markerEnd="url(#arr)" />
          <path d="M181 111 H231 V87 H281" markerEnd="url(#arr)" />
          <path d="M181 137 H331 V101" strokeDasharray="4 3" markerEnd="url(#arr)" />
          <path d="M381 75 H431" markerEnd="url(#arr)" />
          <path d="M531 75 H581" markerEnd="url(#arr)" />
        </g>
        <text x="206" y="20" textAnchor="middle">I2S</text>
        <text x="206" y="104" textAnchor="middle">I2S</text>
        <text x="281" y="130" textAnchor="middle">select</text>
      </Diagram>
    </Figure>
  );
}

export function StackUp() {
  return (
    <Figure placement="right" caption="Four-layer stack, schematic: layer assignment and thicknesses not shown.">
      <Diagram viewBox="0 0 800 200" fit="start" title="Four-layer PCB stack-up in section: four copper layers L1 to L4 separated by three dielectric slabs, drawn at equal thickness because no thicknesses are stated.">
        <defs>
          <Hatch stroke="s-rule" />
        </defs>
        <rect className="f-hatch" stroke="none" x="0" y="34" width="560" height="40" />
        <rect className="f-hatch" stroke="none" x="0" y="78" width="560" height="40" />
        <rect className="f-hatch" stroke="none" x="0" y="122" width="560" height="40" />
        <rect className="f-cu crisp" x="0" y="30" width="560" height="4" />
        <rect className="f-cu crisp" x="0" y="74" width="560" height="4" />
        <rect className="f-cu crisp" x="0" y="118" width="560" height="4" />
        <rect className="f-cu crisp" x="0" y="162" width="560" height="4" />
        <text className="t-ink" x="576" y="37">L1</text>
        <text className="t-ink" x="576" y="81">L2</text>
        <text className="t-ink" x="576" y="125">L3</text>
        <text className="t-ink" x="576" y="169">L4</text>
        <text x="576" y="58">dielectric</text>
        <text x="576" y="102">dielectric</text>
        <text x="576" y="146">dielectric</text>
      </Diagram>
    </Figure>
  );
}

/** The still render both of the board's islands start from, and what a reader without JavaScript keeps. */
const poster = {
  src: '../assets/pcb/board-34.webp', width: 1500, height: 900,
  alt: 'The current HiFi player board rendered in 3D, seen from above at an angle: a matte-black board with a Bluetooth module in the same black, edged with gold pads, in its far left corner, the ESP32 and the other packages, four electrolytic capacitors in the middle, four buttons and the USB-C connector along the front edge, and a 7-pin header and the 3.5 mm jack at the back.',
};

/** The board as a 3D model: the BoardViewer island's props, which the route passes it. */
export const board = {
  model: '../assets/pcb/hifi-board.glb',
  label: 'The current HiFi player board as a 3D model. Drag, or use the arrow keys, to turn it.',
  poster,
} satisfies BoardViewerProps;

/** The board taken apart: the PcbSculpture island's props, for the top of the page. */
export const sculpture = { poster, explode: 34, eager: true };

/** The 3D board's figure. Its body is the BoardViewer island (@portfolio/ui/islands/board-viewer), which the route
 *  renders and the page passes in, since only an Astro route can hydrate a component. */
export function BoardFigure({ children }: { children: ReactNode }) {
  return (
    <Figure
      placement="bleed"
      id="fig-board"
      variant="board"
      caption="The current layout in matte black, as designed; the board was never made. The STEP export from EasyEDA Pro, converted to glTF with every component body kept; the SJR-BTM525 Bluetooth module, which the export leaves out, is modeled from the vendor’s photo and pad drawing, in the board’s matte black. The model loads when the figure comes into view."
    >
      {children}
    </Figure>
  );
}

/** The three layout renders, as the page shows them: all three, or none while any is a placeholder. */
export const renders = ['../assets/work/hifi-rev1.png', '../assets/work/hifi-rev2.png', '../assets/work/hifi-rev3.png'] as const;

export const Rev1 = () => (
  <PhotoFigure placement="right" src={renders[0]} width={766} height={559} alt="Rendered layout, revision 1: a small board with two buttons, a USB-C connector, a 3.5 mm jack, a large rotary control and a 4-pin header." caption="Layout, revision 1 (render)." />
);
export const Rev2 = () => (
  <PhotoFigure placement="right" src={renders[1]} width={939} height={699} alt="Rendered layout, revision 2: a larger board with a Bluetooth module and its crystal, four buttons, a microSD slot and the ESP32-S3R8 with its crystal." caption="Layout, revision 2 (render)." />
);
export const Rev3 = () => (
  <PhotoFigure placement="right" src={renders[2]} width={1415} height={989} alt="Rendered layout, revision 3: four mounting holes; the Bluetooth module and the ESP32 on the left, the DAC section and the 3.5 mm jack top right, two electrolytic capacitors and the power section in the middle, USB-C, microSD and a JST battery connector along the bottom edge, and a 7-pin screen header at the top." caption="Layout, revision 3 (render)." />
);
