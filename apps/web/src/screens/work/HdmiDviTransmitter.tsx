// Case Study 01 — HDMI / DVI transmitter: Stark Gallery White opening with SignalRibbon -> horizon-framed
// matte-obsidian proof stage (real XSIM red ramp + full 800-clock TmdsEncoder) -> crisp white 62ch narrative
// + stark obsidian Verilog RTL plate.
import type { ReactNode } from 'react';
import {
  Checklist, CodePlate, Col, DepthBanner, H2, MarginNote, Mono, Nb, Page, Prose, ProseBlock, PullQuote, StageBand,
} from '@portfolio/ui';
import { project } from '@portfolio/content';
import { ControlCodewords, LineTiming, Pipeline, SimulatedFrame, TmdsEncoderFigure } from '../../figures/hdmi-dvi-transmitter';
import { screen } from '../screen';
import { ProjectHeader, ProjectTurn } from './case';

const p = project('hdmi-dvi-transmitter');
export const slug = p.slug;

const encoderRtl = `// Stage 1: Minimize transitions via XOR / XNOR chaining
wire use_xnor = (n1_d > 4'd4) || (n1_d == 4'd4 && d[0] == 1'b0);

assign q_m[0] = d[0];
generate
  for (i = 1; i < 8; i = i + 1) begin : gen_stage1
    assign q_m[i] = use_xnor ? ~(q_m[i-1] ^ d[i]) : (q_m[i-1] ^ d[i]);
  end
endgenerate
assign q_m[8] = ~use_xnor;

// Stage 2: Signed running disparity (cnt_r) balance on active video
always @(posedge clk) begin
  if (!de) begin
    cnt_r <= 6'sd0;
    case ({c1, c0})
      2'b00: q_out <= 10'b1101010100;
      2'b01: q_out <= 10'b0010101011;
      2'b10: q_out <= 10'b0101010100;
      2'b11: q_out <= 10'b1010101011;
    endcase
  end else if (cnt_r == 0 || n1_qm == 4) begin
    q_out <= {~q_m[8], q_m[8], (q_m[8] ? q_m[7:0] : ~q_m[7:0])};
    cnt_r <= q_m[8] ? (cnt_r + diff_qm) : (cnt_r - diff_qm);
  end else if ((cnt_r > 0 && n1_qm > 4) || (cnt_r < 0 && n1_qm < 4)) begin
    q_out <= {1'b1, q_m[8], ~q_m[7:0]};
    cnt_r <= cnt_r - diff_qm + (q_m[8] ? 6'sd2 : 6'sd0);
  end else begin
    q_out <= {1'b0, q_m[8], q_m[7:0]};
    cnt_r <= cnt_r + diff_qm - (q_m[8] ? 6'sd0 : 6'sd2);
  end
end`;

