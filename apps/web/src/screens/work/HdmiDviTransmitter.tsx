// The HDMI / DVI transmitter: a DVI pipeline in Verilog, verified in simulation; the serializer is still a stub.
import type { ReactNode } from 'react';
import { Checklist, Full, Mono, Nb, Prose, PullQuote, Section } from '@portfolio/ui';
import { project } from '@portfolio/content';
import { CodewordRibbon, ControlCodewords, EncoderListing, LineTiming, Pipeline } from '../../figures/hdmi-dvi-transmitter';
import { FramePlate } from '../../figures/plates';
import { screen } from '../screen';
import { ProjectOpening, ProjectTurn } from './case';

const p = project('hdmi-dvi-transmitter');
export const slug = p.slug;

/** `encoder` and `ribbon`: the TmdsEncoder and SignalRibbon islands, rendered by the route (only an Astro route can
 *  hydrate a component). */
function HdmiDviTransmitter({ encoder, ribbon }: { encoder?: ReactNode; ribbon?: ReactNode }) {
  return (
    <main id="main">
      <ProjectOpening project={p} art={<FramePlate />} lab={encoder} labId="try" />

      <Section id="four-stages" no="01" title="Four stages" reading="25.175 MHz pixel clock · 800×525 total">
        <Prose>The transmitter is a DVI video pipeline for the HDMI connector on a PYNQ-Z2, written from scratch in Verilog and started in July 2026 — plain DVI, with no audio and no data islands: three TMDS channels and a clock. It has four stages: a parameterized video timing generator, a pattern generator, a TMDS <Mono>8b/10b</Mono> encoder, and a <Nb>10:1</Nb> serializer driving differential outputs. The first three exist and pass their testbenches; the serializer’s port list exists, and its body is still being written.</Prose>

        <Pipeline />

        <Full>
          <Prose>The timing generator is parameterized on the eight standard numbers and derives the rest as localparams. It produces <Nb>640×480</Nb> active pixels inside an <Nb>800×525</Nb> total frame — <Nb>16</Nb> front porch, <Nb>96</Nb> sync and <Nb>48</Nb> back porch clocks on every line (Fig.&nbsp;2); <Nb>10</Nb>, <Nb>2</Nb> and <Nb>33</Nb> lines around every frame — at a <Nb>25.175 MHz</Nb> pixel clock, and outputs hsync, vsync, de and 12-bit x/y counters. The pattern generator is deliberately simple for now: a horizontal red ramp, <Mono>red = x mod 256</Mono>, green and blue zero, black outside de.</Prose>

          <LineTiming />
        </Full>
      </Section>

      <Section id="encoder" no="02" title="The encoder" reading="8 bits in, 10 bits out">
        <Prose>TMDS encoding is done in two stages, kept separate in the RTL so each can be reasoned about alone. The first counts the ones in the byte and chooses XOR or XNOR chaining to minimize transitions, flagging the choice in <Mono>bit 8</Mono>. The second is a <Nb>DC-balance</Nb> stage: it keeps a signed running disparity, <Mono>cnt_r</Mono>, and decides whether to invert the eight data bits to pull it back toward zero, flagging that in <Mono>bit 9</Mono>.</Prose>

        <Full>
          <Prose>The instrument at <a href="#try">the top of this page</a> is that encoder, ported line for line from the RTL to JavaScript. Drag the beam across a video line, or pick a byte, and it shows what each stage does: the ones count and the XOR or XNOR choice, the nine-bit <Mono>q_m</Mono>, the <Nb>DC-balance</Nb> decision with the reason the RTL used, and the ten bits that leave the encoder. Its self-check runs in the browser every time the page loads: all <Nb>256</Nb> bytes through the encoder and back through a decoder written from the testbench’s, with the transition count and the disparity bound checked over one full line.</Prose>
          <Prose>During blanking the encoder ignores the data, emits one of the four DVI control codewords selected by <Mono>c0</Mono>/<Mono>c1</Mono> (Fig.&nbsp;3), and resets the disparity to zero. The disparity arithmetic is where I expected mistakes, so that is where the testbench looks hardest.</Prose>

          <ControlCodewords />
        </Full>

        <CodewordRibbon>{ribbon}</CodewordRibbon>
      </Section>

      <Section id="rtl" no="03" title="The RTL" reading="tmds_encoder.v · Verilog">
        <Prose>Both stages are combinational and share one block; the running disparity and the output are registered on the pixel clock. Stage 2 has three branches: nothing to correct, because the disparity is zero or the symbol is balanced; a symbol that would push the disparity further from zero, which is inverted; and one that pulls it back, which is kept.</Prose>

        <Full>
          <EncoderListing />
        </Full>
      </Section>

      <Section id="testbenches" no="04" title="What the testbenches check" reading="10,816 data symbols per run · 4 properties each">
        <Prose>The encoder has a self-checking XSIM testbench that checks four properties on every symbol: round trip — <Mono>decode(encode(d)) == d</Mono> against an independently written decoder; at most five transitions per data symbol; an independently accumulated running disparity, kept from the ten transmitted bits, that matches the encoder’s own <Mono>cnt_r</Mono> every cycle; and a bounded <Mono>|disparity|</Mono>, with the bench’s limit at <Nb>12</Nb>. Control periods are checked against the four spec codewords. One run covers <Nb>10,816</Nb> data symbols: every byte value ascending and descending, each value held for eight cycles to provoke disparity drift, long runs of four constants, and forty random bursts with blanking between them.</Prose>

        <PullQuote kicker="verification"><Mono>decode(encode(d)) == d</Mono>, on every symbol, against a decoder written independently.</PullQuote>

        <Full>
          <Prose>A second testbench drives the timing generator and the pattern generator together, waits for de at <Mono>x = 0, y = 0</Mono>, and dumps the full <Nb>640×480</Nb> frame from simulation to a PPM file so it can be checked numerically rather than by eye. That frame is the picture at the top of this page, placed inside the <Nb>800×525</Nb> timing envelope it was generated in. Alongside it, the bench checks seven timing counts against constants: active pixels per frame, active lines, hsync pulses, total hsync and vsync cycles, and the length of every de run and every hsync pulse.</Prose>
          <Prose>The brackets in Fig.&nbsp;1 mark that coverage. The frame testbench holds the first two stages, the encoder testbench the third, and the serializer is drawn dashed because its body is not yet written.</Prose>
        </Full>
      </Section>

      <Section id="not-done" no="05" title="What is not done" reading="in progress since July 2026">
        <Prose>Timing, pattern and encoder are verified in simulation. The <Nb>10:1</Nb> serializer — port list written, body not yet — and board bring-up are in progress. Nothing has been displayed on a monitor, and the page will say so until it has.</Prose>
        <Checklist items={[
          { state: 'done', text: 'Timing generator' },
          { state: 'done', text: 'Pattern generator' },
          { state: 'done', text: 'TMDS encoder and its self-checking testbench' },
          { state: 'in progress', text: '10:1 serializer' },
          { state: 'in progress', text: 'Board bring-up' },
        ]} />
      </Section>

      <ProjectTurn project={p} />
    </main>
  );
}

export default screen(HdmiDviTransmitter);
