// The battery-powered HiFi player: a design study, stopped before any board was built.
import type { ReactNode } from 'react';
import { Checklist, Col, Full, Nb, Prose, PullQuote, Section } from '@portfolio/ui';
import { project } from '@portfolio/content';
import { AudioPath, BoardFigure, Layouts, StackUp } from '../../figures/hifi-player';
import { BoardPlates } from '../../figures/plates';
import { screen } from '../screen';
import { ProjectOpening, ProjectTurn } from './case';

const p = project('hifi-player');
export const slug = p.slug;

/** `sculpture` and `board`: the PcbSculpture and BoardViewer islands, rendered by the route (only an Astro route can
 *  hydrate a component). */
function HifiPlayer({ sculpture, board }: { sculpture?: ReactNode; board?: ReactNode }) {
  return (
    <main id="main">
      <ProjectOpening project={p} art={sculpture} />

      <Section id="brief" no="01" title="The brief" reading="May – October 2026">
        <Prose>A battery-powered HiFi music player, started in May 2026 and carried through the design of a real product: schematic capture, a four-layer PCB layout and the power path, around an ESP32-S3R8. It stopped at the design. No board was made, and the firmware is a skeleton.</Prose>

        <Full>
          <Prose>I wanted one project that went through every step of a real product board rather than a dev kit with wires: choosing the parts, drawing the schematic, laying out a 4-layer board with a proper power path for a battery, and then writing the firmware that makes it play music. A music player is a good vehicle for this; it is obvious when it does not work.</Prose>
        </Full>

        <Col span="full"><BoardPlates /></Col>
      </Section>

      <Section id="sources" no="02" title="Two sources, one DAC" reading="Bluetooth · microSD · I2S">
        <Prose>As designed, audio streams in from Bluetooth or from a microSD card, and either source is routed through a MUX into an I2S DAC (Fig.&nbsp;1). The ESP32-S3R8 handles both sources on the same chip.</Prose>

        <AudioPath />

        <Full>
          <Prose>The board is four layers (Fig.&nbsp;2). The power path is designed for battery operation, so the whole thing was meant to leave the bench.</Prose>

          <StackUp />
        </Full>

        <PullQuote kicker="constraint">Four layers, a battery, and two audio sources sharing one DAC.</PullQuote>
      </Section>

      <Section id="board" no="03" title="The board" reading="70.9 × 50.4 × 8.5 mm">
        <Prose>This is the current layout as a 3D model, straight from the EasyEDA Pro export: <Nb>70.9 × 50.4 mm</Nb>, and <Nb>8.5 mm</Nb> deep with the parts on. It is the design file, not a photograph; nothing on it was ever assembled.</Prose>

        <BoardFigure>{board}</BoardFigure>
      </Section>

      <Section id="revisions" no="04" title="Three revisions" reading="EasyEDA Pro · Rev 3 is current">
        <Prose>The layout has been through three revisions; the model and the renders on this page are the third.</Prose>

        <Full>
          <Layouts />
        </Full>
      </Section>

      <Section id="not-done" no="05" title="Where it stopped" reading="design only">
        <Prose>I stopped the project in October 2026 at the design stage, to put the time into a project I find more engaging. It stands as a design exercise without physical verification: the schematic and the layout are done, and nothing was assembled, powered or tested, so nothing on this page is a measured result.</Prose>
        <Checklist items={[
          { state: 'done', text: 'Schematic capture' },
          { state: 'done', text: '4-layer PCB layout, three revisions' },
          { state: 'not finished', text: 'ESP32-S3R8 firmware, a skeleton only' },
          { state: 'not built', text: 'Power path bring-up' },
          { state: 'not built', text: 'Board bring-up' },
        ]} />
      </Section>

      <ProjectTurn project={p} />
    </main>
  );
}

export default screen(HifiPlayer);