function HdmiDviTransmitter({ ribbon, encoder }: { ribbon?: ReactNode; encoder?: ReactNode }) {
  return (
    <main id="main">
      <ProjectHeader project={p}>
        {ribbon && <Col as="div" span="full">{ribbon}</Col>}
      </ProjectHeader>

      <StageBand id="proof" label="Simulated XSIM frame and live RTL-ported TMDS encoder">
        <SimulatedFrame />
        <TmdsEncoderFigure>{encoder}</TmdsEncoderFigure>
      </StageBand>

      <Page>
        <DepthBanner summary="Short mode — showing the XSIM frame, live TMDS analyzer, key waveforms, RTL core, and bench status." />
        <ProseBlock>
          <H2 id="four-stages">Four stages</H2>
          <MarginNote>25.175 MHz pixel clock · 800×525 total</MarginNote>
          <Prose>The transmitter is a DVI video pipeline for the HDMI connector on a PYNQ-Z2, written from scratch in Verilog and started in July 2026 — plain DVI, with no audio and no data islands: three TMDS channels and a clock. It has four stages: a parameterized video timing generator, a pattern generator, a TMDS <Mono>8b/10b</Mono> encoder, and a <Nb>10:1</Nb> serializer driving differential outputs. The first three exist and pass their testbenches; the serializer is a port-list stub in progress.</Prose>
          <Prose depth="full">The timing generator is parameterized on the eight standard numbers and derives the rest as localparams. It produces <Nb>640×480</Nb> active pixels inside an <Nb>800×525</Nb> total frame — <Nb>16</Nb> front porch, <Nb>96</Nb> sync and <Nb>48</Nb> back porch clocks on every line; <Nb>10</Nb>, <Nb>2</Nb> and <Nb>33</Nb> lines around every frame — at a <Nb>25.175 MHz</Nb> pixel clock, and outputs hsync, vsync, de and 12-bit x/y counters. The pattern generator is deliberately simple for now: a horizontal red ramp, <Mono>red = x mod 256</Mono>, green and blue zero, black outside de (Fig.&nbsp;1 and Fig.&nbsp;3).</Prose>

          <LineTiming />

          <H2 id="encoder">The encoder</H2>
          <Prose>TMDS encoding is done in two stages, kept separate in the RTL so each can be reasoned about alone. The first counts the ones in the byte and chooses XOR or XNOR chaining to minimize transitions, flagging the choice in <Mono>bit 8</Mono>. The second is a DC-balance stage: it keeps a signed running disparity, <Mono>cnt_r</Mono>, and decides whether to invert the eight data bits to pull it back toward zero, flagging that in <Mono>bit 9</Mono>. Fig.&nbsp;2 runs that exact RTL port live across an 800-clock line and 256-pixel disparity scope.</Prose>
          <Prose depth="full">During blanking the encoder ignores the data, emits one of the four DVI control codewords selected by <Mono>c0</Mono>/<Mono>c1</Mono> (Fig.&nbsp;4), and resets the disparity to zero. The disparity arithmetic is where I expected mistakes, so that is where the testbench looks hardest.</Prose>

          <ControlCodewords />

          <H2 id="rtl">Encoder RTL core</H2>
          <Prose>The live analyzer above executes a line-for-line port of the same two-stage Verilog below. Keeping the transition choice and signed disparity arithmetic explicit made boundary-case debugging straightforward during held-value bursts in XSIM.</Prose>

          <CodePlate
            title="tmds_encoder.v — Stage 1 (q_m) & Stage 2 (cnt_r DC balance)"
            meta="Verilog-2001 · PYNQ-Z2"
            code={encoderRtl}
          />

          <PullQuote kicker="verification"><Mono>decode(encode(d)) == d</Mono>, on every symbol, against a decoder written independently.</PullQuote>

          <H2 id="testbenches">What the testbenches check</H2>
          <MarginNote>10,816 data symbols per run · 4 properties each</MarginNote>
          <Prose>The encoder has a self-checking XSIM testbench that checks four properties on every symbol: round trip — <Mono>decode(encode(d)) == d</Mono> against an independently written decoder; at most five transitions per data symbol; an independently accumulated running disparity, kept from the ten transmitted bits, that matches the encoder’s own <Mono>cnt_r</Mono> every cycle; and a bounded <Mono>|disparity|</Mono>, with the bench’s limit at <Nb>12</Nb>. Control periods are checked against the four spec codewords.</Prose>
          <Prose depth="full">One run covers <Nb>10,816</Nb> data symbols: every byte value ascending and descending, each value held for eight cycles to provoke disparity drift, long runs of four constants, and forty random bursts with blanking between them. A second testbench drives timing and pattern together, waits for de at <Mono>x = 0, y = 0</Mono>, dumps the full <Nb>640×480</Nb> frame to a PPM file (Fig.&nbsp;1), and checks seven timing counts against constants. Fig.&nbsp;5 lays the pipeline out with its coverage.</Prose>

          <Pipeline />

          <H2 id="not-done">What is not done</H2>
          <Prose>Timing, pattern and encoder are verified in simulation. The <Nb>10:1</Nb> serializer — port list written, body not yet — and board bring-up are in progress. Nothing has been displayed on a monitor, and the page will say so until it has.</Prose>
          <Checklist items={[
            { state: 'done', text: 'timing generator' },
            { state: 'done', text: 'pattern generator' },
            { state: 'done', text: 'TMDS encoder + self-checking testbench' },
            { state: 'in progress', text: '10:1 serializer (port-list stub)' },
            { state: 'in progress', text: 'board bring-up' },
          ]} />
        </ProseBlock>

        <ProjectTurn project={p} />
      </Page>
    </main>
  );
}

export default screen(HdmiDviTransmitter);
