// Case Study 03 — Battery-powered HiFi player: Stark Gallery White opening -> horizon-framed obsidian stage
// hosting the 579-part interactive PcbSculpture -> equal 3:2 gallery print mats (#F5F5F5) with matte-black CAD
// renders, audio-chain figure (SJR-BTM525 and ESP32-S3R8 into one MUX), Three.js BoardViewer, Rev 1-3 cards, and
// candid ledger.
import type { ReactNode } from 'react';
import {
  Checklist, DepthBanner, Figure, H2, Nb, Page, PrintPair, Prose, ProseBlock, PullQuote, RevisionGrid, StageBand, usePublished,
} from '@portfolio/ui';
import { project } from '@portfolio/content';
import { AudioPath, BoardFigure, renders, Rev1, Rev2, Rev3, StackUp } from '../../figures/hifi-player';
import { screen } from '../screen';
import { ProjectHeader, ProjectTurn } from './case';

const p = project('hifi-player');
export const slug = p.slug;

function HifiPlayer({ sculpture, board }: { sculpture?: ReactNode; board?: ReactNode }) {
  const shown = usePublished(...renders);
  return (
    <main id="main">
      <ProjectHeader project={p} />

      <StageBand id="sculpture" label="Interactive 579-part exploded PCB sculpture">
        <Figure
          placement="bleed"
          id="fig-pcb"
          caption="The Revision 3 EasyEDA Pro layout, with its SJR-BTM525 Bluetooth module, pulled apart into 579 bodies on matte obsidian: wire, split section, or solid. Drag to tilt or scrub explode. Design study only — never fabricated."
        >
          {sculpture}
        </Figure>
      </StageBand>

      <Page>
        <DepthBanner summary="Short mode — showing the 579-part sculpture, CAD studio renders, audio chain, Rev 1–3 summary, and candid status." />
        <ProseBlock>
          <H2 id="brief">The brief</H2>
          <Prose>A battery-powered HiFi music player started in May 2026 as a personal hardware design study: part selection, schematic capture, a battery power path, and three revisions of a matte-black four-layer PCB layout around an ESP32-S3R8. The project stopped at the design stage before fabrication or bench testing, and firmware was left as a skeleton only.</Prose>
          <Prose depth="full">The goal was one project that walked through every step of a product board rather than a dev kit with jumper wires — choosing components, drawing the schematic, laying out a 4-layer board with a battery power path, and planning the firmware structure around a music player where mistakes would be immediately audible.</Prose>

          <PrintPair items={[
            {
              src: '../assets/pcb/board-34.webp',
              width: 1500,
              height: 900,
              alt: 'Three-quarter studio CAD render of the matte-black four-layer HiFi player PCB showing the SJR-BTM525 Bluetooth module in the same black with gold edge pads, the ESP32-S3R8, four electrolytic capacitors, USB-C connector, 3.5 mm jack, tactile switches, and 7-pin header.',
              label: 'Rev 3 · 3/4 studio CAD render',
              spec: '70.9 × 50.4 × 8.5 mm',
            },
            {
              src: '../assets/pcb/board-top.webp',
              width: 1380,
              height: 1020,
              alt: 'Top orthographic studio CAD render of the Revision 3 matte-black four-layer HiFi player PCB showing the SJR-BTM525 Bluetooth module in the same black at the top left and component zoning across wireless, MCU, power filtering, and DAC sections.',
              label: 'Top orthographic',
              spec: 'matte black · 4-layer',
            },
          ]} />

          <H2 id="sources">Two sources, one DAC</H2>
          <Prose>Audio enters from one of two sources, each with an I2S output of its own: Bluetooth through the SJR-BTM525 module, which is built on Qualcomm’s QCC5125, or a microSD card in the slot on the underside, read by the ESP32-S3R8. Both feed a 74LVC157 hardware multiplexer, and the ESP32-S3R8 selects which one reaches the I2S DAC and the 3.5&nbsp;mm output stage (Fig.&nbsp;2). The board is four layers (Fig.&nbsp;3), with a USB-C and JST battery power path designed so the player could leave the bench.</Prose>

          <AudioPath />
          <StackUp />

          <H2 id="board">Interactive 3D model</H2>
          <Prose>Below is the same Revision&nbsp;3 board as a live WebGL 3D model (<Nb>70.9 × 50.4 mm</Nb>, <Nb>8.5 mm</Nb> assembled height, Fig.&nbsp;4): the EasyEDA Pro STEP export, with the SJR-BTM525 Bluetooth module modeled separately and set on its footprint. It is a CAD model, not a photograph; nothing on it was ever manufactured or powered.</Prose>

          <BoardFigure>{board}</BoardFigure>

          <H2 id="revisions">Three revisions</H2>
          <Prose>Between May and October 2026 the board went through three complete layout passes as it evolved from a minimal single-knob concept into a zoned four-layer portable layout separating wireless/MCU, central electrolytic filtering, and the analog DAC stage.</Prose>

          <RevisionGrid items={[
            {
              tag: 'Revision 01',
              title: 'Minimal core board',
              body: 'Compact initial board with two buttons, a USB-C connector, a 3.5 mm jack, a large rotary control, and a 4-pin header — no wireless module or microSD slot yet.',
              meta: '2 buttons · rotary control · 4-pin header',
            },
            {
              tag: 'Revision 02',
              title: 'Dual-source expansion',
              body: 'Larger footprint adding a Bluetooth module with its own crystal, four tactile buttons, a microSD card slot, and the ESP32-S3R8 paired with its crystal.',
              meta: 'BT module + XTAL · microSD · ESP32-S3R8',
            },
            {
              tag: 'Revision 03 (current)',
              title: 'Zoned 4-layer matte-black layout',
              body: 'Four mounting holes; Bluetooth module and ESP32 left; DAC and 3.5 mm jack top-right; four electrolytic capacitors and power section in the middle; USB-C and JST battery on the bottom edge with the microSD slot on the underside; 7-pin display header top.',
              meta: '70.9 × 50.4 mm · underside microSD · 4 electrolytic caps',
            },
          ]} />

          {shown && <Rev1 />}
          {shown && <Rev2 />}
          {shown && <Rev3 />}

          <PullQuote kicker="constraint">Four layers, a battery power path, and two audio sources sharing one I2S DAC.</PullQuote>

          <H2 id="not-done">Where it stopped</H2>
          <Prose>I closed the project in October 2026 at the design stage to put time into work I found more engaging. It stands strictly as a schematic and PCB design study without physical verification: nothing was fabricated, assembled, powered, or measured, and the ESP32-S3R8 firmware remains an unfinished skeleton.</Prose>
          <Checklist items={[
            { state: 'done', text: 'schematic capture' },
            { state: 'done', text: '4-layer PCB layout (three revisions)' },
            { state: 'not built', text: 'power path bring-up' },
            { state: 'not finished', text: 'ESP32-S3R8 firmware (skeleton only)' },
            { state: 'not built', text: 'board fabrication & bring-up' },
          ]} />
        </ProseBlock>

        <ProjectTurn project={p} />
      </Page>
    </main>
  );
}

export default screen(HifiPlayer);
